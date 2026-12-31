"""Legenda a partir das pausas da narração: cada trecho entre vírgulas/pontos do roteiro casa com um trecho de fala; dentro dele, divide pelas sílabas.
uso: python3 pausas_para_legenda.py voz.wav frases.txt legenda.json"""
import sys, re, subprocess
from legenda_comum import telas, palavras, grava
V, F, L = sys.argv[1:4]
e = subprocess.run(['ffmpeg', '-hide_banner', '-i', V, '-af', 'silencedetect=noise=-38dB:d=0.11', '-f', 'null', '-'], capture_output=True, text=True).stderr
a = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]; b = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', e)]
if b[0] < .05: b = b[1:]
else: a = [0.] + a
S = list(zip(a, b)); T = telas(F); P = palavras(T); G = [[]]
for p in P:
    G[-1].append(p)
    if p[-1] in '.,?:!': G.append([])
G = [g for g in G if g]
# vírgula sem pausa audível: junta o par de trechos até as contas baterem
if len(S) != len(G): sys.exit(f'{len(S)} trechos de fala para {len(G)} do texto\n{S}\n{[" ".join(g) for g in G]}')
W = []
for (i, f), g in zip(S, G):
    n = [max(1, len(re.findall(r'[aeiouáéíóúâêôãõàü]+', p.lower()))) + .35 for p in g]; t = i
    for p, k in zip(g, n): d = (f - i) * k / sum(n); W.append((t, t + d)); t += d
grava(T, W, L); print(' '.join(f'{p}[{x:.2f}]' for p, (x, _) in zip(P, W)))
