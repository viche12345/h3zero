"""Pure mapping from pinned ComfyUI events to browser-safe progress."""

from __future__ import annotations


def progress_from_comfy_event(event: str, data: dict) -> dict | None:
    if event == "progress_state":
        sample = (data.get("nodes") or {}).get("sample")
        if not isinstance(sample, dict) or sample.get("state") != "running":
            return None
        maximum = float(sample.get("max") or 0)
        value = float(sample.get("value") or 0)
        if maximum <= 0:
            return None
        return {
            "phase": "sampling",
            "message": "Generating video and audio",
            "percent": max(0.0, min(1.0, value / maximum)),
        }
    if event != "executing":
        return None
    node = data.get("node")
    if node is None:
        return None
    node = str(node)
    if (
        node in {"model", "turbo_lora", "spectrum", "clip", "video_vae", "audio_vae"}
        or node.startswith("style_lora_")
        or node.startswith("load_reference")
    ):
        return {"phase": "loading", "message": "Loading models and reference media"}
    if node.startswith("reference_components") or node == "conditioning":
        return {"phase": "conditioning", "message": "Preparing prompt and conditioning"}
    if node == "sample":
        return {"phase": "sampling", "message": "Generating video and audio"}
    if node in {"decode_video", "decode_audio"}:
        return {"phase": "decoding", "message": "Decoding generated media"}
    if node in {"create_video", "save_video"}:
        return {"phase": "saving", "message": "Muxing and saving the MP4"}
    return None


PREVIEW_MIME_TYPES = {"video/mp4", "image/webp", "image/jpeg"}


def preview_from_comfy_event(event: str, data: dict) -> dict | None:
    """Return a sampled KJ preview; the step-0 noise frame is skipped."""
    if event != "kj_preview_override":
        return None
    image, mime, step = data.get("image"), data.get("mime"), data.get("step")
    if not isinstance(image, str) or mime not in PREVIEW_MIME_TYPES:
        return None
    if not isinstance(step, int) or step < 1:
        return None
    total = data.get("total")
    return {
        "data": image,
        "mime": mime,
        "step": step,
        "total": total if isinstance(total, int) else None,
    }
