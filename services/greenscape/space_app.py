"""Private Hugging Face Space HTTP adapter for GreenScape inference."""
from __future__ import annotations

import base64
import hashlib
import json
import os
import tempfile
import urllib.request
from pathlib import Path

from fastapi import FastAPI, Header, HTTPException, Request
from huggingface_hub import hf_hub_download

MODEL_VERSION = "greenscape-champion-epoch6-tta-bias-v1"
CHECKPOINT_SHA256 = "0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413"
app = FastAPI(title="GreenScape inference", docs_url=None, redoc_url=None)


def _checkpoint() -> Path:
    path = Path(hf_hub_download(
        "Sologid/greenscape-vegetation-segmentation",
        "weights/best.pt",
        token=os.environ["HF_TOKEN"],
        cache_dir="/data/huggingface",
    ))
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != CHECKPOINT_SHA256:
        raise RuntimeError("checkpoint_sha256_mismatch")
    return path


@app.get("/health")
def health():
    return {
        "ok": True,
        "service": "greenscape-inference",
        "model_version": MODEL_VERSION,
        "checkpoint_sha256": CHECKPOINT_SHA256,
    }


@app.post("/v1/plot-analyses")
async def analyse(request: Request, x_greenscape_api_key: str | None = Header(default=None)):
    if not os.environ.get("GREENSCAPE_API_KEY") or x_greenscape_api_key != os.environ["GREENSCAPE_API_KEY"]:
        raise HTTPException(401, detail={"error_code": "unauthorized", "message": "Service key required"})
    content_type = request.headers.get("content-type", "")
    try:
        if content_type.startswith("application/json"):
            payload = await request.json()
            imagery = payload.get("imagery", {})
            if not imagery.get("signed_url"):
                raise HTTPException(400, detail={"error_code": "missing_imagery", "message": "R2 imagery must be streamed by the Worker or provided as signed_url"})
            with tempfile.TemporaryDirectory() as directory:
                raster_path = Path(directory) / "input.tif"
                urllib.request.urlretrieve(imagery["signed_url"], raster_path)
                return _run(raster_path, payload)

        encoded = request.headers.get("x-faaas-metadata")
        if not encoded:
            raise HTTPException(400, detail={"error_code": "missing_metadata", "message": "x-faaas-metadata header is required"})
        payload = json.loads(base64.b64decode(encoded).decode("utf-8"))
        if not payload.get("imagery", {}).get("tile_id"):
            raise HTTPException(400, detail={"error_code": "missing_tile_id", "message": "imagery.tile_id is required"})
        with tempfile.TemporaryDirectory() as directory:
            raster_path = Path(directory) / "input.tif"
            with raster_path.open("wb") as output:
                async for chunk in request.stream():
                    output.write(chunk)
            if raster_path.stat().st_size == 0:
                raise HTTPException(400, detail={"error_code": "empty_imagery", "message": "R2 object was empty"})
            return _run(raster_path, payload)
    except HTTPException:
        raise
    except Exception as exc:
        safe = str(exc) if str(exc) == "checkpoint_sha256_mismatch" else "Inference pipeline failed; inspect private Space logs"
        raise HTTPException(503, detail={"error_code": "inference_unavailable", "message": safe}) from exc


def _run(raster_path: Path, payload: dict):
    import rasterio
    import sys

    checkpoint = _checkpoint()
    with rasterio.open(raster_path) as ds:
        if not ds.crs:
            raise ValueError("source_crs_missing")
        metadata = {
            "source_crs": ds.crs.to_string(),
            "transform": tuple(ds.transform),
            "width": ds.width,
            "height": ds.height,
            "nodata": ds.nodata,
            "gsd_m": payload.get("imagery", {}).get("gsd_m"),
        }
    sys.path.insert(0, "/app/pipeline")
    sys.path.insert(0, "/app")
    from pipeline_adapter import infer

    result = infer(raster_path, {**payload, "raster_metadata": metadata}, checkpoint)
        result = _run(raster_path, payload)
        evidence = {**result, "job_id": payload.get("job_id"), "plot_id": payload.get("plot_id"), "imagery_hash": payload.get("imagery", {}).get("sha256")}
        return {
            "job_id": evidence["job_id"],
            "plot_id": evidence["plot_id"],
            "imagery_hash": evidence["imagery_hash"],
        "model_name": "ConvNeXt Small segmentation champion, epoch 6",
        "model_version": MODEL_VERSION,
        "checkpoint_sha256": CHECKPOINT_SHA256,
            "evidence": evidence,
    }
