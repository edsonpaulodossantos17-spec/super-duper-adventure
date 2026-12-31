"""Legenda provisória, de graça: estima o tempo de cada palavra pelas sílabas, para montar as cenas antes de gravar a voz.
uso: python3 provisoria.py frases.txt legenda.json [sílabas por segundo, padrão 6.7]"""
import sys, re
from legenda_comum import telas, palavras, grava
if len(sys.argv) < 3: sys.exit(__doc__)
T = telas(sys.argv[1]); v = float(sys.argv[3]) if len(sys.argv) > 3 else 6.7; t = .10; W = []
for p in palavras(T):
    n = max(1, len(re.findall(r'[aeiouáéíóúâêôãõàü]+', p.lower()))); d = n/v; W.append((t, t + d)); t += d + (.38 if p[-1] in '.?!' else .20 if p[-1] in ',:;' else .015)
grava(T, W, sys.argv[2]); print(f'duração estimada: {t:.1f} s'); print(' '.join(f'{p}[{a:.2f}]' for p, (a, _) in zip(palavras(T), W)))
