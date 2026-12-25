# Aprieta las hojas «z» sin que se note (las guarda sin pérdida con pocos niveles). Lo llama hornear.js. Uso: apretar.py <canal de la profundidad o -1> <archivo…>
import sys, numpy as np
from PIL import Image
c = int(sys.argv[1])
for f in sys.argv[2:]:
    a = np.array(Image.open(f).convert('RGB')).astype(float); w = np.round(a / 85) * 85
    if c >= 0: w[..., c] = np.round(a[..., c] / 4) * 4
    Image.fromarray(w.clip(0, 255).astype('uint8')).save(f, 'webp', lossless=True, method=5)
