"""CRS-aware inference adapter around the private Hugging Face GreenScape code."""
from __future__ import annotations

import json
import math
import os
import re
import tempfile
import urllib.parse
import urllib.request
from pathlib import Path

import boto3
import numpy as np
import rasterio
from affine import Affine
from rasterio.mask import mask as raster_mask
from rasterio.enums import ColorInterp
from rasterio.warp import transform_geom
from shapely.geometry import shape, mapping
from shapely.ops import transform as transform_geometry

MODEL_VERSION = "greenscape-champion-epoch6-tta-bias-v1"
CHECKPOINT_SHA256 = "0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413"
CLASS_NAMES = ["other", "tall_vegetation", "grassland", "cropland", "built_up", "bare_ground", "water"]
CLASS_MIN_AREA_M2 = {"tall_vegetation": 10.0, "grassland": 30.0, "cropland": 30.0, "default": 10.0}
SIMPLIFY_M = 0.4
REVIEW_CONFIDENCE = 0.65
FLAIR_VALIDATION = {"miou_excluding_other": 0.7162, "tall_vegetation_iou": 0.7885, "grassland_iou": 0.5036, "cropland_iou": 0.6959}


def _r2_client():
    return boto3.client(
        "s3",
        endpoint_url=os.environ["R2_ENDPOINT_URL"],
        aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
        aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
        region_name="auto",
    )


def _upload(path: Path, key: str, content_type: str) -> None:
    worker_url = os.environ.get("ARTIFACT_UPLOAD_URL")
    if worker_url:
        environment = os.environ.get("FAaaS_ENVIRONMENT", "staging").lower()
        if environment != "production" and "staging" not in worker_url.lower():
            raise RuntimeError("staging_artifact_upload_endpoint_required")
        endpoint = f"{worker_url.rstrip('/')}/{urllib.parse.quote(key, safe='/')}"
        request = urllib.request.Request(
            endpoint,
            data=path.read_bytes(),
            headers={
                "Authorization": f"Bearer {os.environ['GREENSCAPE_API_KEY']}",
                "Content-Type": content_type,
            },
            method="PUT",
        )
        with urllib.request.urlopen(request, timeout=300) as response:
            if response.status < 200 or response.status >= 300:
                raise RuntimeError(f"artifact_upload_failed:{response.status}")
        return
    bucket = os.environ.get("R2_BUCKET")
    if not bucket or "prod" in bucket.lower() and os.environ.get("FAaaS_ENVIRONMENT") != "production":
        raise RuntimeError("staging_artifact_storage_not_configured")
    _r2_client().upload_file(str(path), bucket, key, ExtraArgs={"ContentType": content_type})


def _safe_tile_id(value: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "_", value).strip("_")
    if not cleaned:
        raise ValueError("invalid_tile_id")
    return cleaned[:120]


def _safe_identity(value: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "_", value).strip("_")
    if not cleaned:
        raise ValueError("invalid_artifact_identity")
    return cleaned[:120]


def _pixel_size_m(transform: Affine, crs, requested_gsd: float | None) -> tuple[float, float]:
    if crs.is_projected:
        factor = float(crs.linear_units_factor[1])
        x_m = math.hypot(transform.a, transform.d) * factor
        y_m = math.hypot(transform.b, transform.e) * factor
    elif requested_gsd:
        # Geographic rasters need an explicit/requested ground sample distance.
        x_m = y_m = float(requested_gsd)
    else:
        raise ValueError("gsd_m_required_for_geographic_crs")
    if min(x_m, y_m) <= 0 or abs(x_m - y_m) / max(x_m, y_m) > 0.02:
        raise ValueError("non_square_pixels_require_resampling")
    if requested_gsd and abs(float(requested_gsd) - (x_m + y_m) / 2) / ((x_m + y_m) / 2) > 0.1:
        raise ValueError("requested_gsd_m_conflicts_with_raster_transform")
    return x_m, y_m


def _to_uint8(rgb: np.ndarray, source_dtype: str, imagery: dict) -> np.ndarray:
    if source_dtype == "uint8":
        return np.clip(rgb, 0, 255).astype(np.uint8)
    value_range = imagery.get("value_range")
    if not isinstance(value_range, (list, tuple)) or len(value_range) != 2 or float(value_range[1]) <= float(value_range[0]):
        raise ValueError("value_range_required_for_non_uint8_imagery")
    lo, hi = map(float, value_range)
    return np.clip((rgb.astype(np.float32) - lo) * (255.0 / (hi - lo)), 0, 255).astype(np.uint8)


def _geojson_in_wgs84(local_geojson: dict, height: int, gsd_m: float, transform: Affine, source_crs) -> dict:
    def local_to_source(x, y, z=None):
        cols = np.asarray(x, dtype=np.float64) / gsd_m
        rows = height - np.asarray(y, dtype=np.float64) / gsd_m
        sx = transform.a * cols + transform.b * rows + transform.c
        sy = transform.d * cols + transform.e * rows + transform.f
        return (sx, sy) if z is None else (sx, sy, z)

    features = []
    for feature in local_geojson.get("features", []):
        source_geom = transform_geometry(local_to_source, shape(feature["geometry"]))
        wgs84_geom = shape(transform_geom(source_crs, "EPSG:4326", mapping(source_geom), precision=-1))
        features.append({"type": "Feature", "geometry": mapping(wgs84_geom), "properties": feature.get("properties", {})})
    return {"type": "FeatureCollection", "features": features, "metadata": {**local_geojson.get("metadata", {}), "coordinate_system": "OGC:CRS84", "source_crs": source_crs.to_string()}}


def infer(raster_path: Path, request: dict, checkpoint_path: Path) -> dict:
    """Clip an RGB GeoTIFF to the supplied geometry, infer, and upload artifacts."""
    from model import load_model
    from predict import predict_image
    from polygonize import mask_to_geojson

    imagery = request["imagery"]
    geometry = request.get("plot_geometry")
    geometry_crs = request.get("plot_geometry_crs")
    if not geometry or not geometry_crs:
        raise ValueError("plot_geometry_and_crs_required")
    with rasterio.open(raster_path) as src:
        if not src.crs:
            raise ValueError("source_crs_missing")
        bands = imagery.get("band_order")
        if bands is None:
            color_map = {value: i + 1 for i, value in enumerate(src.colorinterp)}
            if all(color in color_map for color in (ColorInterp.red, ColorInterp.green, ColorInterp.blue)):
                bands = [color_map[ColorInterp.red], color_map[ColorInterp.green], color_map[ColorInterp.blue]]
            else:
                raise ValueError("rgb_band_order_required_in_request_or_raster_metadata")
        if len(bands) != 3 or any(not isinstance(b, int) or b < 1 or b > src.count for b in bands):
            raise ValueError("invalid_rgb_band_order")
        gsd_x, gsd_y = _pixel_size_m(src.transform, src.crs, imagery.get("gsd_m"))
        raster_geometry = transform_geom(geometry_crs, src.crs, geometry, precision=-1)
        try:
            clipped, clipped_transform = raster_mask(src, [raster_geometry], crop=True, indexes=bands, filled=False)
        except ValueError as exc:
            raise ValueError("plot_geometry_does_not_intersect_imagery") from exc
        raw = np.ma.asarray(clipped)
        invalid = np.any(np.ma.getmaskarray(raw), axis=0)
        rgb = _to_uint8(raw.filled(0).transpose(1, 2, 0), src.dtypes[bands[0] - 1], imagery)
        # Respect request nodata even if the source GeoTIFF omitted a nodata tag.
        request_nodata = imagery.get("nodata")
        if request_nodata is not None:
            invalid |= np.any(clipped.data == request_nodata, axis=0)
        profile = src.profile.copy()
        raster_crs = src.crs
        height, width = rgb.shape[:2]

    device = "cuda"
    model, class_names, _checkpoint = load_model(str(checkpoint_path), device=device)
    options = request.get("inference_options", {})
    tta_mode = options.get("tta", "4-flip")
    if tta_mode not in {"4-flip", "2-flip", "none"}:
        raise ValueError("tta_must_be_4_flip_2_flip_or_none")
    pred, confidence = predict_image(model, rgb, tta=tta_mode)
    pred[invalid] = 255
    confidence[invalid] = 0
    gsd_m = (gsd_x + gsd_y) / 2
    local_geojson = mask_to_geojson(
        pred,
        conf_map=confidence,
        class_names=class_names,
        gsd_m=gsd_m,
        class_min_area_m2=CLASS_MIN_AREA_M2,
        simplify_m=SIMPLIFY_M,
        metadata={"model_version": MODEL_VERSION, "tta": tta_mode, "checkpoint_sha256": CHECKPOINT_SHA256},
    )
    polygons = _geojson_in_wgs84(local_geojson, height, gsd_m, clipped_transform, raster_crs)
    valid = ~invalid
    area_per_pixel_m2 = gsd_x * gsd_y
    analysed_area_ha = float(valid.sum()) * area_per_pixel_m2 / 10000.0
    classes: dict[str, dict] = {}
    for class_id, name in enumerate(class_names):
        selected = (pred == class_id) & valid
        count = int(selected.sum())
        area_ha = count * area_per_pixel_m2 / 10000.0
        classes[name] = {
            "area_ha": round(area_ha, 6),
            "share": round(area_ha / analysed_area_ha, 6) if analysed_area_ha else 0.0,
            "mean_confidence": round(float(confidence[selected].mean()), 4) if count else None,
            "pixel_count": count,
        }
    flags = []
    for class_name in ("grassland", "cropland"):
        mean_conf = classes[class_name]["mean_confidence"]
        if mean_conf is not None and mean_conf < REVIEW_CONFIDENCE:
            flags.append({"code": f"low_confidence_{class_name}", "severity": "review", "mean_confidence": mean_conf})
    grass_id, crop_id = class_names.index("grassland"), class_names.index("cropland")
    boundary_uncertain = np.zeros(pred.shape, dtype=bool)
    for axis in (0, 1):
        first = [slice(None), slice(None)]
        second = [slice(None), slice(None)]
        first[axis] = slice(None, -1)
        second[axis] = slice(1, None)
        a, b = pred[tuple(first)], pred[tuple(second)]
        ca, cb = confidence[tuple(first)], confidence[tuple(second)]
        pair = ((a == grass_id) & (b == crop_id)) | ((a == crop_id) & (b == grass_id))
        uncertain = pair & (ca < REVIEW_CONFIDENCE) & (cb < REVIEW_CONFIDENCE)
        boundary_uncertain[tuple(first)] |= uncertain
        boundary_uncertain[tuple(second)] |= uncertain
    if int(boundary_uncertain.sum()) > 0:
        flags.append({"code": "low_confidence_grassland_cropland_boundary", "severity": "review", "affected_pixels": int(boundary_uncertain.sum())})

    claimed_area_ha = float(request["claimed_area_ha"])
    variance_pct = ((analysed_area_ha - claimed_area_ha) / claimed_area_ha * 100.0) if claimed_area_ha else None
    model_version = MODEL_VERSION
    tile_id = _safe_tile_id(str(imagery["tile_id"]))
    plot_id = _safe_identity(str(request["plot_id"]))
    job_id = _safe_identity(str(request["job_id"]))
    prefix = f"outputs/{model_version}/{plot_id}/{job_id}/{tile_id}"
    with tempfile.TemporaryDirectory() as directory:
        tmp = Path(directory)
        mask_path, conf_path, polygon_path = tmp / "pred_mask.tif", tmp / "confidence.tif", tmp / "polygons.geojson"
        output_profile = {**profile, "driver": "GTiff", "height": height, "width": width, "transform": clipped_transform, "crs": raster_crs, "count": 1, "compress": "deflate", "tiled": True}
        with rasterio.open(mask_path, "w", **output_profile, dtype="uint8", nodata=255) as dst:
            dst.write(pred.astype(np.uint8), 1)
        with rasterio.open(conf_path, "w", **output_profile, dtype="float32", nodata=-1.0) as dst:
            confidence_out = confidence.astype(np.float32)
            confidence_out[invalid] = -1.0
            dst.write(confidence_out, 1)
        polygon_path.write_text(json.dumps(polygons, separators=(",", ":")))
        mask_key = f"{prefix}/pred_mask.tif"
        confidence_key = f"{prefix}/confidence.tif"
        polygons_key = f"{prefix}/polygons.geojson"
        _upload(mask_path, mask_key, "image/tiff")
        _upload(conf_path, confidence_key, "image/tiff")
        _upload(polygon_path, polygons_key, "application/geo+json")

    imagery_hash = str(imagery.get("sha256") or "")
    if not re.fullmatch(r"[0-9a-f]{64}", imagery_hash):
        raise ValueError("imagery_hash_required")
    return {
        "job_id": job_id,
        "plot_id": plot_id,
        "farmer_id": request.get("farmer_id"),
        "imagery_hash": imagery_hash,
        "preprocessing_version": request.get("preprocessing_version"),
        "analysed_area_ha": round(analysed_area_ha, 6),
        "claimed_area_ha": claimed_area_ha,
        "area_variance_pct": round(variance_pct, 2) if variance_pct is not None else None,
        "class_summary": classes,
        "flags": flags,
        "artifacts": {"pred_mask": mask_key, "confidence": confidence_key, "polygons_geojson": polygons_key, "evidence_json": f"evidence/{request['plot_id']}/{request['job_id']}/evidence.json"},
        "source_crs": raster_crs.to_string(),
        "gsd_m": round(gsd_m, 6),
        "band_order": bands,
        "nodata_pixel_count": int(invalid.sum()),
        "polygon_count": len(polygons["features"]),
        "model_name": "ConvNeXt Small segmentation champion, epoch 6",
        "model_version": MODEL_VERSION,
        "checkpoint_sha256": CHECKPOINT_SHA256,
        "tta": tta_mode,
        "logit_bias": {"other": -0.3, "tall_vegetation": 0.0, "grassland": -0.1, "cropland": -0.3, "built_up": -0.1, "bare_ground": 0.3, "water": 0.0},
    }
