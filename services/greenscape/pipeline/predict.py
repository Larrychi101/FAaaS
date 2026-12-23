import argparse
import json
from pathlib import Path
import numpy as np
from PIL import Image
import torch
import torch.nn.functional as F
from model import load_model, CLASS_NAMES
from polygonize import mask_to_geojson

PALETTE = np.array([
    [120, 120, 120], [34, 102, 34], [154, 205, 50], [218, 165, 32],
    [178, 34, 34], [210, 180, 140], [30, 144, 255],
], dtype=np.uint8)
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
DEFAULT_LOGIT_BIAS = np.array([-0.30, 0.00, -0.10, -0.30, -0.10, 0.30, 0.00], dtype=np.float32)

def tile_starts(length, tile, stride):
    if length <= tile:
        return [0]
    starts = list(range(0, length - tile + 1, stride))
    if starts[-1] != length - tile:
        starts.append(length - tile)
    return starts

def predict_image(model, image, tile=512, stride=384, batch_size=8, tta=True, logit_bias=DEFAULT_LOGIT_BIAS):
    device = next(model.parameters()).device
    height, width = image.shape[:2]
    pad_h, pad_w = max(height, tile), max(width, tile)
    padded = np.pad(image, ((0, pad_h - height), (0, pad_w - width), (0, 0)), mode="reflect")
    positions = [(y, x) for y in tile_starts(pad_h, tile, stride) for x in tile_starts(pad_w, tile, stride)]
    window_1d = np.hanning(tile).astype(np.float32) + 0.1
    window = np.outer(window_1d, window_1d).astype(np.float32)
    prob_sum = np.zeros((len(CLASS_NAMES), pad_h, pad_w), dtype=np.float32)
    weight_sum = np.zeros((pad_h, pad_w), dtype=np.float32)
    mean_t = torch.tensor(MEAN, device=device).view(1, 3, 1, 1)
    std_t = torch.tensor(STD, device=device).view(1, 3, 1, 1)
    if logit_bias is None:
        bias_t = torch.zeros((1, len(CLASS_NAMES), 1, 1), dtype=torch.float32, device=device)
    else:
        bias_t = torch.tensor(np.asarray(logit_bias, dtype=np.float32), device=device).view(1, len(CLASS_NAMES), 1, 1)
    if tta is True or tta == "4-flip":
        flips = [(False, False), (False, True), (True, False), (True, True)]
    elif tta == "2-flip":
        flips = [(False, False), (False, True)]
    else:
        flips = [(False, False)]
    device_type = "cuda" if str(device).startswith("cuda") else "cpu"
    with torch.no_grad():
        for start in range(0, len(positions), batch_size):
            batch_positions = positions[start:start + batch_size]
            tiles = np.stack([padded[y:y + tile, x:x + tile] for y, x in batch_positions])
            x = torch.from_numpy(tiles).to(device).permute(0, 3, 1, 2).float() / 255.0
            x = (x - mean_t) / std_t
            logprob_sum = None
            for flip_v, flip_h in flips:
                x_in = x
                if flip_v:
                    x_in = torch.flip(x_in, dims=[2])
                if flip_h:
                    x_in = torch.flip(x_in, dims=[3])
                with torch.amp.autocast(device_type, enabled=(device_type == "cuda")):
                    logits = model(x_in)
                if flip_v:
                    logits = torch.flip(logits, dims=[2])
                if flip_h:
                    logits = torch.flip(logits, dims=[3])
                logprob = F.log_softmax(logits.float(), dim=1)
                logprob_sum = logprob.clone() if logprob_sum is None else logprob_sum + logprob
            mean_logprob = logprob_sum / len(flips)
            probs = torch.softmax(mean_logprob + bias_t, dim=1).cpu().numpy()
            for b, (y, x0) in enumerate(batch_positions):
                prob_sum[:, y:y + tile, x0:x0 + tile] += probs[b] * window
                weight_sum[y:y + tile, x0:x0 + tile] += window
    probs = (prob_sum / np.maximum(weight_sum, 1e-6))[:, :height, :width]
    pred = np.argmax(probs, axis=0).astype(np.uint8)
    conf = np.max(probs, axis=0).astype(np.float32)
    return pred, conf

def main():
    parser = argparse.ArgumentParser(description="GreenScape vegetation segmentation")
    parser.add_argument("--input", required=True)
    parser.add_argument("--output-dir", required=True)
    parser.add_argument("--checkpoint", default="weights/best.pt")
    parser.add_argument("--gsd", type=float, default=0.20)
    parser.add_argument("--tile", type=int, default=512)
    parser.add_argument("--stride", type=int, default=384)
    parser.add_argument("--min-area", type=float, default=None)
    parser.add_argument("--simplify", type=float, default=0.40)
    parser.add_argument("--tta", dest="tta", action="store_true", default=True, help="use 4-flip test-time augmentation (default)")
    parser.add_argument("--no-tta", dest="tta", action="store_false", help="disable test-time augmentation")
    parser.add_argument("--bias", dest="use_bias", action="store_true", default=True, help="use constrained logit bias (default)")
    parser.add_argument("--no-bias", dest="use_bias", action="store_false", help="disable constrained logit bias")
    args = parser.parse_args()

    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    image = np.array(Image.open(args.input).convert("RGB"))
    model, class_names, ckpt = load_model(args.checkpoint)
    logit_bias = DEFAULT_LOGIT_BIAS if args.use_bias else None
    pred, conf = predict_image(model, image, tile=args.tile, stride=args.stride, tta=args.tta, logit_bias=logit_bias)
    bias_dict = {name: round(float(DEFAULT_LOGIT_BIAS[i]), 4) for i, name in enumerate(class_names)} if args.use_bias else None

    Image.fromarray(pred).save(output_dir / "pred_mask.png")
    Image.fromarray(PALETTE[pred]).save(output_dir / "pred_color.png")
    geojson = mask_to_geojson(
        pred, conf_map=conf, class_names=class_names, gsd_m=args.gsd,
        min_area_m2=args.min_area, simplify_m=args.simplify,
        metadata={
            "input_file": Path(args.input).name,
            "checkpoint_epoch": ckpt.get("epoch"),
            "tta": bool(args.tta),
            "logit_bias": bias_dict,
        },
    )
    (output_dir / "polygons.geojson").write_text(json.dumps(geojson))

    summary = {
        "input": str(args.input),
        "image_shape": list(image.shape),
        "gsd_m": args.gsd,
        "tta": bool(args.tta),
        "logit_bias": bias_dict,
        "tile_px": args.tile,
        "stride_px": args.stride,
        "min_area_m2": args.min_area,
        "polygon_min_area_mode": "class_specific" if args.min_area is None else "global",
        "class_min_area_m2": {"tall_vegetation": 10.0, "grassland": 30.0, "cropland": 30.0, "default": 10.0} if args.min_area is None else None,
        "simplify_m": args.simplify,
        "polygons": len(geojson["features"]),
        "classes": {},
    }
    for class_id, name in enumerate(class_names):
        pixels = int((pred == class_id).sum())
        summary["classes"][name] = {
            "pixels": pixels,
            "area_m2": round(pixels * args.gsd ** 2, 2),
            "polygons": sum(1 for f in geojson["features"] if f["properties"]["class_id"] == class_id),
        }
    (output_dir / "summary.json").write_text(json.dumps(summary, indent=2))
    print(json.dumps(summary, indent=2))

if __name__ == "__main__":
    main()
