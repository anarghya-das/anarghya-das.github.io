# /// script
# dependencies = ["pymupdf"]
# ///
"""Extract the four published polylines in Fig. 2a, not the underlying EEG dataset.
Run with uv run figures/extract-ear-eeg.py when refreshing this PDF.
Das et al. (2026), doi:10.1038/s41598-026-80432-1, CC BY 4.0.
"""
import json
from pathlib import Path
from statistics import median
import pymupdf

here = Path(__file__).resolve().parent
with pymupdf.open(here.parent / "papers/xu-sr2026.pdf") as pdf:
    page = pdf[3]
    assert "Single-trial recording at four ear positions" in page.get_text()
    paths = page.get_drawings()
    stimulus = paths[2]["rect"]
    second = stimulus.width / 5
    scale = paths[8]["rect"]
    assert abs(scale.width - second) < 0.01 and abs(scale.height - 6.66) < 0.01
    channels = {}
    for label, path in zip(["L4", "L5", "L7", "L8"], paths[4:8]):
        items = path["items"]
        assert len(items) > 850 and all(op == "l" and a.x < b.x for op, a, b in items)
        points = [items[0][1]] + [item[2] for item in items]
        mid = median(p.y for p in points)
        # Retain the plotted vertices, with time in ms relative to sound onset.
        # Recenter the vertical positions on each trace's median, in tenths of a µV.
        coords = [[round((p.x - stimulus.x0) / second * 1000),
                   round((mid - p.y) / scale.height * 100)] for p in points]
        assert coords[0][0] == -1000 and 6480 < coords[-1][0] <= 6500
        channels[label] = coords
    here.joinpath("ear-eeg.json").write_text(json.dumps(channels,separators=(",",":"))+"\n")
