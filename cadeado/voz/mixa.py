"""Mistura leve: a voz mantém a dinâmica (compressão 2:1 lenta), o fundo abre espaço só enquanto há fala, cada efeito entra no seu nível.
uso: python3 mixa.py voz.wav DURAÇÃO saida.wav [--efeitos pasta_sfx cues.json] [--fundo trilha.wav nível_dB]
cues.json = [["nome", início_s, nível_dB, duração_máxima_s (opcional)], ...]. Os geradores entregam cada efeito com um volume; aqui o ganho sai do nível medido."""
import sys, json, re, subprocess as sp
if len(sys.argv) < 4: sys.exit(__doc__)
A = sys.argv; voz, dur, out = A[1], float(A[2]), A[3]; nv = {}
def op(n, k): return A[A.index(n)+1:A.index(n)+1+k] if n in A else None
def nivel(f):
    if f not in nv: nv[f] = float(re.search(r'mean_volume: (-?[\d.]+)', sp.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr).group(1))
    return nv[f]
def medida(f): j = sp.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(j[j.rindex('{'):j.rindex('}')+1]); return float(j['input_i']), float(j['input_tp'])
gv = -16.5 - medida(voz)[0]; ent = ['-i', voz]; fil = [f'[0]highpass=f=70,volume={gv:.2f}dB,acompressor=threshold=-22dB:ratio=2:attack=15:release=160:makeup=1.3,aresample=44100,pan=stereo|c0=c0|c1=c0,apad,atrim=0:{dur},asplit=2[v][k]']; nomes = ['[v]']; n = 1
if op('--fundo', 2): f, g = op('--fundo', 2); ent += ['-i', f]; fil.append(f'[{n}]aresample=44100,aformat=channel_layouts=stereo,volume={float(g) - nivel(f):.1f}dB[b];[b][k]sidechaincompress=threshold=0.03:ratio=2.5:attack=25:release=280[fd]'); nomes.append('[fd]'); n += 1
else: fil.append('[k]anullsink')
if op('--efeitos', 2):
    pasta, cues = op('--efeitos', 2)
    for c in json.load(open(cues, encoding='utf-8')):
        f = f'{pasta}/{c[0]}.mp3'; d = float(sp.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout); d = min(d, c[3] if len(c) > 3 else 99); ms = int(c[1]*1000); ent += ['-i', f]
        fil.append(f'[{n}]atrim=0:{d:.3f},afade=t=in:d=0.015,afade=t=out:st={max(0, d-.18):.3f}:d=0.18,volume={c[2] - nivel(f):.1f}dB,aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[s{n}]'); nomes.append(f'[s{n}]'); n += 1
fil.append(''.join(nomes) + f'amix=inputs={len(nomes)}:normalize=0:duration=longest,apad,atrim=0:{dur},alimiter=limit=0.79:attack=2:release=60:level=false[m]')
sp.run(['ffmpeg', '-v', 'error', '-y', *ent, '-filter_complex', ';'.join(fil), '-map', '[m]', '-ar', '44100', '-c:a', 'pcm_s16le', out], check=True); i, p = medida(out); print(f'{out}: {i:.1f} LUFS, pico {p:.1f} dBTP')
