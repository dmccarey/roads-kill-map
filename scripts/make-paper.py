"""Write a yellow ocean tile and an alpha wrinkle overlay for country fills."""

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "raw" / "crumpled-paper.png"
OUT = ROOT / "public" / "paper.png"
OUT_WRINKLE = ROOT / "public" / "paper-wrinkle.png"
YELLOW = (253, 204, 4)


def decode_png(path: Path):
    data = path.read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    pos = 8
    width = height = color = None
    idat = b""
    while pos < len(data):
        length = struct.unpack(">I", data[pos : pos + 4])[0]
        ctype = data[pos + 4 : pos + 8]
        chunk = data[pos + 8 : pos + 8 + length]
        pos += 12 + length
        if ctype == b"IHDR":
            width, height, _bit, color, _comp, _filt, _inter = struct.unpack(">IIBBBBB", chunk)
        elif ctype == b"IDAT":
            idat += chunk
        elif ctype == b"IEND":
            break
    raw = zlib.decompress(idat)
    bpp = 4 if color == 6 else 3
    stride = width * bpp
    rows = []
    prev = bytearray(stride)
    i = 0

    def paeth(a, b, c):
        p = a + b - c
        pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
        if pa <= pb and pa <= pc:
            return a
        if pb <= pc:
            return b
        return c

    for _ in range(height):
        filt = raw[i]
        i += 1
        row = bytearray(raw[i : i + stride])
        i += stride
        if filt == 1:
            for x in range(stride):
                left = row[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + left) & 255
        elif filt == 2:
            for x in range(stride):
                row[x] = (row[x] + prev[x]) & 255
        elif filt == 3:
            for x in range(stride):
                left = row[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + ((left + prev[x]) // 2)) & 255
        elif filt == 4:
            for x in range(stride):
                a = row[x - bpp] if x >= bpp else 0
                b = prev[x]
                c = prev[x - bpp] if x >= bpp else 0
                row[x] = (row[x] + paeth(a, b, c)) & 255
        prev = row
        rows.append(row)
    pixels = []
    for row in rows:
        line = []
        for x in range(width):
            o = x * bpp
            line.append((row[o], row[o + 1], row[o + 2]))
        pixels.append(line)
    return width, height, pixels


def write_png(path: Path, pixels):
    height = len(pixels)
    width = len(pixels[0])

    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    for y in range(height):
        raw.append(0)
        for pixel in pixels[y]:
            if len(pixel) == 4:
                raw.extend(pixel)
            else:
                raw.extend((pixel[0], pixel[1], pixel[2], 255))
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
        + chunk(b"IEND", b"")
    )
    path.write_bytes(png)


def clamp(value: float) -> int:
    return max(0, min(255, int(value)))


def luma(rgb):
    return (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255


def tint(rgb):
    t = 0.91 + 0.11 * luma(rgb)
    return (
        clamp(YELLOW[0] * t),
        clamp(YELLOW[1] * t),
        clamp(YELLOW[2] * t),
    )


def wrinkle(rgb):
    # Keep choropleth color; only the folds draw, as a light brown shade.
    shadow = max(0.0, 0.78 - luma(rgb))
    alpha = clamp(255 * min(1.0, shadow * 2.2) * 0.07)
    return (52, 40, 8, alpha)


def edge_alpha(i: int, n: int, margin: int) -> float:
    dist = min(i, n - 1 - i)
    if dist >= margin:
        return 1.0
    t = dist / margin
    return t * t * (3 - 2 * t)


def wrap_tile(src):
    height = len(src)
    width = len(src[0])
    margin = 96
    out = [[src[y][x] for x in range(width)] for y in range(height)]
    channels = len(src[0][0])
    for y in range(height):
        ay = edge_alpha(y, height, margin)
        for x in range(width):
            ax = edge_alpha(x, width, margin)
            a = ax * ay
            wrap = src[(y + height // 2) % height][(x + width // 2) % width]
            px = src[y][x]
            out[y][x] = tuple(
                clamp(px[i] * a + wrap[i] * (1 - a)) for i in range(channels)
            )
    return out


def main() -> None:
    width, height, src = decode_png(SRC)
    yellow = wrap_tile([[tint(src[y][x]) for x in range(width)] for y in range(height)])
    folds = wrap_tile([[wrinkle(src[y][x]) for x in range(width)] for y in range(height)])
    write_png(OUT, yellow)
    write_png(OUT_WRINKLE, folds)
    print(f"wrote {OUT} {width}x{height} {OUT.stat().st_size:,} bytes")
    print(f"wrote {OUT_WRINKLE} {width}x{height} {OUT_WRINKLE.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
