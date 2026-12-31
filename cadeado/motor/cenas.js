// A ORDEM DO FILME. É o único arquivo do motor que muda quando entra uma cena nova.
// CENAS = [segundo em que entra, fábrica da cena]. FUSOES = [começo, fim]: no intervalo, parte das fotos já mostra a cena seguinte.
import { criaEscrita, criaSoquete, criaFios, criaGiro, criaFibras, criaFuro, criaEstrada } from './cenas/caneta.js';
import { criaCadeado } from './cenas/cadeado.js';
import { criaAssinatura } from './cenas/assinatura.js';
const cadeado = { CENAS: [[0, criaCadeado]], FUSOES: [] };
const caneta = {
  CENAS: [[0, criaEscrita], [2.95, criaSoquete], [6.46, criaFios], [8.44, criaSoquete], [11.62, criaGiro], [15.32, criaFibras], [20.32, criaFuro], [24.41, criaEstrada], [27.86, M => criaAssinatura(M, { t0: 27.86 })]],
  FUSOES: [[2.90, 3.0], [6.41, 6.51], [8.39, 8.49], [11.57, 11.67], [15.28, 15.36], [20.28, 20.36], [24.37, 24.45], [27.78, 27.94]],
};
const efeitos = async () => { const { criaPistao, criaFolha } = await import('./cenas/efeitos.js'); return { CENAS: [[0, criaPistao], [2.6, criaFolha]], FUSOES: [[2.55, 2.65]] }; };
// ?filme=efeitos ou ?filme=assinatura mostram só aquele pedaço
const q = new URLSearchParams(location.search).get('filme'), F = q === 'efeitos' ? await efeitos() : q === 'assinatura' ? { CENAS: [[0, M => criaAssinatura(M)]], FUSOES: [] } : q === 'caneta' ? caneta : cadeado;
export const CENAS = F.CENAS, FUSOES = F.FUSOES;
