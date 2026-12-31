"""Conversa com a ElevenLabs. A chave vem só da variável ELEVENLABS_API_KEY: nunca escreva a chave em arquivo do projeto.
A voz vem de voz.json (copie de voz.exemplo.json), procurado na pasta atual e depois ao lado deste arquivo."""
import os, sys, json, time, pathlib, urllib.request, urllib.error
def config():
    for p in (pathlib.Path('voz.json'), pathlib.Path(__file__).with_name('voz.json')):
        if p.exists():
            c = json.loads(p.read_text(encoding='utf-8'))
            if not c.get('voz_id'): sys.exit(f'{p}: preencha "voz_id"')
            return c
    sys.exit('falta voz.json: copie voz.exemplo.json e preencha "voz_id" com uma voz sua ou que você pode usar')
def api(caminho, corpo, tentativas=3):
    k = os.environ.get('ELEVENLABS_API_KEY') or sys.exit('falta a variável ELEVENLABS_API_KEY')
    for n in range(tentativas):
        try:
            r = urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io' + caminho, json.dumps(corpo).encode(), {'xi-api-key': k, 'content-type': 'application/json'}), timeout=180); return r.read(), int(float(r.headers.get('character-cost') or 0))
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or n == tentativas - 1: sys.exit(f'a ElevenLabs respondeu {e.code}: {e.read()[:300].decode(errors="replace")}')
            time.sleep(3*(n + 1))
