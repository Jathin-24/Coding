#!/usr/bin/env python3
"""
LogoForge CLI  –  Browser Extension Icon Resizer & Generator
Usage:
    python generate.py <input_image> [output_dir] [options]

Examples:
    python generate.py logo.png
    python generate.py logo.png my_icons --sizes 16,32,48,128 --padding 10 --round 25 --background "#1e293b"
    python generate.py logo.png icons    --format webp
"""
import os
import sys
import argparse
import json
from PIL import Image, ImageDraw, ImageChops

# ──────────────────────────── ANSI colours ───────────────────────────────────
BLUE   = "\033[94m"
GREEN  = "\033[92m"
YELLOW = "\033[93m"
RED    = "\033[91m"
BOLD   = "\033[1m"
CYAN   = "\033[96m"
DIM    = "\033[2m"
RESET  = "\033[0m"

# ─────────────────────────────── Banner ──────────────────────────────────────

def print_banner():
    print(f"""
{BLUE}{BOLD}
  _    ___  ___  ___  ___ ___  ___ ___ ___
 | |  / _ \\/ __||   \\| __/ _ \\| _ \\ __/ __|
 | |_| (_) \\__ \\| |) | _| (_) |   / _|\\__ \\
 |____|\\___/|___/|___/|_| \\___/|_|_\\___|___/
{RESET}{CYAN}  Premium Extension Icon Toolkit  ·  Local & Free{RESET}
""")

# ─────────────────────────────── Helpers ─────────────────────────────────────

def parse_color(color_str: str):
    """Return an RGBA tuple or None (transparent)."""
    if not color_str or color_str.strip().lower() in ("transparent", "none", ""):
        return None
    s = color_str.strip().lstrip("#")
    try:
        if len(s) == 6:
            r, g, b = int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)
            return (r, g, b, 255)
        if len(s) == 8:
            r, g, b, a = int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), int(s[6:8], 16)
            return (r, g, b, a)
    except ValueError:
        pass
    print(f"{YELLOW}Warning: cannot parse color '{color_str}', using transparent.{RESET}")
    return None


def apply_rounded_mask(img: Image.Image, radius: int) -> Image.Image:
    """Return a copy of img with rounded-rectangle alpha mask applied."""
    size = img.size
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)

    # Combine existing alpha with the rounded mask
    r, g, b, a = img.split()
    new_alpha = ImageChops.multiply(a, mask)   # pixel-wise min keeps transparency
    return Image.merge("RGBA", (r, g, b, new_alpha))

# ─────────────────────────── Core processor ──────────────────────────────────

def process_image(
    input_path:       str,
    output_dir:       str,
    sizes:            list[int],
    padding_pct:      int  = 0,
    round_pct:        int  = 0,
    background_color: str  = "transparent",
    output_format:    str  = "png",
) -> dict:
    """
    Resize *input_path* to every size in *sizes*, applying optional padding,
    rounded corners and background colour.  Saves results to *output_dir* and
    returns a dict mapping size → output path.
    """
    if not os.path.exists(input_path):
        print(f"{RED}{BOLD}Error: file not found → {input_path}{RESET}")
        sys.exit(1)

    ext = output_format.lower()
    if ext not in ("png", "webp"):
        ext = "png"

    os.makedirs(output_dir, exist_ok=True)

    # ── Open & normalise source ───────────────────────────────────────────
    with Image.open(input_path) as raw:
        print(f"{BLUE}Source:{RESET} {os.path.basename(input_path)}  "
              f"({raw.width}×{raw.height}  {raw.format or 'unknown'})")
        src = raw.convert("RGBA")

    # Work at a high internal resolution for quality (min 512 px square)
    proc = max(src.width, src.height, 512)

    # ── Build base canvas ─────────────────────────────────────────────────
    canvas = Image.new("RGBA", (proc, proc), (0, 0, 0, 0))

    if padding_pct > 0:
        # Fit icon inside padded area
        factor   = (100.0 - 2.0 * padding_pct) / 100.0
        inner    = max(1, int(proc * factor))
        padded   = src.resize((inner, inner), Image.Resampling.LANCZOS)
        x = y    = (proc - inner) // 2
        canvas.paste(padded, (x, y), padded)
    else:
        canvas = src.resize((proc, proc), Image.Resampling.LANCZOS)

    # ── Rounded corners ───────────────────────────────────────────────────
    if round_pct > 0:
        radius  = int((proc / 2) * (round_pct / 100.0))
        canvas  = apply_rounded_mask(canvas, radius)

    # ── Background fill ───────────────────────────────────────────────────
    bg_color = parse_color(background_color)
    if bg_color:
        bg     = Image.new("RGBA", (proc, proc), bg_color)
        canvas = Image.alpha_composite(bg, canvas)

    # ── Resize & save ─────────────────────────────────────────────────────
    results       = {}
    manifest_dict = {}

    print(f"\n{BLUE}Output:{RESET} {os.path.abspath(output_dir)}\n")
    col_h = f"{BOLD}{'SZ':>7}  {'FILENAME':<26}{'STATUS'}{RESET}"
    print(col_h)
    print(DIM + "─" * 52 + RESET)

    for size in sorted(sizes):
        fname    = f"icon-{size}.{ext}"
        out_path = os.path.join(output_dir, fname)
        icon     = canvas.resize((size, size), Image.Resampling.LANCZOS)

        if ext == "png":
            icon.save(out_path, "PNG", optimize=True)
        else:
            icon.save(out_path, "WEBP", quality=90, method=6)

        results[size]            = out_path
        manifest_dict[str(size)] = f"icons/{fname}"
        print(f"{CYAN}{size:>4}×{size:<4}{RESET}  {fname:<26}{GREEN}✓ saved{RESET}")

    # ── Write manifest snippet ────────────────────────────────────────────
    snippet   = {"icons": manifest_dict}
    snip_path = os.path.join(output_dir, "manifest_snippet.json")
    with open(snip_path, "w", encoding="utf-8") as fh:
        json.dump(snippet, fh, indent=2)

    print(DIM + "─" * 52 + RESET)
    print(f"\n{GREEN}{BOLD}✓  Generated {len(sizes)} icon(s) + manifest snippet.{RESET}")
    print(f"{BLUE}Snippet saved:{RESET} {snip_path}\n")
    print(f"{BOLD}Paste into your manifest.json:{RESET}")
    print(f"{YELLOW}{json.dumps(snippet, indent=2)}{RESET}\n")

    return results

# ──────────────────────────────── CLI ────────────────────────────────────────

def main():
    print_banner()

    ap = argparse.ArgumentParser(
        prog="generate",
        description="LogoForge: resize a logo into every browser-extension icon size.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    ap.add_argument("input_image",            help="Path to source image (PNG / JPG / WebP …)")
    ap.add_argument("output_dir", nargs="?",  help="Destination folder  (default: icons/)", default="icons")
    ap.add_argument("--sizes",   default="16,32,48,128",
                    help="Comma-separated pixel sizes  (default: 16,32,48,128)")
    ap.add_argument("--padding", type=int, default=0,
                    help="Inner padding %%  0-40  (default: 0)")
    ap.add_argument("--round",   type=int, default=0,
                    help="Corner radius %%  0-50  (default: 0, 50=circle)")
    ap.add_argument("--background", default="transparent",
                    help="Background colour: hex '#rrggbb' or 'transparent'  (default: transparent)")
    ap.add_argument("--format",  default="png", choices=["png", "webp"],
                    help="Output format  (default: png)")

    args = ap.parse_args()

    # Validate
    try:
        sizes = [int(s.strip()) for s in args.sizes.split(",") if s.strip()]
        assert sizes, "no sizes"
    except Exception:
        ap.error(f"--sizes must be comma-separated integers, got: '{args.sizes}'")

    if not 0 <= args.padding <= 40:
        ap.error("--padding must be between 0 and 40")
    if not 0 <= args.round <= 50:
        ap.error("--round must be between 0 and 50")

    process_image(
        input_path       = args.input_image,
        output_dir       = args.output_dir,
        sizes            = sizes,
        padding_pct      = args.padding,
        round_pct        = args.round,
        background_color = args.background,
        output_format    = args.format,
    )


if __name__ == "__main__":
    main()
