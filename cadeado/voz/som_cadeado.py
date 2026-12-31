"""Efeitos e música do cadeado, feitos por fórmula (sem custo e sem direito autoral). uso: python3 som_cadeado.py voz.wav mix.wav"""
import sys, subprocess, numpy as np
SR = 44100; voz, sai = sys.argv[1:3]; DUR = 37.5; N = int(DUR * SR); R = np.random.default_rng(4)
trat = 'highpass=f=70,equalizer=f=130:t=q:w=1:g=2.5,equalizer=f=350:t=q:w=1.2:g=-1.5,equalizer=f=2500:t=q:w=1.2:g=1.5,equalizer=f=7000:t=q:w=1.5:g=-2,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=90,loudnorm=I=-16:TP=-2:LRA=9'
v = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', voz, '-af', trat, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)[:N]
fx, mu = np.zeros(N), np.zeros(N); mv = np.zeros(N); mv[:len(v)] = v
def poe(b, t, y, g): i = max(0, int(t * SR)); y = y[:N - i]; b[i:i + len(y)] += y * g
tt = lambda d: np.arange(int(d * SR)) / SR
def filtra(y, a, b): F = np.fft.rfft(y); f = np.fft.rfftfreq(len(y), 1 / SR); return np.fft.irfft(F * ((f > a) & (f < b)), len(y))
def metal(d, fs, q): t = tt(d); y = sum(np.sin(2 * np.pi * f * t + k) * np.exp(-t * q * (1 + k * .35)) / (1 + k * .4) for k, f in enumerate(fs)); return y + filtra(R.normal(size=len(t)), 1500, 9000) * np.exp(-t * 130) * 2
clac = lambda: metal(.5, [410, 1130, 1870, 2950, 4210], 16) + np.sin(2 * np.pi * 95 * tt(.5)) * np.exp(-tt(.5) * 26) * 2.2
tic = lambda f=2600: metal(.12, [f, f * 1.47, f * 2.1], 55)
def vento(d, a, b): t = tt(d); return filtra(R.normal(size=len(t)), a, b) * np.sin(np.pi * t / d) ** 2
def salto(): t = tt(.45); return np.sin(2 * np.pi * (300 * t + 40 * np.sin(2 * np.pi * 17 * t) / 17)) * np.exp(-t * 9)
for t in (.52, 5.74, 36.14): poe(fx, t, clac(), .10)
for t in (2.40, 24.14): poe(fx, t, clac(), .075); poe(fx, t + .04, salto(), .07)
for t in (8.70, 8.95, 9.98, 10.26, 18.68, 18.92): poe(fx, t, metal(.25, [260, 690, 1240], 28), .055)
poe(fx, 3.35, vento(1.3, 500, 5000), .09)
for k in range(5): poe(fx, 15.9 + k * .16, tic(2100), .035); poe(fx, 19.92 + k * .14, tic(2700 + 90 * k), .04); poe(fx, 32.2 + k * .13, tic(2500 + 160 * k), .04)
poe(fx, 20.62, metal(.9, [1568, 2352, 3136], 5), .025); poe(fx, 21.6, vento(.7, 300, 2500), .06); poe(fx, 23.1, tic(1500), .06)
poe(fx, 25.0, vento(6.0, 2500, 9000), .035)
for t in R.uniform(26.8, 28.3, 22): d = tt(.07); f = R.uniform(700, 1500); poe(fx, t, np.sin(2 * np.pi * (f * d + 3000 * d * d)) * np.exp(-d * 60), .05)
poe(fx, 29.7, vento(1.0, 80, 500), .10)
# música: pizzicato leve em lá menor, 100 bpm
b = 60 / 100; AC = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
for k in range(int(DUR / (b / 2))):
    a = AC[(k // 8) % 4]; n = [a[0], a[2], a[1] + 12, a[2]][k % 4]; t = tt(.5); f = 440 * 2 ** ((n - 69) / 12); poe(mu, k * b / 2, (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 9), .055)
    if k % 8 == 0: t = tt(2.3); f = 440 * 2 ** ((a[0] - 12 - 69) / 12); poe(mu, k * b / 2, np.sin(2 * np.pi * f * t) * np.exp(-t * 1.2) * np.minimum(1, t * 30), .09)
mu[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR)); env = np.convolve(np.abs(mv), np.ones(8820) / 8820, 'same'); mu *= 1 - .45 * np.clip(env / .05, 0, 1)
m = mv + fx + mu * .9
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9', '-ar', '44100', '-ac', '2', sai], input=m.astype(np.float32).tobytes(), check=True)
db = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9); print('voz %.1f  música %.1f  efeitos %.1f dB' % (db(mv), db(mu * .9), db(fx)))
