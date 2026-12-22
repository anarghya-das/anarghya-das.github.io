# /// script
# dependencies = ["pymupdf"]
# ///
"""Digitize the red x-axis gyroscope lines in Fig. 10, not the raw recordings.
Das et al., JMIR (2025), doi:10.2196/67186, CC BY 4.0.
Run with uv run figures/extract-gestures.py when refreshing the paper.
"""
import json
from pathlib import Path
import pymupdf

here = Path(__file__).resolve().parent
with pymupdf.open(here.parent / "papers/jmir.pdf") as pdf:
    page = pdf[14]
    assert "Figure 10. Visualization of raw accelerometer" in page.get_text()
    plot = pymupdf.Pixmap(pdf, page.get_images()[0][0])
    assert (plot.width, plot.height) == (1095, 401)

# Bottom panels have different scales. Calibrate from the 0 and -0.5 ticks.
panels = {
    "smoking": (56, 197, 275, 308),
    "drinking": (393, 534, 291, 322),
    "eating": (225, 365, 266, 306),
    "yawning": (562, 703, 272, 309),
}
traces = {}
for name, (left, right, zero, negative_half) in panels.items():
    assert all(plot.pixel(left - 3, y)[0] < 125 for y in (zero, negative_half))
    points = []
    for x in range(left + 1, right):
        # Weight antialiased pixels by redness. Exclude the magenta dashed line.
        column = []
        for y in range(235, 328):
            r, g, b = plot.pixel(x, y)
            red = r - max(g, b)
            if red > 40 and abs(g - b) < 50:
                column.append((y, red))
        if column:
            center = sum(y * w for y, w in column) / sum(w for _, w in column)
            value = (zero - center) * 0.5 / (negative_half - zero)
            points.append([x - left, round(value, 3)])
    assert len(points) >= right - left - 4
    traces[name] = {"width": right - left, "points": points}

(here / "gestures.json").write_text(json.dumps(traces, separators=(",", ":")) + "\n")
