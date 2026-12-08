#!/usr/bin/env python3
"""
Generate high-craft shareable infographics for CopyPasteCure AI CSV Benchmark:
  1. share-assets/benchmark-card-1200x1200.png (Threads / IG / LinkedIn)
  2. share-assets/benchmark-pin-1000x1500.png  (Pinterest / Vertical Poster)

All sample figures are explicitly labeled MOCK SAMPLE DATA.
"""

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "share-assets"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Palette (modern dark editorial)
BG = "#0B0F17"
SURFACE = "#131A26"
SURFACE_ALT = "#182131"
BORDER = "#253147"
TEXT = "#F8FAFC"
TEXT_SUB = "#CBD5E1"
TEXT_MUTED = "#94A3B8"
TEAL = "#2DD4BF"
TEAL_BG = "#0D2B2B"
TEAL_BORDER = "#1F5D5A"
RED = "#FCA5A5"
RED_STRONG = "#F87171"
RED_BG = "#2D1418"
RED_BORDER = "#6E232B"
AMBER = "#FCD34D"
AMBER_BG = "#2C220D"
AMBER_BORDER = "#6B4E16"


def load_font(candidates, size):
    for path, index in candidates:
        p = Path(path)
        if p.exists():
            try:
                return ImageFont.truetype(str(p), size=size, index=index)
            except Exception:
                continue
    return ImageFont.load_default()


FONT_BOLD_CANDS = [
    ("/System/Library/Fonts/HelveticaNeue.ttc", 1),
    ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 0),
    ("/System/Library/Fonts/SFNS.ttf", 0),
]
FONT_REG_CANDS = [
    ("/System/Library/Fonts/HelveticaNeue.ttc", 0),
    ("/System/Library/Fonts/Supplemental/Arial.ttf", 0),
    ("/System/Library/Fonts/SFNS.ttf", 0),
]
FONT_MONO_CANDS = [
    ("/System/Library/Fonts/Menlo.ttc", 0),
    ("/System/Library/Fonts/SFNSMono.ttf", 0),
]


def f_bold(size):
    return load_font(FONT_BOLD_CANDS, size)


def f_reg(size):
    return load_font(FONT_REG_CANDS, size)


def f_mono(size):
    return load_font(FONT_MONO_CANDS, size)


def text_size(draw, text, font):
    bbox = draw.textbbox((0, 0), text, font=font)
    return bbox[2] - bbox[0], bbox[3] - bbox[1]


def wrap_text(draw, text, font, max_width):
    words = text.split()
    lines = []
    cur = ""
    for w in words:
        test = (cur + " " + w).strip()
        tw, _ = text_size(draw, test, font)
        if tw <= max_width or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_pill(draw, x, y, text, font, bg, border, fg, pad_x=14, pad_y=6):
    tw, th = text_size(draw, text, font)
    w = tw + pad_x * 2
    h = th + pad_y * 2 + 2
    draw.rounded_rectangle([x, y, x + w, y + h], radius=h // 2, fill=bg, outline=border, width=2)
    draw.text((x + pad_x, y + pad_y - 1), text, font=font, fill=fg)
    return w, h


MODES = [
    (
        "01",
        "Mixed-Memo Split Drops Rows",
        "Drops $6.10 fee-cover & -$50 refund yet writes 'Balanced!'",
        "Integer-cent sum check + red Human Review halt",
    ),
    (
        "02",
        "FX Spread Swallowed Silently",
        "Uses ~1.08 spot guess -> $18.14 QuickBooks clearing drift",
        "Anchors to exact settled USD cents + flags FX rows",
    ),
    (
        "03",
        "Leading Zeros Stripped to Int",
        "ZIP 02138 -> 2138 | SKU 004192 -> 4192 | UPC -> 1.23E+10",
        "String-first RFC 4180 parser — zero type coercion",
    ),
    (
        "04",
        "Pending & Canceled Mixed In",
        "Sums -$1,500 canceled wire & -$350 hotel hold into cash",
        "Quarantines Pending / Canceled / Memo before export",
    ),
    (
        "05",
        "Hallucinated Missing Fields",
        "Invents blank dates & fake payout_id po_mock_902 silently",
        "Zero-fabrication rule — blocks export until reviewed",
    ),
]


def build_square_card():
    W, H = 1200, 1200
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)

    # Outer subtle frame
    draw.rounded_rectangle([24, 24, W - 24, H - 24], radius=24, fill=BG, outline=BORDER, width=2)

    pad = 58
    y = 54

    # Top badges row
    w1, _ = draw_pill(draw, pad, y, "REPRODUCIBLE CSV BENCHMARK", f_mono(16), TEAL_BG, TEAL_BORDER, TEAL)
    draw_pill(draw, pad + w1 + 14, y, "MOCK SAMPLE DATA", f_mono(16), AMBER_BG, AMBER_BORDER, AMBER)

    # Brand top right
    brand_font = f_bold(22)
    bw, _ = text_size(draw, "CopyPasteCure", brand_font)
    draw.text((W - pad - bw, y + 4), "CopyPasteCure", font=brand_font, fill=TEXT)

    y += 58
    # Main Headline
    title_font = f_bold(42)
    for line in ["Why Generic Chat AI Silently", "Breaks Back-Office CSVs"]:
        draw.text((pad, y), line, font=title_font, fill=TEXT)
        y += 50

    y += 6
    sub_font = f_reg(20)
    draw.text(
        (pad, y),
        "5 reproducible failure modes vs. deterministic local scripts (integer cents + review queue)",
        font=sub_font,
        fill=TEXT_MUTED,
    )
    y += 42

    # Column header strip
    col_x1 = pad
    col_w = W - pad * 2
    draw.rounded_rectangle([col_x1, y, col_x1 + col_w, y + 44], radius=10, fill=SURFACE_ALT, outline=BORDER, width=1)
    hdr_font = f_mono(16)
    draw.text((col_x1 + 18, y + 12), "FAILURE MODE", font=hdr_font, fill=TEXT_SUB)
    draw.text((col_x1 + 355, y + 12), "GENERIC CHAT AI (SILENT FAIL)", font=hdr_font, fill=RED_STRONG)
    draw.text((col_x1 + 745, y + 12), "LOCAL SCRIPT GUARDRAIL", font=hdr_font, fill=TEAL)
    y += 58

    # 5 Row Cards
    row_h = 132
    row_gap = 14
    num_font = f_mono(18)
    name_font = f_bold(21)
    body_font = f_reg(18)

    for num, name, ai_fail, det_fix in MODES:
        draw.rounded_rectangle([col_x1, y, col_x1 + col_w, y + row_h], radius=14, fill=SURFACE, outline=BORDER, width=2)

        # Left column: badge + title
        draw.rounded_rectangle([col_x1 + 16, y + 18, col_x1 + 60, y + 48], radius=8, fill=RED_BG, outline=RED_BORDER, width=1)
        draw.text((col_x1 + 27, y + 23), num, font=num_font, fill=RED)
        name_lines = wrap_text(draw, name, name_font, 248)
        ny = y + 18
        for nl in name_lines:
            draw.text((col_x1 + 74, ny), nl, font=name_font, fill=TEXT)
            ny += 27

        # Middle box: Chat AI failure
        mid_x = col_x1 + 350
        mid_w = 376
        draw.rounded_rectangle([mid_x, y + 14, mid_x + mid_w, y + row_h - 14], radius=10, fill=RED_BG, outline=RED_BORDER, width=1)
        ai_lines = wrap_text(draw, "X  " + ai_fail, body_font, mid_w - 28)
        ay = y + 28
        for al in ai_lines[:3]:
            draw.text((mid_x + 14, ay), al, font=body_font, fill=RED)
            ay += 26

        # Right box: Deterministic guardrail
        right_x = col_x1 + 740
        right_w = col_w - 754
        draw.rounded_rectangle([right_x, y + 14, right_x + right_w, y + row_h - 14], radius=10, fill=TEAL_BG, outline=TEAL_BORDER, width=1)
        det_lines = wrap_text(draw, "+  " + det_fix, body_font, right_w - 28)
        dy = y + 28
        for dl in det_lines[:3]:
            draw.text((right_x + 14, dy), dl, font=body_font, fill=TEAL)
            dy += 26

        y += row_h + row_gap

    # Bottom CTA Footer Bar
    foot_y = H - 122
    draw.rounded_rectangle([pad, foot_y, W - pad, H - 48], radius=14, fill=SURFACE_ALT, outline=TEAL_BORDER, width=2)
    draw.text((pad + 22, foot_y + 14), "Download all 5 MOCK SAMPLE DATA CSVs + free 0-upload browser tools:", font=f_bold(19), fill=TEXT)
    draw.text((pad + 22, foot_y + 42), "copypastecure.github.io/benchmark/ai-csv-silent-failures/", font=f_mono(18), fill=TEAL)

    out_path = OUT_DIR / "benchmark-card-1200x1200.png"
    img.save(out_path, format="PNG", optimize=True)
    return out_path


def build_vertical_pin():
    W, H = 1000, 1500
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)

    draw.rounded_rectangle([22, 22, W - 22, H - 22], radius=24, fill=BG, outline=BORDER, width=2)

    pad = 54
    inner_w = W - pad * 2
    y = 54

    w1, _ = draw_pill(draw, pad, y, "AI CSV FAILURE BENCHMARK", f_mono(16), TEAL_BG, TEAL_BORDER, TEAL)
    draw_pill(draw, pad + w1 + 14, y, "MOCK SAMPLE DATA", f_mono(16), AMBER_BG, AMBER_BORDER, AMBER)

    y += 58
    title_font = f_bold(46)
    for line in ["5 Ways Generic Chat AI", "Silently Breaks Your", "Accounting & Ops CSVs"]:
        draw.text((pad, y), line, font=title_font, fill=TEXT)
        y += 54

    y += 8
    sub_font = f_reg(21)
    for sl in wrap_text(
        draw,
        "Reproducible on 5 synthetic MOCK SAMPLE DATA files — and why integer-cent local scripts with a Human Review Queue never guess silently.",
        sub_font,
        inner_w,
    ):
        draw.text((pad, y), sl, font=sub_font, fill=TEXT_MUTED)
        y += 30

    y += 18

    # 5 stacked detail cards
    card_h = 178
    gap = 16
    for num, name, ai_fail, det_fix in MODES:
        draw.rounded_rectangle([pad, y, pad + inner_w, y + card_h], radius=16, fill=SURFACE, outline=BORDER, width=2)

        # Card header line
        draw.rounded_rectangle([pad + 18, y + 16, pad + 64, y + 48], radius=8, fill=RED_BG, outline=RED_BORDER, width=1)
        draw.text((pad + 29, y + 21), num, font=f_mono(18), fill=RED)
        draw.text((pad + 80, y + 18), name, font=f_bold(24), fill=TEXT)

        # Two inner boxes side by side
        box_y = y + 62
        box_h = card_h - 78
        half_w = (inner_w - 50) // 2

        # Left: AI Fail
        lx = pad + 18
        draw.rounded_rectangle([lx, box_y, lx + half_w, box_y + box_h], radius=10, fill=RED_BG, outline=RED_BORDER, width=1)
        draw.text((lx + 14, box_y + 10), "CHAT AI SILENT FAILURE", font=f_mono(13), fill=RED_STRONG)
        ay = box_y + 34
        for al in wrap_text(draw, ai_fail, f_reg(18), half_w - 28)[:2]:
            draw.text((lx + 14, ay), al, font=f_reg(18), fill=RED)
            ay += 25

        # Right: Deterministic Guardrail
        rx = lx + half_w + 14
        draw.rounded_rectangle([rx, box_y, rx + half_w, box_y + box_h], radius=10, fill=TEAL_BG, outline=TEAL_BORDER, width=1)
        draw.text((rx + 14, box_y + 10), "DETERMINISTIC LOCAL SCRIPT", font=f_mono(13), fill=TEAL)
        dy = box_y + 34
        for dl in wrap_text(draw, det_fix, f_reg(18), half_w - 28)[:2]:
            draw.text((rx + 14, dy), dl, font=f_reg(18), fill=TEAL)
            dy += 25

        y += card_h + gap

    # Footer banner
    foot_y = H - 154
    draw.rounded_rectangle([pad, foot_y, pad + inner_w, H - 46], radius=16, fill=SURFACE_ALT, outline=TEAL_BORDER, width=2)
    draw.text((pad + 22, foot_y + 16), "CopyPasteCure — 100% Browser-Local CSV & Bookkeeping Tools", font=f_bold(21), fill=TEXT)
    draw.text((pad + 22, foot_y + 48), "Zero file uploads  |  Integer-cent math  |  Free forever  |  All examples: MOCK SAMPLE DATA", font=f_reg(17), fill=TEXT_SUB)
    draw.text((pad + 22, foot_y + 76), "copypastecure.github.io/benchmark/ai-csv-silent-failures/", font=f_mono(18), fill=TEAL)

    out_path = OUT_DIR / "benchmark-pin-1000x1500.png"
    img.save(out_path, format="PNG", optimize=True)
    return out_path


if __name__ == "__main__":
    p1 = build_square_card()
    p2 = build_vertical_pin()
    print(f"Generated {p1} and {p2}")
