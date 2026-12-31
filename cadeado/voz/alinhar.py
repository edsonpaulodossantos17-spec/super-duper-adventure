"""Voz gravada por você, ou de qualquer outro programa: acha o segundo de cada palavra e gera a legenda. Roda no seu computador, sem custo.
uso: python3 alinhar.py voz.wav frases.txt legenda.json [idioma, padrão pt] [modelo, padrão small]      precisa de: pip install faster-whisper"""
import sys, re, difflib, unicodedata
from legenda_comum import telas, palavras, grava
if len(sys.argv) < 4: sys.exit(__doc__)
limpa = lambda p: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', p.lower()).encode('ascii', 'ignore').decode())
def casa(P, O):
    """P = palavras do roteiro; O = [(palavra ouvida, início, fim)]. O texto vem do roteiro, o tempo vem do que foi ouvido."""
    a, b = [limpa(p) for p in P], [limpa(o[0]) for o in O]; R = [None]*len(P)
    for tag, i, j, k, l in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == 'equal':
            for x in range(j - i): R[i + x] = O[k + x][1:]
        elif tag == 'replace':        # trecho ouvido diferente: divide o tempo pelo tamanho das palavras
            t0, t1 = O[k][1], O[l-1][2]; s = sum(len(p) + 1 for p in P[i:j]); q = 0
            for x in range(i, j): n = len(P[x]) + 1; R[x] = (t0 + (t1 - t0)*q/s, t0 + (t1 - t0)*(q + n)/s); q += n
    falta = [i for i, r in enumerate(R) if r is None]
    for i in falta: ant = R[i-1][1] if i else 0.; prox = next((r[0] for r in R[i+1:] if r), ant + .3); R[i] = (ant, max(ant + .05, min(prox, ant + .3)))
    return R, sum(x == y for x, y in zip(a, [limpa(o[0]) for o in O])) if len(a) == len(b) else None, falta
if __name__ == '__main__':
    try: from faster_whisper import WhisperModel
    except ImportError: sys.exit('falta o faster-whisper: pip install faster-whisper')
    T = telas(sys.argv[2]); P = palavras(T); S, _ = WhisperModel(sys.argv[5] if len(sys.argv) > 5 else 'small', compute_type='int8').transcribe(sys.argv[1], language=sys.argv[4] if len(sys.argv) > 4 else 'pt', word_timestamps=True, initial_prompt=' '.join(P))
    O = [(w.word.strip(), w.start, w.end) for s in S for w in s.words]; R, _, falta = casa(P, O); grava(T, R, sys.argv[3]); print('ouvido:', ' '.join(o[0] for o in O))
    if falta: print('CONFIRA, não ouvi:', ', '.join(P[i] for i in falta))
