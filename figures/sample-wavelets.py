# /// script
# dependencies = ["PyWavelets==1.9.0"]
# ///
"""Regenerate display samples with uv run figures/sample-wavelets.py."""
import json
from pathlib import Path
import pywt

# wavefun returns the mother wavelet at index 1, including for the
# decomposition side of a biorthogonal pair. Keep the uniform time grid.
curves = {}
for name in ("db7", "bior2.4"):
    psi = pywt.Wavelet(name).wavefun(level=7)[1]
    curves[name] = (psi / abs(psi).max()).round(5).tolist()
Path(__file__).with_name("wavelets.json").write_text(
    json.dumps(curves, separators=(",", ":")) + "\n"
)
