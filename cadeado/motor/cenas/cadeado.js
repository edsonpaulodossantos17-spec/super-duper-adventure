// O CADEADO (37,3 s). Um só modelo que funciona de verdade: chave empurra pino, pino libera miolo, miolo puxa lingueta, mola joga a argola.
// Dourado = o que segura (corpo, miolo). Azul = pininhos. Laranja = lingueta (herói). Fundo verde-petróleo.
import { THREE, novaCena } from '../nucleo.js';
import { mat, malha, sorteio } from '../materiais.js';
import { trilha, orbita, rampa, lim } from '../trilha.js';
import { poeira } from './pecas.js';
const PY = [.55, 1.05, 1.55, 2.05, 2.55], CERTA = [.02, .26, .10, .32, .16], ERRADA = [.30, .04, .30, .02, .34];   // fundo de cada corte da chave
const RM = .78, REP = -.22, LD = .72, LY = 3.95, XL = 1.9, FUNDO = -1.15;
// perfil da chave: u = distância a partir da ponta
const perfil = C => u => { const D = 2.95; let x = .46; if (u < .3) return -.30 + u / .3 * .70; PY.forEach((y, i) => { const c = D - y, d = Math.abs(u - c); x = Math.min(x, C[i] + Math.max(0, d - .09) * 1.55); }); return Math.min(x, .46); };
function geoChave(C) {
  const f = perfil(C), s = new THREE.Shape(); s.moveTo(-.42, -.02);
  for (let u = 0; u <= 3.1; u += .02) s.lineTo(f(u), -u);
  s.lineTo(.46, -3.3); s.lineTo(.62, -3.3); s.lineTo(.62, -3.5); s.absarc(0, -4.55, 1.22, 1.03, Math.PI - 1.03, true); s.lineTo(-.62, -3.3); s.lineTo(-.42, -3.3); s.closePath();
  const h = new THREE.Path(); h.absarc(0, -5.05, .36, 0, Math.PI * 2); s.holes.push(h);
  return new THREE.ExtrudeGeometry(s, { depth: .13, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2, curveSegments: 28 }).translate(0, 0, -.065);
}
const contorno = () => { const s = new THREE.Shape(), a = 3, b = 5, r = .55; s.moveTo(-a + r, 0); s.lineTo(a - r, 0); s.absarc(a - r, r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, r); s.absarc(-a + r, r, r, Math.PI, Math.PI * 1.5); return s; };
const caixa = (x0, x1, y0, y1) => { const p = new THREE.Path(); p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); p.closePath(); return p; };
function mola(n, r, fio) { class H extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = t * n * Math.PI * 2; return o.set(t, r * Math.cos(a), r * Math.sin(a)); } } return new THREE.TubeGeometry(new H(), n * 14, fio, 6); }
export function criaCadeado(M) {
  const env = M.ambiente([[-48, 16, 16, 50, [15, 14.2, 13.2], 6], [62, 8, 20, 50, [2.2, 2.9, 3.6], 12], [4, 62, 50, 12, [5, 4.8, 4.6], 8], [150, 10, 30, 40, [2, 1.5, .9], 14], [12, -40, 40, 12, [1.2, 1, .8], 10], [6, 4, 34, 26, [.62, .60, .56], 22], [14, 26, 5, 16, [3.2, 3.1, 2.9], 5]], (az, el) => el < 0 ? [.16, .15, .12] : [.08, .10, .11]);
  const C = novaCena(env, 1024), U = { uX: { value: 9 }, uFe: { value: 0 }, uAg: { value: 0 } };
  // fundo
  const fundo = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), mat({ color: '#000', side: THREE.BackSide }, { env: 0, fim: '{ vec3 d=normalize(vO); float g=smoothstep(-.35,.45,d.y+.25*d.x); float c=exp(-dot(d.xy-vec2(-.05,.02),d.xy-vec2(-.05,.02))*9.); gl_FragColor=vec4(mix(vec3(.004,.012,.014),vec3(.012,.050,.052),g)+vec3(.02,.085,.080)*c,1.); }' })); fundo.castShadow = fundo.receiveShadow = false; C.add(fundo);
  const risco = `{ float s=(vn(vec3(vO.x*.9,vO.y*46.,1.))-.5)+.6*(vn(vec3(vO.x*2.,vO.y*120.,4.))-.5); normal=normalize(normal+normalize(vNM*vec3(0.,1.,0.))*s*.035); }`;
  const latao = o => mat({ color: '#d99a42', metalness: 1, roughness: .30, ...o.p }, { uniforms: U, normal: risco, cor: o.cor ?? '', corte: o.corte ?? '', fim: o.fim ?? '', rug: o.rug ?? '' });
  const aco = mat({ color: '#c9ccd0', metalness: 1, roughness: .2 }, { rug: 'roughnessFactor*=.8+.5*vn(vO*9.);' });
  const cad = new THREE.Group(); C.add(cad);
  // metade de trás, com os canais abertos
  const S = contorno(); S.holes.push(caixa(-RM - .02, RM + .02, .02, 3.05), ...PY.map(y => caixa(RM + .02, 2.55, y - .175, y + .175)), caixa(-1.25, XL - .43, LY - .3, LY + .3), caixa(-XL - .45, -XL + .45, .55, 4.98), caixa(XL - .45, XL + .45, 3.45, 4.98), caixa(-XL - .13, -XL + .13, .015, .55), caixa(-.30, .30, 3.05, LY - .3));
  const ferr = `{ float n=fbm(vO*2.6+3.); float k=uFe*smoothstep(3.6,.2,length(vO.xy-vec2(-1.9,.7))*.9+n*1.4-.6); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.24,.060,.012),vec3(.42,.15,.03),fbm(vO*5.)),clamp(k*.9,0.,.55)); }`;
  cad.add(malha(new THREE.ExtrudeGeometry(S, { depth: 1.1, bevelEnabled: false, curveSegments: 16 }).translate(0, 0, -1.1), latao({ cor: ferr, rug: 'roughnessFactor=mix(roughnessFactor,.85,uFe*.6);' })));
  cad.add(malha(new THREE.ExtrudeGeometry(contorno(), { depth: .12, bevelEnabled: true, bevelSize: .0, bevelThickness: .08, bevelSegments: 2, curveSegments: 16 }).translate(0, 0, FUNDO - .1), latao({ p: { color: '#6e4a1c', roughness: .5 }, cor: ferr })));
  // tampa da frente: a linha uX desce, acima dela some, com anel de luz
  const tampa = malha(new THREE.ExtrudeGeometry(contorno(), { depth: 1.0, bevelEnabled: true, bevelSize: .10, bevelThickness: .14, bevelOffset: -.10, bevelSegments: 5, curveSegments: 20 }).translate(0, 0, .02), latao({ p: { side: THREE.DoubleSide }, corte: 'if(vO.y>uX) discard;', fim: 'gl_FragColor.rgb+=vec3(1.5,.75,.22)*exp(-pow((vO.y-uX)*9.,2.))*step(uX,5.3);' })); cad.add(tampa);
  // vidro que fica no lugar da tampa
  const vidro = malha(new THREE.ExtrudeGeometry(contorno(), { depth: 1.0, bevelEnabled: true, bevelSize: .10, bevelThickness: .14, bevelOffset: -.10, bevelSegments: 4, curveSegments: 20 }).translate(0, 0, .02), mat({ color: '#050505', roughness: .05, transparent: true, depthWrite: false }, { uniforms: U, env: .5, corte: 'if(vO.y<uX) discard;', fim: '{ float f=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2); gl_FragColor.rgb=vec3(.55,.80,.80)*f*.8; gl_FragColor.a=f*.45; }' }), { sombra: false, recebe: false }); vidro.renderOrder = 5; cad.add(vidro);
  // argola
  class Arg extends THREE.Curve { getPoint(t, o = new THREE.Vector3()) { const a = 5.6, b = Math.PI * XL, c = 2.75, s = t * (a + b + c); if (s < a) return o.set(-XL, .95 + s, 0); if (s < a + b) { const k = Math.PI - (s - a) / XL; return o.set(XL * Math.cos(k), 6.55 + XL * Math.sin(k), 0); } return o.set(XL, 6.55 - (s - a - b), 0); } }
  const gA = new THREE.TubeGeometry(new Arg(), 330, .40, 22), pa = gA.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); if (x > 0 && y > LY - .27 && y < LY + .27) pa.setX(i, Math.max(x, XL - .12)); } gA.computeVertexNormals();
  const argola = new THREE.Group(), eixoA = new THREE.Group(); eixoA.position.x = -XL; argola.add(eixoA); const mA = mat({ color: '#d4d7da', metalness: 1, roughness: .16 }, { uniforms: U, cor: `{ float k=uFe*smoothstep(4.3,2.6,vO.y+fbm(vO*4.)*1.6); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.09,.02),k*.9); }`, rug: 'roughnessFactor*=.8+.5*vn(vO*vec3(8.,30.,8.));' });
  const tubo = malha(gA, mA, { p: [XL, 0, 0] }); eixoA.add(tubo); for (const [x, y] of [[0, .95], [2 * XL, 3.8]]) eixoA.add(malha(new THREE.SphereGeometry(.40, 22, 12), mA, { p: [x, y, 0], s: [1, .35, 1] })); cad.add(argola);
  // lingueta + mola
  const sl = new THREE.Shape(); sl.moveTo(0, -.24); sl.lineTo(1.62, -.24); sl.lineTo(1.86, -.02); sl.lineTo(1.86, .06); sl.lineTo(1.62, .24); sl.lineTo(0, .24); sl.closePath();
  const ling = malha(new THREE.ExtrudeGeometry(sl, { depth: .5, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }).translate(0, 0, -.25), mat({ color: '#ff4a12', metalness: .35, roughness: .3, clearcoat: 1, clearcoatRoughness: .12 }, { env: .8 })); cad.add(ling);
  const mL = malha(mola(6, .17, .035), aco); mL.position.set(-1.22, LY, 0); cad.add(mL);
  // miolo: cilindro com janela sempre aberta para a lente; gira
  const miolo = new THREE.Group(); cad.add(miolo);
  const casca = malha(new THREE.CylinderGeometry(RM, RM, 3.0, 56, 1, true).translate(0, 1.52, 0), latao({ p: { color: '#e0b25a', side: THREE.DoubleSide, roughness: .26 }, corte: 'if(vW.z>.0) discard;' })); miolo.add(casca);
  miolo.add(malha(new THREE.CylinderGeometry(RM, RM, .16, 56).translate(0, 3.0, 0), latao({ p: { color: '#e0b25a' } })));
  const came = malha(new THREE.CylinderGeometry(.13, .13, .75, 20).translate(.0, 3.42, .30), aco); miolo.add(came);
  // pinos
  const azul = mat({ color: '#1268ff', metalness: .45, roughness: .24, clearcoat: 1, clearcoatRoughness: .1 }, { env: .9 }), pch = [], pco = [], mol = [];
  const gm = mola(6, .11, .024);
  PY.forEach((y, i) => { const L = RM - CERTA[i], g = new THREE.CylinderGeometry(.145, .145, L - .13, 22).rotateZ(-Math.PI / 2).translate(.13 + (L - .13) / 2, 0, 0), h = new THREE.ConeGeometry(.145, .13, 22).rotateZ(Math.PI / 2).translate(.065, 0, 0), G = new THREE.Group(); G.add(malha(g, azul), malha(h, azul)); G.position.y = y; miolo.add(G); pch.push({ G, L });
    const d = malha(new THREE.CylinderGeometry(.145, .145, LD, 22).rotateZ(-Math.PI / 2).translate(LD / 2, 0, 0), aco); d.position.y = y; cad.add(d); pco.push(d); const m = malha(gm, aco); m.position.y = y; cad.add(m); mol.push(m); });
  // chaves
  const mK = c => mat({ color: c, metalness: 1, roughness: .24 }, { rug: 'roughnessFactor*=.75+.6*fbm(vO*2.2);' }), kC = new THREE.Group(), kE = new THREE.Group(); kC.add(malha(geoChave(CERTA), mK('#e6c873'))); kE.add(malha(geoChave(ERRADA), mK('#8d8f94'))); cad.add(kC, kE);
  // linha de corte acesa
  const linha = new THREE.Mesh(new THREE.BoxGeometry(.035, 2.9, .035), new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, 4, 2.2), transparent: true })); linha.position.set(RM, 1.55, .22); cad.add(linha);
  // água
  const mAg = mat({ color: '#0a3a52', roughness: .06, transparent: true, depthWrite: false }, { env: 1, fim: '{ float f=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.); gl_FragColor.rgb+=vec3(.05,.24,.34); gl_FragColor.a=.55+.4*f; }' }), poco = malha(new THREE.CylinderGeometry(.44, .44, 1, 28).translate(0, .5, 0), mAg, { p: [-XL, .56, 0], sombra: false }); poco.renderOrder = 3; cad.add(poco);
  const NG = 150, got = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), mat({ color: '#1a5f80', roughness: .04 }, { env: 1.5, fim: 'gl_FragColor.rgb+=vec3(.05,.17,.23);' }), NG); got.frustumCulled = false; cad.add(got); const R = sorteio(5), GD = [...Array(NG)].map(() => [R(), R(), R(), R()]), o = new THREE.Object3D();
  // faíscas
  const NF = 40, fa = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.2, .6) }), NF); fa.frustumCulled = false; cad.add(fa); const FD = [...Array(NF)].map(() => [R() * 6.28, 1 + R() * 4, R(), (R() - .3) * 3]);
  const po = poeira(C, 70, [16, 20, 10], [0, 4, 0], .028, [.20, .26, .22]);

  // ---------- movimento ----------
  const alt = trilha([[0, 1.05], [.10, 1.18], [.56, 0, 'arranque'], [.62, .09], [.72, 0], [2.42, 0], [2.62, 1.1, 'freio'], [3.4, 1.1], [5.35, 1.1], [5.78, 0, 'arranque'], [8.55, 0], [8.72, .10], [8.88, 0], [8.98, .11], [9.2, 0], [24.16, 0], [24.38, 1.22, 'freio'], [24.6, 1.1], [35.7, 1.1], [35.98, 1.25], [36.18, 0, 'arranque'], [36.26, .06], [36.36, 0]]);
  const vira = trilha([[0, 26], [.40, 0, 'freio'], [2.56, 0], [3.0, 28, 'freio'], [4.6, 28], [5.2, 0], [24.36, 0], [24.75, 62, 'freio'], [35.2, 62], [35.75, 0]]);
  const lx = uX => uX;   // só leitura
  const linh = t => { // lingueta: 0 = dentro do dente, 1 = recolhida
    const a = alt(t); let k = 0; if (a > .02) k = a > .45 ? 0 : Math.sin(Math.min(1, a / .45) * Math.PI) * .7; const g = Math.max(rampa(2.30, 2.44, t) * (1 - rampa(2.62, 2.8, t)), rampa(22.95, 23.35, t) * (1 - rampa(34.5, 34.8, t))); return Math.max(k, g); };
  const giro = trilha([[0, 0], [9.9, 0], [10.02, 9, 'freio'], [10.16, 0], [10.3, 10, 'freio'], [10.46, 0], [18.6, 0], [18.72, 9, 'freio'], [18.84, 0], [18.96, 8, 'freio'], [19.1, 0], [21.5, 0], [22.2, 48], [22.7, 48], [23.3, 90], [30.6, 90], [31.0, 0]]);
  const yE = trilha([[14.9, -4.5], [15.5, -2.2], [16.6, 2.97, 'pico'], [19.05, 2.97], [19.5, -5, 'arranque']]), yC = trilha([[19.2, -4.5], [19.5, -2.0], [20.55, 2.97, 'pico'], [30.95, 2.97], [31.5, -1.6]]);
  const xr = trilha([[0, 9], [3.35, 5.4], [4.5, -.6, 'pico'], [35.3, -.6], [36.05, 5.4]]), fer = trilha([[29.1, 0], [30.6, 1], [31.0, 1], [31.6, 0]]), aguaN = trilha([[25.1, .0], [26.6, 1.5], [26.9, 1.5], [28.2, .05], [28.4, .05], [29.4, 1.9], [30.8, 1.9], [31.2, 0]]);
  const cam = orbita([
    { t: 0, az: -24, el: 9, d: 21, x: 0, y: 5.0, z: 0, fov: 32, ab: .10, roll: -3 }, { t: .56, az: -14, el: 5, d: 18, y: 4.6, roll: 0, k: 'freio' }, { t: 2.2, az: 6, d: 17, y: 4.5, k: 'deriva' }, { t: 2.7, az: 14, el: 10, d: 18.5, y: 4.9 },
    { t: 3.6, az: 0, el: 3, d: 18.5, y: 4.2 }, { t: 4.55, az: -10, el: 6, d: 12, x: .5, y: 4.0 }, { t: 5.75, az: -16, el: 9, d: 7.2, x: .9, y: 4.0, ab: .07 }, { t: 6.7, az: 6, el: 5, d: 6.4, x: .9 },
    { t: 7.2, az: 10, el: 6, d: 14, x: .2, y: 4.6, ab: .1 }, { t: 8.5, az: 2, el: 2, d: 15.5, x: 0, y: 4.8, k: 'deriva' }, { t: 9.3, az: -6, d: 13, y: 4.4 },
    { t: 9.85, az: -20, el: 14, d: 9.5, x: .3, y: 1.8 }, { t: 10.8, az: -12, el: 8, d: 8.6, x: .5, y: 1.7, k: 'deriva' }, { t: 11.6, az: 18, el: 6, d: 7.6, x: 1.1, y: 1.6, ab: .07 }, { t: 13.2, az: 4, el: -4, d: 7.0, x: 1.0, y: 1.6, k: 'deriva' },
    { t: 14.1, az: -14, el: 4, d: 5.0, x: .7, y: 2.0, ab: .045 }, { t: 15.3, az: -4, el: 2, d: 5.2, x: .6, y: 1.3 }, { t: 16.1, az: 2, el: -6, d: 11, x: .3, y: 1.0, ab: .08 }, { t: 17.2, az: 8, el: 4, d: 6.6, x: .75, y: 1.55, ab: .05 }, { t: 18.5, az: -8, el: 8, d: 6.2, x: .7, k: 'deriva' }, { t: 19.2, az: -4, el: 2, d: 9.5, y: 1.2 },
    { t: 20.5, az: 6, el: 3, d: 6.8, x: .7, y: 1.55 }, { t: 21.3, az: 10, el: 6, d: 6.4, k: 'deriva' }, { t: 22.2, az: -16, el: 20, d: 9, x: .3, y: 2.2 }, { t: 23.2, az: -10, el: 8, d: 7.6, x: .7, y: 3.9, ab: .06 }, { t: 23.9, az: -4, el: 6, d: 8, y: 4.1 },
    { t: 24.5, az: 4, el: 4, d: 18, x: 0, y: 4.8, ab: .1, k: 'freio' }, { t: 25.2, az: 8, d: 17, y: 4.2 }, { t: 26.1, az: -10, el: -16, d: 8.5, x: -1.5, y: 1.0, ab: .06 }, { t: 27.8, az: -20, el: -6, d: 7.6, x: -1.7, y: .6, k: 'deriva' }, { t: 28.7, az: -4, el: 4, d: 7.6, x: -1.7, y: 1.5 }, { t: 30.6, az: 8, el: 6, d: 8.6, x: -1.2, y: 1.7, k: 'deriva' },
    { t: 31.6, az: 0, el: 0, d: 15, x: .4, y: -1.2, ab: .08 }, { t: 32.4, az: -16, el: 3, d: 8.6, x: .45, y: -3.0 }, { t: 33.9, az: 12, el: 2, d: 7.6, x: .5, y: -3.1 }, { t: 34.8, az: 8, el: 5, d: 17, x: 0, y: 3.8, ab: .1 }, { t: 36.1, az: -12, el: 5, d: 17.5, y: 4.4 }, { t: 37.4, az: -24, el: 8, d: 19, y: 4.8, k: 'deriva' }].map(c => ({ k: 'suave', ...c })));
  const pE = perfil(ERRADA), pC = perfil(CERTA);
  return { quadro(t) {
    U.uX.value = xr(t); U.uFe.value = fer(t); po(t); const ax = alt(t); argola.position.y = ax; eixoA.rotation.y = -vira(t) * Math.PI / 180 * rampa(.72, 1, ax);
    const kl = linh(t), xl = -.08 - .62 * kl; ling.position.set(xl - .03, LY, 0); mL.scale.x = xl + 1.19; const g = giro(t) * Math.PI / 180; miolo.rotation.y = g;
    // chave na frente no fim: sai, gira e os pininhos flutuam até os seus cortes
    const f = rampa(31.3, 32.0, t) * (1 - rampa(34.3, 34.7, t)), some = rampa(34.3, 34.8, t); const ye = yE(t), yc = yC(t);
    kE.visible = t > 14.9 && t < 19.6; kC.visible = t > 19.2 && t < 34.8; kE.position.y = ye; kC.position.set(0, yc - 7 * some, .5 * f); kC.rotation.y = t < 30.96 ? g : 0; kE.rotation.y = t > 16.7 ? g : 0;
    PY.forEach((y, i) => { const { G, L } = pch[i]; let x = REP; for (const [k, p, on] of [[ye, pE, kE.visible], [yc, pC, kC.visible]]) if (on) { const u = k - y; if (u > 0) x = Math.max(x, p(u)); }
      const lev = rampa(32.0 + i * .13, 32.45 + i * .13, t) * (1 - rampa(34.2, 34.5, t)), tr = .03 * Math.sin(t * 9 + i * 2) * (t > 11.2 && t < 13.4 ? 1 : .15); G.position.set(x + tr * (x === REP ? 1 : 0), y, 0);
      const e = Math.max(x + (x === REP ? tr : 0) + L, x === REP ? 0 : 0), d = Math.abs(g) > .35 ? RM + .005 : Math.max(e, 0); pco[i].position.x = d; mol[i].position.x = d + LD; mol[i].scale.x = Math.max(.12, 2.53 - d - LD);
      if (lev > 0) { G.position.x += (CERTA[i] + .02 - G.position.x) * lev; G.position.y = y + (yc - 2.97) * lev; G.position.z = .5 * f * lev; } });
    linha.material.opacity = rampa(20.4, 20.8, t) * (1 - rampa(21.6, 21.9, t)); linha.visible = linha.material.opacity > .01; const er = t > 17.1 && t < 19.0; if (er) { linha.visible = true; linha.material.opacity = .55 + .45 * Math.sin(t * 22); linha.material.color.setRGB(5, .35, .1); } else linha.material.color.setRGB(.3, 4, 2.2);
    const na = aguaN(t); poco.visible = na > .06; poco.scale.y = Math.max(na, .01);
    const ch = t > 25.0 && t < 30.9, dr = t > 26.75 && t < 28.45; GD.forEach((d, i) => { let s = 0; if (i < 80 && ch) { const q = (t * (1.0 + d[3] * .4) + d[0]) % 1, on = rampa(25.0, 25.5, t) * (1 - rampa(30.3, 30.8, t)); s = (.014 + .018 * d[2]) * on; o.position.set(-XL + (d[1] - .5) * 1.0 + (d[1] > .5 ? .48 : -.48), 9 - q * 8.2, (d[2] - .5) * 1.0 + .3); o.scale.set(s, s * 9, s); } else if (i >= 80 && dr) { const q = (t * 2.1 + d[0]) % 1; s = .03 + .045 * d[2]; s *= rampa(26.75, 26.95, t) * (1 - rampa(28.1, 28.4, t)); o.position.set(-XL + (d[1] - .5) * .2, .5 - q * q * 7.5, (d[3] - .5) * .2); o.scale.set(s, s * (1.3 + q * 2), s); } else o.scale.setScalar(1e-5); o.rotation.set(0, 0, 0); o.updateMatrix(); got.setMatrixAt(i, o.matrix); }); got.instanceMatrix.needsUpdate = true;
    const b = [.56, 5.78, 24.2, 36.18].findLast(x => t >= x) ?? -9, e = t - b; FD.forEach((d, i) => { const k = e >= 0 && e < .55 ? (1 - e / .55) * .045 : 1e-5; o.position.set((i % 2 ? XL : -XL) + Math.cos(d[0]) * d[1] * e, 5.05 + (d[1] * 1.2 * e - 6 * e * e), .5 + d[2] + d[3] * e); o.scale.setScalar(Math.max(k, 1e-5)); o.updateMatrix(); fa.setMatrixAt(i, o.matrix); }); fa.instanceMatrix.needsUpdate = true;
    cad.rotation.z = .012 * Math.sin(t * 1.7) + (e >= 0 && e < .6 ? .03 * Math.sin(e * 40) * Math.exp(-e * 8) : 0);
    const k = cam(t), Z = 1.22; k.p = k.p.map((v, i) => k.a[i] + (v - k.a[i]) * Z); k.foco *= Z; { const sobe = Math.hypot(k.p[0] - k.a[0], k.p[2] - k.a[2]) * .045; k.p[1] += sobe; k.a[1] += sobe; }
    return { cena: C, camera: k, sol: { dir: [-.55, .75, .8], cor: '#ffe7c4', forca: 2.6, disco: .05, raio: 9, centro: [0, 3.5, 0] }, ceu: { cor: '#9fd6dc', forca: .8, raio: 9, centro: [0, 3.5, 0] }, amb: .35, tranco: [[.56, 2.2], [2.5, 1.2], [5.78, 1.8], [8.72, .8], [8.98, .9], [10.02, .8], [10.3, .9], [16.6, .8], [18.72, 1], [18.96, 1], [20.55, .9], [24.2, 2.2], [36.18, 2.2]],
      look: { exp: 1.05, contraste: .28, brilho: .025, vin: .42, sat: 1.12, fundo: '#020606', sombra: .42 }, rotulos: [{ txt: 'POR DENTRO DAS COISAS', tam: 62, fixo: [540, 1560], de: 36.0, ate: 99 }] };
  } };
}
