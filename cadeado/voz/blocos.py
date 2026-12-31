"""Monta uma tomada contínua sobre a imagem SEM esticar a fala: corta só nas pausas entre blocos e desloca cada bloco. Gera a voz e a legenda.
uso: python3 blocos.py tomada.mp3 blocos.json frases.txt DURAÇÃO voz.wav legenda.json
blocos.json = [["primeiras palavras do bloco", segundo no filme], ...]. As palavras de frases.txt têm de ser as mesmas do roteiro, com a mesma pontuação."""
import sys, json, subprocess, numpy as np
from legenda_comum import telas, palavras, grava
if len(sys.argv) < 7: sys.exit(__doc__)
SR = 44100; TOM, BL, FR, DUR, SAI, LEG = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), sys.argv[3], float(sys.argv[4]), sys.argv[5], sys.argv[6]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', TOM, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy(); J = json.load(open(TOM[:-3] + 'json', encoding='utf-8')); W = []; at = ''; tag = False
for c, a, b in zip(J['letras'] + [' '], J['ini'] + [0], J['fim'] + [0]):
    if c == '[': tag = True
    if tag: tag = c != ']'; continue
    if c.isspace():
        if at: W.append([at, i0, f0]); at = ''
    else:
        if not at: i0 = a
        at += c; f0 = b
env = np.sqrt(np.convolve(x*x, np.ones(660)/660, 'same')); lim = np.percentile(env, 95)*10**(-34/20); I = []; k = 0
for txt, _ in BL:
    P = txt.split()
    while [w[0] for w in W[k:k+len(P)]] != P:
        k += 1
        if k >= len(W): sys.exit(f'não achei o bloco "{txt}" na tomada')
    I.append(k); k += 1
def pausa(i):   # meio do trecho mais silencioso entre a palavra i-1 e a i
    a, b = int((W[i-1][2] - .16)*SR), int((W[i][1] + .10)*SR); return a + int(np.argmin(np.convolve(env[a:b], np.ones(900)/900, 'same')))
C = [max(0, int((W[I[0]][1] - .05)*SR))] + [pausa(i) for i in I[1:]] + [len(x)]; mix = np.zeros(int(DUR*SR)); PAL = []; fim_ant = 0
for n, (i, (txt, t0)) in enumerate(zip(I, BL)):
    y = x[C[n]:C[n+1]].copy(); r = int(.012*SR); y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r); d = t0 - W[i][1]; a = int(C[n] + d*SR); s = max(0, -a); a = max(0, a); y = y[s:s+len(mix)-a]; mix[a:a+len(y)] += y
    on = np.where(env[C[n]:C[n+1]] > lim)[0]; ini, fim = (C[n] + on[0])/SR + d, (C[n] + on[-1])/SR + d; print(f'{txt:12} fala de {ini:6.2f} a {fim:6.2f}   pausa antes {ini - fim_ant:+.2f}s   deslocou {d:+.2f}s' + ('   <-- ATROPELA: encurte o texto ou mude o segundo do bloco' if ini < fim_ant - .02 else '')); fim_ant = fim
    PAL += [[p, a_ + d, b_ + d] for p, a_, b_ in W[i:(I + [len(W)])[n+1]]]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', SAI], input=mix.astype(np.float32).tobytes(), check=True)
T = telas(FR); ps = palavras(T); dif = [(a, b[0]) for a, b in zip(ps, PAL) if a != b[0]]
if dif or len(ps) != len(PAL): sys.exit(f'frases.txt não bate com o que foi gravado: {dif[:3]} ({len(ps)} palavras contra {len(PAL)})')
grava(T, [(a, b) for _, a, b in PAL], LEG); print(' '.join(f'{p}[{a:.2f}]' for p, a, _ in PAL))
