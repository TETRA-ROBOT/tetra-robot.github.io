"""소개 페이지 사진을 회사 자료에서 만든다 (site/assets/img/).

  python scripts/build_catalog_images.py <카탈로그.pdf> <tetra_integration 폴더> <로고 폴더>

  카탈로그.pdf     261111_휴림에이텍_TETRA시리즈_카탈로그.pdf (공개 배포용 카탈로그)
  tetra_integration docs/images/tetra-m.gif · tetra-s.gif (실제 로봇 주행 영상)
  로고 폴더        휴림에이텍 로고.zip 을 푼 폴더 (03.휴림에이텍 로고_화이트.png 등)

카탈로그 PDF 안의 그림을 쪽·순번(xref)으로 꺼낸다. 카탈로그가 새 판으로 바뀌면 xref 가 달라지므로
PICKS 를 다시 맞춘다 (scratch 에 모든 그림을 꺼내 보고 고르면 된다). 사진은 WebP 로 줄여 둔다.
"""
import io
import sys
from pathlib import Path

import pymupdf
from PIL import Image, ImageSequence

OUT = Path(__file__).resolve().parent.parent / "site" / "assets" / "img"

# (쪽, xref) → (파일 이름, 최대 가로 px). 투명 배경 렌더는 알파를 살린다
PICKS = {
    (2, 54): ("model-edu", 900),
    (3, 70): ("model-s", 900),
    (4, 85): ("model-m", 900),
    (5, 102): ("model-mh", 900),
    (6, 121): ("model-h", 900),
    (1, 42): ("hero-m", 1000),
    (7, 261): ("field-expo", 900),
    (7, 263): ("field-logistics", 800),
    (7, 265): ("field-factory", 800),
    (7, 267): ("field-edu", 800),
    (7, 269): ("field-edu-2", 800),
    (7, 271): ("field-cobot", 900),
    (7, 256): ("field-tablet", 800),
    (7, 259): ("field-map", 700),
    (1, 47): ("awards", 700),
}


def extract(doc, xref):
    pix = pymupdf.Pixmap(doc, xref)
    smask = doc.extract_image(xref).get("smask")
    if smask:
        pix = pymupdf.Pixmap(pix, pymupdf.Pixmap(doc, smask))
    if pix.n - pix.alpha > 3:
        pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
    return Image.open(io.BytesIO(pix.tobytes("png")))


def save(im, name, width):
    if im.mode == "RGBA":
        bbox = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
        if bbox:
            im = im.crop(bbox)
    else:
        im = im.convert("RGB")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    path = OUT / f"{name}.webp"
    im.save(path, "WEBP", quality=82, method=6)
    print(f"{path.name:24} {im.width}x{im.height} {path.stat().st_size // 1024} KB")


def gif_to_webp(src, name, width):
    im = Image.open(src)
    frames, durations = [], []
    for f in ImageSequence.Iterator(im):
        fr = f.convert("RGB")
        if fr.width > width:
            fr = fr.resize((width, round(fr.height * width / fr.width)), Image.LANCZOS)
        frames.append(fr)
        durations.append(f.info.get("duration", 100))
    path = OUT / f"{name}.webp"
    frames[0].save(path, "WEBP", save_all=True, append_images=frames[1:], duration=durations, loop=0, quality=70, method=6)
    print(f"{path.name:24} {frames[0].width}x{frames[0].height} x{len(frames)} {path.stat().st_size // 1024} KB")


def main():
    catalog, integration, logos = map(Path, sys.argv[1:4])
    OUT.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(catalog)
    for (page, xref), (name, width) in PICKS.items():
        save(extract(doc, xref), name, width)
    gif_to_webp(integration / "docs/images/tetra-m.gif", "real-m", 400)
    gif_to_webp(integration / "docs/images/tetra-s.gif", "real-s", 400)
    for src, name in [("03.휴림에이텍 로고_화이트.png", "hyulim-white"), ("03.휴림에이텍 로고_원본.png", "hyulim")]:
        Image.open(logos / src).save(OUT / f"{name}.png", optimize=True)
        print(f"{name}.png")


if __name__ == "__main__":
    main()
