"""Generate web-ready photo variants for the site.

The site has no build step, so resized images are committed next to their
sources. Run from the repository root after adding or replacing a photo:

    python3 _tools/optimize_images.py

Requires Pillow (pip install Pillow). For every entry in JOBS it writes
<out>.jpg (max 1600px wide), <out>-800.webp and, when the source is wide
enough, <out>-1600.webp. Existing outputs are overwritten. Jekyll does not
publish folders that start with "_", so this script is not deployed.
"""

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
EVENT = ROOT / "assets/images/events/blitz-2026"

# (source, output path without extension)
JOBS = [
    (EVENT / "opening-briefing.jpg", EVENT / "opening-briefing"),
    (EVENT / "student-project-build.jpg", EVENT / "student-project-build"),
    (EVENT / "student-team-with-judges.jpg", EVENT / "student-team-with-judges"),
    (EVENT / "active-build-session.jpg", EVENT / "active-build-session"),
    (EVENT / "award-ceremony.jpg", EVENT / "award-ceremony"),
    (EVENT / "event-participants.jpg", EVENT / "event-participants"),
    (ROOT / "assets/images/IMG_2857.JPG", EVENT / "team-research"),
    (ROOT / "assets/images/IMG_3003.JPG", EVENT / "team-pitch"),
    (ROOT / "assets/images/IMG_3031.JPG", EVENT / "closing-group-photo"),
    (ROOT / "_tools/zaman-surfer-source.png", ROOT / "assets/images/projects/zaman-surfer"),
]


def fit(image, width):
    if image.width <= width:
        return image
    height = round(image.height * width / image.width)
    return image.resize((width, height), Image.LANCZOS)


def main():
    for source, out in JOBS:
        image = ImageOps.exif_transpose(Image.open(source)).convert("RGB")
        jpg = out.with_suffix(".jpg")
        # Never re-encode an existing small JPEG source in place.
        if jpg != source:
            fit(image, 1600).save(jpg, "JPEG", quality=80, optimize=True, progressive=True)
        fit(image, 800).save(f"{out}-800.webp", "WEBP", quality=74, method=6)
        if image.width >= 1600:
            fit(image, 1600).save(f"{out}-1600.webp", "WEBP", quality=72, method=6)
        print(f"{out.relative_to(ROOT)}  ({image.width}x{image.height})")


if __name__ == "__main__":
    main()
