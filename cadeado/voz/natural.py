"""Mede o quanto uma fala se mexe: ritmo, variação de tom, pausas e semelhança com a voz real. A coluna "parecida" vai de 0 a 1.
uso: python3 natural.py "sua_voz_real.wav:inicio:duração" tomadas/*.mp3      precisa de: pip install librosa resemblyzer"""
import sys, subprocess, numpy as np, librosa, warnings; warnings.filterwarnings('ignore')
from resemblyzer import VoiceEncoder, preprocess_wav
from concurrent.futures import ProcessPoolExecutor
def le(p, a=None, d=None): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *(['-ss', a, '-t', d] if a else []), '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).copy()
def med(x):
    e = librosa.feature.rms(y=x, frame_length=640, hop_length=160)[0]; db = 20*np.log10(e + 1e-6); on = db > np.percentile(db, 95) - 32; P = []; k = 0
    for o in on:
        if o: P.append(k) if k >= 12 else None; k = 0
        else: k += 1
    P = np.array(P)/100; f, v, _ = librosa.pyin(x, fmin=65, fmax=320, sr=16000, frame_length=1024, hop_length=320); f = f[~np.isnan(f)]; st = 12*np.log2(f/np.median(f)); on_ = librosa.onset.onset_detect(y=x, sr=16000, units='time')
    return dict(dur=len(x)/16000, tom_Hz=np.median(f), tom_var=np.std(st), tom_faixa=np.percentile(st, 95) - np.percentile(st, 5), silabas_s=len(on_)/(on.sum()/100), forca_var=np.std(db[on]), pausas=len(P), pausa_med=np.median(P) if len(P) else 0, mudo=100*(1 - on.mean()))
if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    r = sys.argv[1].rsplit(':', 2); X = [le(*r)] + [le(p) for p in sys.argv[2:]]; N = ['VOZ REAL'] + [p.split('/')[-1][-22:] for p in sys.argv[2:]]
    with ProcessPoolExecutor(6) as ex: M = list(ex.map(med, X))
    enc = VoiceEncoder('cpu', verbose=False); E = [enc.embed_utterance(preprocess_wav(x, 16000)) for x in X]
    print(f"{'':24}" + ''.join(f'{k:>11}' for k in M[0]) + '  parecida')
    for n, m, e in zip(N, M, E): print(f'{n:24}' + ''.join(f'{v:11.2f}' for v in m.values()) + f'{float(e @ E[0]):10.2f}')
