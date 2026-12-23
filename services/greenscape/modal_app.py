"""Modal GPU HTTP interface for GreenScape.

Deployment requires Modal secret `greenscape-secrets` and the private model
pipeline/checkpoint. See docs/deployment.md for required source files.
"""
import hashlib
import base64
import json
import os
import sys
import tempfile
from pathlib import Path

import modal
from fastapi import FastAPI, Header, HTTPException, Request
from huggingface_hub import hf_hub_download

MODEL_VERSION = "greenscape-champion-epoch6-tta-bias-v1"
CHECKPOINT_SHA256 = "0d6c2c150179289cc8fe545ea51a21c7f2901d8d76afeda61ddb4da60d438413"
image = (modal.Image.debian_slim(python_version="3.11").apt_install("gdal-bin", "libgdal-dev").pip_install_from_requirements("services/greenscape/requirements.txt").pip_install_from_requirements("services/greenscape/pipeline/requirements.txt").add_local_dir("services/greenscape", remote_path="/root/greenscape", ignore=[".cache", "__pycache__"]))
app = modal.App(os.environ.get("MODAL_APP_NAME", "greenscape-inference-staging"))
volume = modal.Volume.from_name("greenscape-model-cache", create_if_missing=True)
secrets = [modal.Secret.from_name("greenscape-secrets")]
web = FastAPI()

@web.get("/health")
def health():
    import torch

    try:
        checkpoint = hf_hub_download("Sologid/greenscape-vegetation-segmentation", "weights/best.pt", token=os.environ.get("HF_TOKEN"), cache_dir="/model-cache/hf")
        digest = hashlib.sha256(Path(checkpoint).read_bytes()).hexdigest()
        if digest != CHECKPOINT_SHA256:
            raise RuntimeError("checkpoint_sha256_mismatch")
        volume.commit()
    except Exception as exc:
        raise HTTPException(503, detail={"error_code": "model_unavailable", "message": str(exc) if str(exc) == "checkpoint_sha256_mismatch" else "Model checkpoint unavailable; inspect private Modal logs"}) from exc
    gpu_name = torch.cuda.get_device_name(0) if torch.cuda.is_available() else None
    return {"ok": True, "service": "greenscape-inference", "model_version": MODEL_VERSION, "checkpoint_sha256": digest, "model_ready": True, "gpu": gpu_name}

@web.post("/v1/plot-analyses")
async def analyse(request: Request, authorization: str | None = Header(default=None), x_greenscape_api_key: str | None = Header(default=None)):
    expected = os.environ.get("GREENSCAPE_API_KEY")
    if not expected or authorization != f"Bearer {expected}" or x_greenscape_api_key != expected:
        raise HTTPException(401, detail={"error_code": "unauthorized", "message": "Bearer token required"})
    try:
        checkpoint = hf_hub_download("Sologid/greenscape-vegetation-segmentation", "weights/best.pt", token=os.environ.get("HF_TOKEN"), cache_dir="/model-cache/hf")
        volume.commit()
        digest = hashlib.sha256(Path(checkpoint).read_bytes()).hexdigest()
        if digest != CHECKPOINT_SHA256:
            raise RuntimeError("checkpoint_sha256_mismatch")
        content_type = request.headers.get("content-type", "")
        with tempfile.TemporaryDirectory() as tmp:
            raster_path = Path(tmp) / "input.tif"
            if content_type.startswith("application/json"):
                payload = await request.json()
                imagery = payload.get("imagery", {})
                if not imagery.get("signed_url"):
                    raise HTTPException(400, detail={"error_code": "missing_imagery", "message": "Signed imagery URL or streamed R2 data is required"})
                import urllib.request
                urllib.request.urlretrieve(imagery["signed_url"], raster_path)
            else:
                encoded = request.headers.get("x-faaas-metadata")
                if not encoded:
                    raise HTTPException(400, detail={"error_code": "missing_metadata", "message": "x-faaas-metadata header is required"})
                payload = json.loads(base64.b64decode(encoded).decode("utf-8"))
                imagery = payload.get("imagery", {})
                with raster_path.open("wb") as output:
                    async for chunk in request.stream():
                        output.write(chunk)
                if raster_path.stat().st_size == 0:
                    raise HTTPException(400, detail={"error_code": "empty_imagery", "message": "R2 object was empty"})
            import rasterio
            with rasterio.open(raster_path) as ds:
                if not ds.crs:
                    raise ValueError("source_crs_missing")
                metadata = {"source_crs": ds.crs.to_string(), "transform": tuple(ds.transform), "width": ds.width, "height": ds.height, "nodata": ds.nodata, "gsd_m": imagery.get("gsd_m")}
            sys.path.insert(0, "/root/greenscape/pipeline")
            sys.path.insert(0, "/root/greenscape")
            if not os.environ.get("ARTIFACT_UPLOAD_URL") and not os.environ.get("R2_BUCKET"):
                raise RuntimeError("staging_artifact_storage_not_configured")
            from pipeline_adapter import infer
            result = infer(raster_path, {**payload, "raster_metadata": metadata}, Path(checkpoint))
        evidence = {**result, "job_id": payload.get("job_id"), "plot_id": payload.get("plot_id"), "farmer_id": payload.get("farmer_id"), "imagery_hash": payload.get("imagery", {}).get("sha256"), "preprocessing_version": payload.get("preprocessing_version"), "model_name": "ConvNeXt Small segmentation champion, epoch 6", "model_version": MODEL_VERSION, "checkpoint_sha256": digest}
        return {"job_id": evidence["job_id"], "plot_id": evidence["plot_id"], "farmer_id": evidence["farmer_id"], "imagery_hash": evidence["imagery_hash"], "preprocessing_version": evidence["preprocessing_version"], "model_name": evidence["model_name"], "model_version": MODEL_VERSION, "checkpoint_sha256": digest, "evidence": evidence}
    except HTTPException:
        raise
    except Exception as exc:
        safe_message = str(exc) if str(exc) in {"checkpoint_sha256_mismatch", "invalid_rgb_band_order", "source_crs_missing", "pipeline_unavailable: copy GreenScape model.py, predict.py, polygonize.py and config.json into services/greenscape/pipeline/ and implement this adapter using the trained epoch-6 checkpoint"} else "Inference pipeline unavailable; check service configuration and logs"
        raise HTTPException(503, detail={"error_code": "inference_unavailable", "message": safe_message}) from exc

@app.function(image=image, gpu="T4", memory=8192, secrets=secrets, volumes={"/model-cache": volume}, timeout=1800)
@modal.asgi_app()
def fastapi_app():
    return web
