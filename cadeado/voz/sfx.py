"""Gera efeitos sonoros na ElevenLabs. Efeito que já existe na pasta não é cobrado de novo. uso: python3 sfx.py sfx.json sfx/
sfx.json = [{"id": "clique", "dur": 0.6, "texto": "descrição em inglês, no voice, no music"}]"""
import sys, json, pathlib
from concurrent.futures import ThreadPoolExecutor
from voz_api import api
if len(sys.argv) < 3: sys.exit(__doc__)
L = json.load(open(sys.argv[1], encoding='utf-8')); D = pathlib.Path(sys.argv[2]); D.mkdir(parents=True, exist_ok=True)
def um(s):
    p = D/f"{s['id']}.mp3"
    if p.exists(): return s['id'], 'já existia', 0
    r, c = api('/v1/sound-generation?output_format=mp3_44100_192', {'text': s['texto'], 'duration_seconds': s['dur'], 'prompt_influence': s.get('inf', .45)}); p.write_bytes(r); return s['id'], 'gerado', c
with ThreadPoolExecutor(2) as ex: R = list(ex.map(um, L))
for r in R: print(*r)
print('créditos gastos:', sum(r[2] for r in R))
