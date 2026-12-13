# /// script
# dependencies = ["pymupdf"]
# ///
"""Read only pooled, relative marker heights from Das et al., Fig. 2c (CC BY 4.0)."""
import json
from pathlib import Path

import pymupdf

here = Path(__file__).resolve().parent
with pymupdf.open(here.parent / "papers/xu-sr2026.pdf") as pdf:
    page = pdf[3]
    assert "Similar aperiodic exponent in both groups" in " ".join(page.get_text().split())
    # Panel c has both raster and vector points. Sample both at the same scale.
    panel = page.get_drawings()[121]["rect"]
    assert abs(panel.width - 59.88) < .05 and abs(panel.height - 93.49) < .05
    pix = page.get_pixmap(clip=panel, matrix=pymupdf.Matrix(12, 12))
    rgb = pix.samples
    # Pool both inks before locating connected dots. Ignore gray axes and boxes.
    pixels = {(i // 3 % pix.width, i // 3 // pix.width)
              for i in range(0, len(rgb), 3) if abs(rgb[i] - rgb[i + 2]) > 75}
    centers = []
    while pixels:
        region = [pixels.pop()]
        for x, y in region:
            for neighbor in ((x-1,y), (x+1,y), (x,y-1), (x,y+1)):
                if neighbor in pixels:
                    region.append(neighbor)
                    pixels.remove(neighbor)
        if len(region) > 60:
            assert 500 < len(region) < 900
            centers.append(sum(y for _, y in region) / len(region))

assert len(centers) == 34
span = max(centers) - min(centers)
heights = sorted(round(100 * (max(centers) - y) / span) for y in centers)
here.joinpath("garden.json").write_text(json.dumps(heights) + "\n")
