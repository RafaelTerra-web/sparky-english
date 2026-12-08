#!/usr/bin/env python3
"""
Remasters the Sparky and Pinky startup blinking loops using Gemini Omni 1.2 Flash
(`gemini-omni-1.2-flash`) via the official google-genai SDK (Interactions API v1beta).

Pipeline:
1. Composites each transparent mascot source PNG onto a flat #00FF00 1280x720 keyframe.
2. Calls `gemini-omni-1.2-flash` with identical first and last frames (3s, 1080p, 16:9)
   to generate a seamless blinking loop.
3. Extracts frames via ffmpeg, removes #00FF00 via border flood-fill + soft alpha +
   nearest-interior color decontamination, crops to a stable union bounding box, and
   encodes transparent animated WebP (288x288, 20 fps) + static still WebP for
   `prefers-reduced-motion: reduce`.

Requires: GEMINI_API_KEY env var, ffmpeg on PATH, google-genai >= 2.30.1, pillow, numpy.
"""

import argparse
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image
from google import genai
from google.genai import types

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "motion"
MANIFEST_PATH = OUT_DIR / "opening-manifest.json"
MODEL = "gemini-omni-1.2-flash"

MASCOTS = {
    "sparky": {
        "source": "public/visuals/sparky-panda.png",
        "prompt": (
            "Use the first image as the starting frame and the second image as the final frame for a seamless loop. "
            "Single unbroken locked static camera shot with zero zoom, zero pan, and zero scene cuts. "
            "Keep the flat solid bright chroma-key green (#00FF00) background completely uniform, unlit, and unchanged throughout, "
            "with zero shadows, zero ground plane, zero gradients, and zero green bounce light on the character. "
            "Animate the cute 2D illustrated panda Sparky in the exact clean flat-shaded storybook illustration style, colors, and proportions of the keyframes: "
            "[0-0.4s] Sparky breathes softly with a tiny gentle joyful lift while hugging his dark notebook; "
            "[0.4-0.9s] Sparky performs a warm, expressive, crisp natural blink as both upper eyelids smoothly close into happy curved crescents and open cleanly back up with bright catchlights, accompanied by a tiny endearing head tilt, subtle ear wiggle, and a gentle flutter of his coral-orange scarf tails; "
            "[0.9-2.2s] Sparky smiles warmly with lively subtle breathing and a soft follow-through sway of the scarf; "
            "[2.2-3.0s] Sparky settles smoothly and effortlessly back into the exact starting pose and expression. "
            "No text, no sparkles, no particles, no extra objects, no dialogue, complete silence."
        ),
    },
    "pinky": {
        "source": "public/visuals/pinky-v2.png",
        "prompt": (
            "Use the first image as the starting frame and the second image as the final frame for a seamless loop. "
            "Single unbroken locked static camera shot with zero zoom, zero pan, and zero scene cuts. "
            "Keep the flat solid bright chroma-key green (#00FF00) background completely uniform, unlit, and unchanged throughout, "
            "with zero shadows, zero ground plane, zero gradients, and zero green bounce light on the character. "
            "Animate the cute 2D illustrated pink creature Pinky in the exact clean soft-shaded storybook illustration style, colors, and proportions of the keyframes: "
            "[0-0.4s] Pinky sits cheerfully with gentle lively breathing and a subtle happy anticipation; "
            "[0.4-0.9s] Pinky performs a warm, expressive, adorable natural blink as both large eyes smoothly close with her curved eyelashes into joyful smiling crescents and open cleanly back up with bright catchlights, accompanied by a soft playful perk and sway of her big pink ears and a tiny sweet head tilt; "
            "[0.9-2.2s] Pinky radiates a cozy cheerful smile with gentle breathing, a soft follow-through bounce in her ears, and a tiny cozy wiggle of her front paws; "
            "[2.2-3.0s] Pinky settles smoothly and effortlessly back into the exact starting pose and expression. "
            "No text, no sparkles, no particles, no extra objects, no dialogue, complete silence."
        ),
    },
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def dilate_mask(mask: np.ndarray, radius: int) -> np.ndarray:
    out = mask.copy()
    for _ in range(radius):
        padded = np.pad(out, 1, mode="constant", constant_values=False)
        out = (
            padded[1:-1, 1:-1]
            | padded[:-2, 1:-1]
            | padded[2:, 1:-1]
            | padded[1:-1, :-2]
            | padded[1:-1, 2:]
            | padded[:-2, :-2]
            | padded[:-2, 2:]
            | padded[2:, :-2]
            | padded[2:, 2:]
        )
    return out


def erode_mask(mask: np.ndarray, radius: int) -> np.ndarray:
    return ~dilate_mask(~mask, radius)


def flood_fill_exterior(is_green: np.ndarray) -> np.ndarray:
    h, w = is_green.shape
    bg = np.zeros((h, w), dtype=bool)
    bg[0, :] = is_green[0, :]
    bg[-1, :] = is_green[-1, :]
    bg[:, 0] = is_green[:, 0]
    bg[:, -1] = is_green[:, -1]
    for _ in range(16):
        prev = int(bg.sum())
        for y in range(1, h):
            bg[y] |= bg[y - 1] & is_green[y]
        for y in range(h - 2, -1, -1):
            bg[y] |= bg[y + 1] & is_green[y]
        for x in range(1, w):
            bg[:, x] |= bg[:, x - 1] & is_green[:, x]
        for x in range(w - 2, -1, -1):
            bg[:, x] |= bg[:, x + 1] & is_green[:, x]
        if int(bg.sum()) == prev:
            break
    return bg


def matte_frame(rgb: np.ndarray) -> np.ndarray:
    r = rgb[:, :, 0].astype(np.float32)
    g = rgb[:, :, 1].astype(np.float32)
    b = rgb[:, :, 2].astype(np.float32)

    bg_g = float(np.median([g[:20, :20], g[:20, -20:]]))
    bg_r = float(np.median([r[:20, :20], r[:20, -20:]]))
    bg_b = float(np.median([b[:20, :20], b[:20, -20:]]))
    bg_excess = bg_g - max(bg_r, bg_b)

    excess = g - np.maximum(r, b)
    bg_region = flood_fill_exterior(excess > 22.0) | ((excess > 110.0) & (g > 165.0))
    band = dilate_mask(bg_region, 3)

    alpha = np.ones((rgb.shape[0], rgb.shape[1]), dtype=np.float32)
    t_low = 14.0
    t_high = max(135.0, bg_excess * 0.58)
    alpha[band] = (1.0 - np.clip((excess - t_low) / (t_high - t_low), 0.0, 1.0))[band]
    alpha[erode_mask(bg_region, 1) & (excess > 90.0)] = 0.0
    alpha[alpha < 0.02] = 0.0

    clean_fg = (alpha > 0.995) & (excess < 10.0) & (~dilate_mask(alpha < 0.95, 2))
    decontam = rgb.astype(np.float32).copy()
    valid = clean_fg.copy()

    for _ in range(6):
        need = (~valid) & (alpha > 0.0)
        if not np.any(need):
            break
        v_f = valid.astype(np.float32)
        pv = np.pad(v_f, 1, mode="constant", constant_values=0.0)
        pimg = np.pad(decontam * v_f[:, :, None], ((1, 1), (1, 1), (0, 0)), mode="constant", constant_values=0.0)
        wsum = (
            pv[:-2, :-2] + pv[:-2, 1:-1] + pv[:-2, 2:]
            + pv[1:-1, :-2] + pv[1:-1, 2:]
            + pv[2:, :-2] + pv[2:, 1:-1] + pv[2:, 2:]
        )
        csum = (
            pimg[:-2, :-2] + pimg[:-2, 1:-1] + pimg[:-2, 2:]
            + pimg[1:-1, :-2] + pimg[1:-1, 2:]
            + pimg[2:, :-2] + pimg[2:, 1:-1] + pimg[2:, 2:]
        )
        can_fill = need & (wsum > 0.5)
        decontam[can_fill] = csum[can_fill] / wsum[can_fill, None]
        valid = valid | can_fill

    edge_or_spill = (alpha > 0.0) & ((alpha < 0.995) | (excess > 8.0) | dilate_mask(alpha < 0.95, 2))
    out_rgb = rgb.astype(np.float32).copy()
    replace_w = np.clip(np.maximum(1.0 - alpha, (excess - 4.0) / 28.0) * 1.35, 0.0, 1.0)
    replace_w = np.where(alpha < 0.95, 1.0, replace_w)
    out_rgb[edge_or_spill] = (
        out_rgb[edge_or_spill] * (1.0 - replace_w[edge_or_spill, None])
        + decontam[edge_or_spill] * replace_w[edge_or_spill, None]
    )

    g_cap = np.maximum(out_rgb[:, :, 0], out_rgb[:, :, 2]) + 4.0
    out_rgb[:, :, 1] = np.where(edge_or_spill, np.minimum(out_rgb[:, :, 1], g_cap), out_rgb[:, :, 1])
    out_rgb[alpha == 0.0] = 0.0

    rgba = np.empty((rgb.shape[0], rgb.shape[1], 4), dtype=np.uint8)
    rgba[:, :, :3] = np.clip(np.round(out_rgb), 0, 255).astype(np.uint8)
    rgba[:, :, 3] = np.clip(np.round(alpha * 255.0), 0, 255).astype(np.uint8)
    return rgba


def premultiplied_resize(rgba: np.ndarray, size: int) -> Image.Image:
    a = rgba[:, :, 3:4].astype(np.float32) / 255.0
    premul = rgba.astype(np.float32)
    premul[:, :, :3] *= a
    chans = [
        np.array(Image.fromarray(premul[:, :, c], mode="F").resize((size, size), Image.Resampling.LANCZOS), dtype=np.float32)
        for c in range(4)
    ]
    res = np.stack(chans, axis=-1)
    ra = np.clip(res[:, :, 3:4], 0.0, 255.0)
    rgb = np.where(ra > 1.0, res[:, :, :3] / np.maximum(ra / 255.0, 1e-5), 0.0)
    out = np.empty((size, size, 4), dtype=np.uint8)
    out[:, :, :3] = np.clip(np.round(rgb), 0, 255).astype(np.uint8)
    out[:, :, 3] = np.clip(np.round(ra[:, :, 0]), 0, 255).astype(np.uint8)
    return Image.fromarray(out, mode="RGBA")


def build_keyframe(source_path: Path, out_path: Path, target_box: int = 540) -> None:
    img = Image.open(source_path).convert("RGBA")
    arr = np.array(img)
    ys, xs = np.where(arr[:, :, 3] > 10)
    crop = img.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    scale = min(target_box / crop.width, target_box / crop.height)
    nw, nh = int(round(crop.width * scale)), int(round(crop.height * scale))
    resized = crop.resize((nw, nh), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (1280, 720), (0, 255, 0, 255))
    canvas.alpha_composite(resized, ((1280 - nw) // 2, (720 - nh) // 2))
    canvas.convert("RGB").save(out_path, "PNG")


def generate_mascot(name: str, work_dir: Path, ffmpeg_bin: str, out_size: int, fps: int, quality: int) -> dict:
    spec = MASCOTS[name]
    source_path = ROOT / spec["source"]
    keyframe_path = work_dir / f"{name}_keyframe.png"
    mp4_path = work_dir / f"{name}_omni.mp4"
    build_keyframe(source_path, keyframe_path)

    client = genai.Client(http_options=types.HttpOptions(api_version="v1beta", timeout=600_000))
    b64 = base64.b64encode(keyframe_path.read_bytes()).decode("ascii")
    print(f"[{name}] Generating seamless 3s 1080p loop with {MODEL}...", flush=True)
    interaction = client.interactions.create(
        model=MODEL,
        input=[
            {"type": "image", "data": b64, "mime_type": "image/png"},
            {"type": "image", "data": b64, "mime_type": "image/png"},
            {"type": "text", "text": spec["prompt"]},
        ],
        response_format={
            "type": "video",
            "aspect_ratio": "16:9",
            "resolution": "1080p",
            "duration": "3s",
            "delivery": "uri",
        },
    )

    output_video = getattr(interaction, "output_video", None)
    if output_video and getattr(output_video, "uri", None):
        video_bytes = client.files.download(file=output_video.uri)
    elif output_video and getattr(output_video, "data", None):
        raw = output_video.data
        video_bytes = base64.b64decode(raw) if isinstance(raw, str) else bytes(raw)
    else:
        raise RuntimeError(f"[{name}] No output video returned from {MODEL}")

    mp4_path.write_bytes(video_bytes)
    frames_dir = work_dir / f"{name}_frames"
    frames_dir.mkdir(parents=True, exist_ok=True)
    subprocess.run([ffmpeg_bin, "-y", "-i", str(mp4_path), str(frames_dir / "f_%04d.png")], capture_output=True, check=True)
    frame_files = sorted(frames_dir.glob("*.png"))

    target_frames = int(round(3.0 * fps))
    sample_idxs = [round(i * (len(frame_files) - 1) / (target_frames - 1)) for i in range(target_frames)]

    matted = []
    min_x, min_y, max_x, max_y = 1080, 1080, 0, 0
    for idx in sample_idxs:
        im = Image.open(frame_files[idx]).convert("RGB")
        left = (im.width - im.height) // 2
        sq = np.array(im.crop((left, 0, left + im.height, im.height)))
        rgba = matte_frame(sq)
        matted.append(rgba)
        ys, xs = np.where(rgba[:, :, 3] > 20)
        if len(xs):
            min_x = min(min_x, int(xs.min()))
            min_y = min(min_y, int(ys.min()))
            max_x = max(max_x, int(xs.max()))
            max_y = max(max_y, int(ys.max()))

    side = int(round(max(max_x - min_x + 1, max_y - min_y + 1) * 1.08))
    cx, cy = (min_x + max_x) // 2, (min_y + max_y) // 2
    x0 = max(0, min(1080 - side, cx - side // 2))
    y0 = max(0, min(1080 - side, cy - side // 2))

    pil_frames = [premultiplied_resize(r[y0:y0 + side, x0:x0 + side], out_size) for r in matted]
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    anim_path = OUT_DIR / f"opening-{name}.webp"
    still_path = OUT_DIR / f"opening-{name}-still.webp"
    pil_frames[0].save(
        anim_path,
        format="WEBP",
        save_all=True,
        append_images=pil_frames[1:],
        duration=int(round(1000 / fps)),
        loop=0,
        lossless=False,
        quality=quality,
        method=4,
        background=(0, 0, 0, 0),
    )
    pil_frames[0].save(still_path, format="WEBP", quality=88, method=6)

    return {
        "sourceArtwork": f"/{spec['source'].removeprefix('public/')}",
        "interactionId": getattr(interaction, "id", None),
        "animated": {
            "file": f"/motion/{anim_path.name}",
            "format": "animated WebP",
            "alpha": True,
            "width": out_size,
            "height": out_size,
            "fps": fps,
            "frames": len(pil_frames),
            "durationSec": 3.0,
            "bytes": anim_path.stat().st_size,
            "sha256": sha256_file(anim_path),
        },
        "still": {
            "file": f"/motion/{still_path.name}",
            "format": "WebP",
            "alpha": True,
            "width": out_size,
            "height": out_size,
            "bytes": still_path.stat().st_size,
            "sha256": sha256_file(still_path),
        },
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Remaster Sparky & Pinky opening loops via Gemini Omni 1.2 Flash.")
    parser.add_argument("--only", choices=["sparky", "pinky"], help="Regenerate only one mascot")
    parser.add_argument("--size", type=int, default=288, help="Output WebP square dimension (default: 288)")
    parser.add_argument("--fps", type=int, default=20, help="Output WebP FPS (default: 20)")
    parser.add_argument("--quality", type=int, default=74, help="Output animated WebP quality (default: 74)")
    args = parser.parse_args()

    if not os.environ.get("GEMINI_API_KEY"):
        print("Error: GEMINI_API_KEY environment variable is required.", file=sys.stderr)
        sys.exit(1)

    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        print("Error: ffmpeg not found on PATH.", file=sys.stderr)
        sys.exit(1)

    targets = [args.only] if args.only else ["sparky", "pinky"]
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8")) if MANIFEST_PATH.exists() else {"version": 1, "mascots": {}}

    with tempfile.TemporaryDirectory(prefix="sparky-opening-remaster-") as tmp:
        work_dir = Path(tmp)
        with ThreadPoolExecutor(max_workers=len(targets)) as pool:
            futs = {pool.submit(generate_mascot, m, work_dir, ffmpeg_bin, args.size, args.fps, args.quality): m for m in targets}
            for fut in as_completed(futs):
                name = futs[fut]
                manifest.setdefault("mascots", {})[name] = fut.result()

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Updated {MANIFEST_PATH}")


if __name__ == "__main__":
    main()
