"""Generate mystery-box sprite frames (idle / shake / open) as pixel-art PNGs.

Deterministic, stdlib-only (zlib + struct PNG writer). Re-run anytime:
    python scripts/generate-mystery-box.py
Frames are 128x96 RGBA, matching the spider render canvas size, and land in
sprites/mysterybox/<state>/frame_<n>.png. The set is registered in
spriteManifest.js and driven via Sprites.renderSpider({id: "mysterybox"}).
After regenerating, re-pack sprites.zip (see README).
"""

import os
import struct
import zlib

W, H = 128, 96

OUTLINE = (42, 26, 12, 255)
WOOD_DARK = (107, 68, 35, 255)
WOOD = (138, 90, 43, 255)
WOOD_LIGHT = (168, 116, 62, 255)
GOLD = (242, 177, 52, 255)
GOLD_LIGHT = (255, 212, 106, 255)
GLOW = (255, 230, 120, 235)
GLOW_CORE = (255, 248, 205, 255)
SPARKLE = (255, 236, 150, 255)
SHADOW = (0, 0, 0, 90)
MOTION = (220, 200, 170, 200)


def new_canvas():
    return [[(0, 0, 0, 0)] * W for _ in range(H)]


def rect(cv, x, y, w, h, color):
    for yy in range(max(0, y), min(H, y + h)):
        row = cv[yy]
        for xx in range(max(0, x), min(W, x + w)):
            row[xx] = color


def write_png(path, cv):
    raw = b"".join(b"\x00" + b"".join(struct.pack("4B", *px) for px in row) for row in cv)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", W, H, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)


def draw_shadow(cv, cx, base_y, half_w):
    for i, (w, a) in enumerate([(half_w, 50), (half_w - 8, 70), (half_w - 18, 90)]):
        rect(cv, cx - w, base_y + i * 2, w * 2, 2, (0, 0, 0, a))


def draw_box(cv, dx, dy, lid_dx, lid_dy, open_amount):
    """Box body + lid. open_amount 0=closed .. 1=fully open."""
    base_y = 88 + dy
    body_x, body_y = 36 + dx, 52 + dy
    body_w, body_h = 56, 36
    lid_w, lid_h = 64, 13
    lid_x, lid_y = 32 + dx + lid_dx, 40 + dy + lid_dy

    draw_shadow(cv, 64 + dx, base_y, 36)

    # Inner glow (visible as lid lifts)
    if open_amount > 0:
        gy = body_y - int(6 * open_amount)
        rect(cv, body_x + 5, gy, body_w - 10, 8, GLOW)
        rect(cv, body_x + 14, gy - 2, body_w - 28, 4, GLOW_CORE)

    # Body: outline, fill, plank lines, bottom band
    rect(cv, body_x - 2, body_y - 2, body_w + 4, body_h + 4, OUTLINE)
    rect(cv, body_x, body_y, body_w, body_h, WOOD)
    rect(cv, body_x, body_y, body_w, 4, WOOD_LIGHT)
    for py in (body_y + 12, body_y + 24):
        rect(cv, body_x, py, body_w, 2, WOOD_DARK)
    rect(cv, body_x, body_y + body_h - 7, body_w, 7, WOOD_DARK)
    # Corner studs
    for sx in (body_x + 3, body_x + body_w - 7):
        for sy in (body_y + 4, body_y + body_h - 12):
            rect(cv, sx, sy, 4, 4, GOLD)

    # Ribbon: vertical band + lock plate (body)
    cx = 64 + dx
    rect(cv, cx - 5, body_y, 10, body_h, GOLD)
    rect(cv, cx - 5, body_y, 10, 3, GOLD_LIGHT)
    rect(cv, cx - 5, body_y + body_h - 7, 10, 3, GOLD_LIGHT)
    # Lock plate + keyhole
    rect(cv, cx - 7, body_y + 12, 14, 16, GOLD)
    rect(cv, cx - 7, body_y + 12, 14, 3, GOLD_LIGHT)
    rect(cv, cx - 2, body_y + 17, 4, 5, OUTLINE)
    rect(cv, cx - 1, body_y + 22, 2, 4, OUTLINE)

    # Lid: outline, fill, ribbon continuation
    rect(cv, lid_x - 2, lid_y - 2, lid_w + 4, lid_h + 4, OUTLINE)
    rect(cv, lid_x, lid_y, lid_w, lid_h, WOOD_LIGHT)
    rect(cv, lid_x, lid_y, lid_w, 3, (196, 144, 84, 255))
    rect(cv, cx - 5 + lid_dx, lid_y, 10, lid_h, GOLD)
    rect(cv, cx - 5 + lid_dx, lid_y, 10, 3, GOLD_LIGHT)
    # Lid studs
    rect(cv, lid_x + 4, lid_y + 5, 4, 4, GOLD)
    rect(cv, lid_x + lid_w - 8, lid_y + 5, 4, 4, GOLD)

    # Sparkles bursting out as it opens
    if open_amount > 0:
        reach = 6 + int(20 * open_amount)
        for i, (ox, oy) in enumerate([(-1, -1), (1, -1), (-1, 1), (1, 1), (0, -1), (0, 1)]):
            sx = 64 + dx + ox * reach
            sy = (body_y - 6) + oy * int(reach * 0.7)
            rect(cv, sx - 1, sy, 3, 3, SPARKLE)
            rect(cv, sx - 3, sy + 1, 7, 1, SPARKLE)
            rect(cv, sx + 1, sy - 3, 1, 7, SPARKLE)


def draw_motion_lines(cv, dx, dy, side):
    y0 = 52 + dy
    if side < 0:
        x = 16 + dx
        for i, ln in enumerate([14, 10, 16]):
            rect(cv, x, y0 + i * 9, ln, 2, MOTION)
    else:
        x = 84 + dx
        for i, ln in enumerate([15, 11, 17]):
            rect(cv, x, y0 + i * 9, ln, 2, MOTION)


def main():
    root = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "sprites", "mysterybox")
    written = []

    # idle: gentle bob, closed lid
    for i, dy in enumerate([0, -3, 0]):
        cv = new_canvas()
        draw_box(cv, 0, dy, 0, 0, 0)
        out = os.path.join(root, "idle", "frame_%d.png" % i)
        write_png(out, cv)
        written.append(out)

    # shake: escalating jitter + rattling lid + motion lines
    for i, (dx, lid_dy) in enumerate([(-4, -2), (3, -4), (-3, -1), (2, -3)]):
        cv = new_canvas()
        draw_box(cv, dx, 0, 0, lid_dy, 0.15)
        draw_motion_lines(cv, dx, 0, -1 if i % 2 == 0 else 1)
        out = os.path.join(root, "shake", "frame_%d.png" % i)
        write_png(out, cv)
        written.append(out)

    # open: lid flies up-left, glow + sparkles grow
    for i in range(4):
        p = i / 3.0
        cv = new_canvas()
        draw_box(cv, 0, 0, -int(12 * p), -int(22 * p), p)
        out = os.path.join(root, "open", "frame_%d.png" % i)
        write_png(out, cv)
        written.append(out)

    for path in written:
        print("wrote", os.path.relpath(path))


if __name__ == "__main__":
    main()
