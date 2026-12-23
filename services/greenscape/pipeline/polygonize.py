import cv2
import numpy as np
from rasterio.features import shapes
from rasterio.transform import Affine
from shapely.geometry import shape, mapping

def _mask_to_geojson_global(mask, conf_map=None, class_names=None, gsd_m=0.20,
                    min_area_m2=10.0, simplify_m=0.40, metadata=None):
    height, width = mask.shape
    transform = Affine(gsd_m, 0, 0, 0, -gsd_m, height * gsd_m)
    min_area_px = min_area_m2 / (gsd_m ** 2)
    features = []
    for class_id in range(1, len(class_names)):
        binary = (mask == class_id).astype(np.uint8)
        if binary.sum() == 0:
            continue
        num, labels, stats, _ = cv2.connectedComponentsWithStats(binary, connectivity=4)
        for comp_id in range(1, num):
            if stats[comp_id, cv2.CC_STAT_AREA] < min_area_px:
                continue
            component = labels == comp_id
            confidence = float(np.mean(conf_map[component])) if conf_map is not None else None
            for geom_dict, _ in shapes(component.astype(np.uint8), mask=component, transform=transform):
                geom = shape(geom_dict)
                if not geom.is_valid:
                    geom = geom.buffer(0)
                if simplify_m > 0:
                    geom = geom.simplify(simplify_m, preserve_topology=True)
                if geom.is_empty:
                    continue
                parts = list(geom.geoms) if geom.geom_type == "MultiPolygon" else [geom]
                for part in parts:
                    if part.is_empty or part.area < max(2.0, min_area_m2 * 0.5):
                        continue
                    vertices = len(part.exterior.coords) + sum(len(r.coords) for r in part.interiors)
                    features.append({
                        "type": "Feature",
                        "geometry": mapping(part),
                        "properties": {
                            "class_id": int(class_id),
                            "class_name": class_names[class_id],
                            "area_m2": round(float(part.area), 2),
                            "confidence": round(confidence, 4) if confidence is not None else None,
                            "vertices": int(vertices),
                        },
                    })
    geojson = {"type": "FeatureCollection", "features": features}
    base_metadata = {
        "coordinate_system": "local_meters_origin_bottom_left",
        "gsd_m": gsd_m,
        "min_area_m2": min_area_m2,
        "simplify_m": simplify_m,
    }
    if metadata:
        base_metadata.update(metadata)
    geojson["metadata"] = base_metadata
    return geojson


DEFAULT_CLASS_MIN_AREA_M2 = {
    "tall_vegetation": 10.0,
    "grassland": 30.0,
    "cropland": 30.0,
    "default": 10.0,
}

_DEFAULT_CLASS_NAMES = [
    "other",
    "tall_vegetation",
    "grassland",
    "cropland",
    "built_up",
    "bare_ground",
    "water",
]


def mask_to_geojson(
    mask,
    conf_map=None,
    class_names=None,
    gsd_m=0.20,
    min_area_m2=None,
    simplify_m=0.4,
    class_min_area_m2=None,
    metadata=None,
    **kwargs,
):
    """Export polygons with class-specific minimum areas by default.

    Pass min_area_m2 explicitly for the previous global-threshold behaviour.
    Pass class_min_area_m2 to override the default per-class thresholds.
    """
    names = list(class_names) if class_names is not None else list(_DEFAULT_CLASS_NAMES)
    if class_min_area_m2 is None and min_area_m2 is not None:
        return _mask_to_geojson_global(
            mask,
            conf_map=conf_map,
            class_names=names,
            gsd_m=gsd_m,
            min_area_m2=min_area_m2,
            simplify_m=simplify_m,
            metadata=metadata,
            **kwargs,
        )

    thresholds = dict(DEFAULT_CLASS_MIN_AREA_M2)
    if class_min_area_m2:
        thresholds.update({key: float(value) for key, value in class_min_area_m2.items()})

    base_by_threshold = {}
    for threshold in sorted(set(thresholds.values())):
        base_by_threshold[threshold] = _mask_to_geojson_global(
            mask,
            conf_map=conf_map,
            class_names=names,
            gsd_m=gsd_m,
            min_area_m2=threshold,
            simplify_m=simplify_m,
            metadata=metadata,
            **kwargs,
        )

    features = []
    for class_id, class_name in enumerate(names):
        if class_id == 0:
            continue
        threshold = thresholds.get(class_name, thresholds.get("default", 10.0))
        features.extend(
            feature
            for feature in base_by_threshold[threshold].get("features", [])
            if feature.get("properties", {}).get("class_id") == class_id
        )

    output_metadata = {}
    for geojson in base_by_threshold.values():
        if geojson.get("metadata"):
            output_metadata.update(geojson["metadata"])
            break
    if metadata:
        output_metadata.update(metadata)
    output_metadata.update(
        {
            "min_area_m2": "class_specific",
            "class_min_area_m2": thresholds,
            "simplify_m": simplify_m,
            "gsd_m": gsd_m,
        }
    )
    return {"type": "FeatureCollection", "features": features, "metadata": output_metadata}
