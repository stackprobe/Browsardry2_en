"""Synchronize editable scenery PNGs to game JPEGs (requires Pillow)."""

import hashlib
import json
from io import BytesIO
from pathlib import Path
from tempfile import NamedTemporaryFile

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
QUALITY = 90
BACKGROUND = "#080e0c"  # drawScenery() in DocRoot/game.js


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def convert(png_data):
    with Image.open(BytesIO(png_data)) as source:
        if source.format != "PNG":
            raise ValueError("Scenery source must be PNG")
        rgba = source.convert("RGBA")
        rgb = Image.new("RGB", source.size, BACKGROUND)
        rgb.paste(rgba, mask=rgba.getchannel("A"))
        output = BytesIO()
        rgb.save(output, format="JPEG", quality=QUALITY, optimize=True)
        return output.getvalue()


def replace_file(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as temporary:
        temp_path = Path(temporary.name)
        temporary.write(data)
    try:
        temp_path.replace(path)
    finally:
        temp_path.unlink(missing_ok=True)


def sync(scenery, manifest_path):
    originals = scenery / "png"
    destination = scenery / "jpg"
    if not originals.is_dir():
        raise FileNotFoundError(f"PNG source directory missing: {originals}")

    previous = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}
    previous_files = previous.get("files", {}) if previous.get("quality") == QUALITY else {}
    manifest = {"quality": QUALITY, "files": {}}
    expected = set()
    updated = deleted = 0

    for source in sorted(originals.rglob("*.png")):
        if not source.is_file():
            continue
        relative = source.relative_to(originals).as_posix()
        target = (destination / relative).with_suffix(".jpg")
        expected.add(target)
        png_data = source.read_bytes()
        png_hash = sha256(png_data)
        jpg_hash = sha256(target.read_bytes()) if target.is_file() else None
        if jpg_hash is None or previous_files.get(relative) != {"png": png_hash, "jpg": jpg_hash}:
            jpg_data = convert(png_data)
            replace_file(target, jpg_data)
            jpg_hash = sha256(jpg_data)
            updated += 1
        manifest["files"][relative] = {"png": png_hash, "jpg": jpg_hash}

    for target in destination.rglob("*.jpg"):
        if target.is_file() and target not in expected:
            target.unlink()
            deleted += 1
    for directory in sorted(destination.rglob("*"), key=lambda p: len(p.parts), reverse=True):
        if directory.is_dir() and not any(directory.iterdir()):
            directory.rmdir()

    manifest_data = (json.dumps(manifest, indent=2, sort_keys=True) + "\n").encode("utf-8")
    if not manifest_path.exists() or manifest_path.read_bytes() != manifest_data:
        replace_file(manifest_path, manifest_data)
    print(f"Scenery: {updated} updated, {deleted} deleted, {len(expected) - updated} unchanged")


if __name__ == "__main__":
    sync(ROOT / "DocRoot/assets/scenery", ROOT / "tools/scenery-hashes.json")
