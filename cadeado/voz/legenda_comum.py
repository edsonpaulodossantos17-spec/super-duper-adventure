"""Peças que os scripts de legenda dividem. frases.txt: uma tela por linha, / quebra a linha, * marca a palavra-chave (a da caixa)."""
import json
def telas(frases): return [[[(p.lstrip('*'), p[0] == '*') for p in l.split()] for l in ln.split('/')] for ln in open(frases, encoding='utf-8').read().strip().split('\n') if ln.strip()]
def palavras(T): return [p for t in T for l in t for p, _ in l]
def grava(T, tempos, saida):
    """tempos = [(início, fim)] de cada palavra, na ordem"""
    assert len(tempos) == len(palavras(T)), (len(tempos), len(palavras(T))); k = 0; L = []
    for t in T:
        ls = []
        for l in t:
            r = []
            for p, c in l: r.append({'p': p, 't': round(tempos[k][0], 3), **({'c': 1} if c else {})}); fim = tempos[k][1]; k += 1
            ls.append(r)
        L.append({'fim': fim + .45, 'linhas': ls})
    for a, b in zip(L, L[1:]): a['fim'] = round(min(a['fim'], b['linhas'][0][0]['t'] - .10), 3)
    L[-1]['fim'] = 99; json.dump(L, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(f'{saida}: {len(L)} telas, {k} palavras')
