"""Grava o roteiro INTEIRO numa tomada só: a entonação corre de uma frase para a outra. Tomada repetida não é cobrada de novo.
uso: python3 tomada.py roteiro.txt tomadas/ "estabilidade:semente[:similaridade[:direção em inglês]]" ...
ex.: python3 tomada.py roteiro.txt tomadas/ "0.5:7:1.0:calm, low relaxed voice, explaining to a friend" """
import sys, json, base64, hashlib, pathlib
from concurrent.futures import ThreadPoolExecutor
from voz_api import api, config
if len(sys.argv) < 4: sys.exit(__doc__)
CFG = config(); T = open(sys.argv[1], encoding='utf-8').read().strip(); D = pathlib.Path(sys.argv[2]); D.mkdir(parents=True, exist_ok=True)
def um(c):
    e, s, sim, tag = (c.split(':', 3) + ['', ''])[:4]; sim = float(sim or CFG.get('similaridade', 1)); X = (f'[{tag}] ' if tag else '') + T; h = hashlib.sha1((X + str(sim) + CFG['voz_id'] + CFG['modelo']).encode()).hexdigest()[:8]; n = f't_{h}_e{round(float(e)*100)}_s{s}'
    if (D/f'{n}.json').exists(): return n, 'já existia', 0
    r, custo = api(f"/v1/text-to-speech/{CFG['voz_id']}/with-timestamps?output_format=mp3_44100_192", {'text': X, 'model_id': CFG['modelo'], 'seed': int(s), 'language_code': CFG.get('idioma', 'pt'), 'voice_settings': {'stability': float(e), 'similarity_boost': sim}})
    o = json.loads(r); (D/f'{n}.mp3').write_bytes(base64.b64decode(o['audio_base64'])); a = o['alignment']; (D/f'{n}.json').write_text(json.dumps({'letras': a['characters'], 'ini': a['character_start_times_seconds'], 'fim': a['character_end_times_seconds']}, ensure_ascii=False), encoding='utf-8'); return n, 'gravada', custo
with ThreadPoolExecutor(2) as ex: R = list(ex.map(um, sys.argv[3:]))
for r in R: print(*r)
print('créditos gastos:', sum(r[2] for r in R))
