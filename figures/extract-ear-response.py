# /// script
# dependencies = ["pymupdf"]
# ///
"""Extract the average response to a sound in Fig. 2d (right), not participant data.
The curve is the change in 3-8 Hz inter-trial phase coherence, mean and SEM, n = 34.
Run with uv run figures/extract-ear-response.py when refreshing this PDF.
Das et al. (2026), doi:10.1038/s41598-026-80432-1, CC BY 4.0.
"""
import json
from pathlib import Path
import pymupdf

here = Path(__file__).resolve().parent


def outline(path):
    """Return the vertices of a drawn path."""
    points = []
    for op, *rest in path["items"]:
        assert op == "l", op
        points += rest
    return points


def span(polygons, x):
    """Return the lowest and highest edge of the filled shapes at x."""
    # The line and the band can end a rounding error apart.
    ends = [p.x for points in polygons for p in points]
    x = min(max(x, min(ends) + 0.01), max(ends) - 0.01)
    hits = []
    for points in polygons:
        for a, b in zip(points, points[1:]):
            if a.x != b.x and min(a.x, b.x) <= x <= max(a.x, b.x):
                hits.append(a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x))
    return min(hits), max(hits)


with pymupdf.open(here.parent / "papers/xu-sr2026.pdf") as pdf:
    page = pdf[3]
    assert "phase coherence rises after the sound" in " ".join(page.get_text().split())
    paths = page.get_drawings()
    curves = [p for p in paths if p["type"] == "s" and p["rect"].x0 > 440 and len(p["items"]) > 100
              and p["rect"].y0 > 250]
    assert len(curves) == 1
    line = outline(curves[0])
    line = [line[0]] + line[1::2]
    band = [outline(p) for p in paths if p["type"] == "f" and p["rect"].x0 > 440 and p["rect"].y0 > 260
            and len(p["items"]) > 50]
    # Tick marks sit just outside the axes, at -500 to 1000 ms and -0.06 to 0.04.
    ticks = [p["rect"] for p in paths if p["rect"].x0 > 440 and p["rect"].y0 > 250]
    xs = sorted({round(r.x0, 2) for r in ticks if 1 < r.height < 2 and r.width < 0.1})
    ys = sorted({round(r.y0, 2) for r in ticks if 1 < r.width < 2 and r.height < 0.1})
    assert len(xs) == 4 and len(ys) == 6, (xs, ys)
    ms = lambda x: -500 + 1500 * (x - xs[0]) / (xs[-1] - xs[0])
    value = lambda y: 0.04 - 0.1 * (y - ys[0]) / (ys[-1] - ys[0])
    points = []
    for p in line:
        top, bottom = span(band, p.x)
        points.append([round(ms(p.x)), *(round(value(y), 4) for y in (p.y, bottom, top))])

assert all(low <= mean <= high for _, mean, low, high in points)
(here / "ear-response.json").write_text(json.dumps(points, separators=(",", ":")) + "\n")
print(len(points), points[0], max(points, key=lambda p: p[1]), points[-1])
