// O chão do 2.5D: pedaços de 16 x 16 tiles pintados uma vez com os mesmos tiles e beiras de antes. Onde há água, lava ou luz o pedaço fica vazado,
// e o líquido aparece num plano mais baixo, com onda e fundo próprios.
import { THREE, P, nova, tex, veste, uLuz } from './base.js';
import { AGUA3 } from '../../content/cena.js';
import { CHAO, hash2 } from '../../engine/mundo.js';
import { bordaDe, desenharBorda, EM_3D } from '../mundo/bordas.js';
import { semRuas, pintarRuas } from './rua3.js';
import { manchas } from '../mundo/natureza.js';
const T = 16, Q = 16, PX = Q * T, GUARDA = 30, LIQ = { mar: 1, agua: 2, lava: 3, luz: 4 };
export const liquido = n => LIQ[n] || 0;
const PAREDE = /^(parede|rodape)/;
export const ehParede = n => PAREDE.test(n);
let mapa = null, tiles = null, arena = null; const pedacos = new Map(), fila = [];
const plano = new THREE.PlaneGeometry(Q, Q); plano.rotateX(-Math.PI / 2); plano.translate(Q / 2, 0, Q / 2);
function* pinta(p) {
  const c = p.cv.getContext('2d'), m = mapa; c.imageSmoothingEnabled = false; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, PX, PX); const X0 = p.x * Q, Y0 = p.y * Q, s = semRuas(m);
  for (let b = 0; b < Q; b++) { for (let a = 0; a < Q; a++) {
    const x = X0 + a, y = Y0 + b; if (x >= m.w || y >= m.h) continue; const nome = CHAO[s.chao[y * m.w + x]]; if (nome === 'vazio' || m.sala && ehParede(nome)) continue;
    const bo = m.sala && !m.rua ? null : bordaDe(s, tiles, x, y), base = bo && bo.base ? bo.base : nome; if (!LIQ[base]) c.drawImage(tiles.cv, Math.floor(hash2(x, y, 3) * tiles.V) * T, tiles.pos[base] * T, T, T, a * T, b * T, T, T); if (bo) desenharBorda(c, bo, 0, a * T, b * T);
  } if (b % 2) yield; }
  yield* pintarRuas(c, m, X0, Y0);
  if (!m.sala) { const f = manchas(m, p.x, p.y); let r; while (!(r = f.next()).done) yield; c.globalCompositeOperation = 'source-atop'; c.drawImage(r.value, 0, 0, PX, PX); c.globalCompositeOperation = 'source-over'; }
  if (m.arena && arena) arena(c, m, -X0 * T, -Y0 * T, PX, PX);
}
const assina = (x, y) => { let s = 7; const m = mapa; for (let b = y * Q; b < (y + 1) * Q && b < m.h; b++) for (let a = x * Q; a < (x + 1) * Q && a < m.w; a++) s = (s * 31 + m.chao[b * m.w + a]) | 0; return s; };
function solta(p) { P.cena.remove(p.malha); p.malha.material.map.dispose(); p.malha.material.dispose(); }
function pronto(p) {
  if (p.malha) { p.malha.material.map.needsUpdate = true; p.velho = false; return; } const t = tex(p.cv); t.anisotropy = 8; p.malha = new THREE.Mesh(plano, veste(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.35 }), { chao: true })); p.malha.position.set(p.x * Q, 0, p.y * Q); p.malha.receiveShadow = true; p.malha.matrixAutoUpdate = false; p.malha.updateMatrix(); P.cena.add(p.malha);
}
// ---------- líquidos ----------
let agua = null; const uAgua = { tipos: { value: null }, tam: { value: new THREE.Vector2(1, 1) }, cores: { value: [] }, escolha: { value: 1 } };
function abrirAgua() {
  const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const m = veste(new THREE.MeshLambertMaterial({ color: '#fff' }), { relevo: 0, uniforms: uAgua,
    fCabeca: `uniform sampler2D tipos; uniform vec2 tam; uniform vec3 cores[5];
      float hz(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float rz(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y); }`,
    fMapa: `vec2 pw=floor(vMundo.xz*16.)/16.; float t0=relogio;
      vec2 mexe=vec2(rz(pw*1.6+vec2(t0*.35,t0*.2)),rz(pw*1.6+vec2(7.-t0*.28,3.+t0*.3)))-.5; vec4 info=texture2D(tipos,(pw+mexe*.55)/tam); float te=texture2D(tipos,(floor(pw+(vec2(rz(pw*1.3),rz(pw*1.3+9.))-.5)*1.6)+.5)/tam).r*255./32.; int k=int(te+.5); float beira=info.g; vec3 base=k<=1?cores[1]:k==2?cores[2]:k==3?cores[3]:cores[4];
      bool quente=k>=3; float n1=rz(pw*vec2(1.1,2.1)+vec2(t0*.42,t0*.16)+mexe*2.), n2=rz(pw*vec2(2.3,3.7)-vec2(t0*.3,-t0*.24)), malha=abs(n1-n2);
      if(!quente){ vec3 raso=mix(base,vec3(.09,.50,.55),.5), fundo=base*vec3(.55,.66,.85); base=mix(raso,fundo,smoothstep(.10,.85,beira)); float ped=step(.62,rz((pw+mexe*.5)*3.1))*(1.-smoothstep(.05,.5,beira)); base*=1.-ped*.13; base+=vec3(.30,.62,.75)*smoothstep(.05,.0,malha)*.3; float faisca=step(.985,hz(floor(pw*8.)+floor(t0*1.6)))*step(.55,n1); base+=faisca*vec3(.5); }
      else { float veia=smoothstep(.13,.0,malha); base=mix(base*.62,base*1.5+vec3(.25,.12,.02),veia); base*=1.05+.2*sin(t0*1.3+n1*6.); }
      diffuseColor.rgb=base;`, fFim: 'if(te>2.5) outgoingLight+=diffuseColor.rgb*.85;' });
  agua = new THREE.Mesh(g, m); agua.receiveShadow = true; agua.position.y = -AGUA3.fundo; agua.frustumCulled = false; P.cena.add(agua);
}
// tipo do líquido (vermelho) e distância da margem (verde), por tile, com o tipo espalhado para baixo das beiras
function mapaDaAgua(m) {
  const n = m.w * m.h, d = new Uint8Array(n * 4), dist = new Uint8Array(n).fill(255), tipo = new Uint8Array(n), f = []; for (let i = 0; i < n; i++) { const t = LIQ[CHAO[m.chao[i]]] || 0; tipo[i] = t; if (!t) { dist[i] = 0; f.push(i); } }
  for (let q = 0; q < f.length; q++) { const i = f[q], x = i % m.w, y = (i - x) / m.w; if (dist[i] > 9) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, j = Y * m.w + X; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && dist[j] === 255) { dist[j] = dist[i] + 1; f.push(j); } } }
  const t2 = tipo.slice(); for (let i = 0; i < n; i++) if (!tipo[i]) { const x = i % m.w, y = (i - x) / m.w; for (let b = -2; b <= 2 && !t2[i]; b++) for (let a = -2; a <= 2; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < m.w && Y < m.h && tipo[Y * m.w + X]) { t2[i] = tipo[Y * m.w + X]; break; } } }
  for (let i = 0; i < n; i++) { d[i * 4] = t2[i] * 32; d[i * 4 + 1] = Math.min(255, dist[i] * 25); d[i * 4 + 3] = 255; } const t = new THREE.DataTexture(d, m.w, m.h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; if (uAgua.tipos.value) uAgua.tipos.value.dispose(); uAgua.tipos.value = t; uAgua.tam.value.set(m.w, m.h); return tipo.some(v => v);
}
export function trocarMapa(m, tl, pintaArena) {
  EM_3D.liga = true;
  mapa = m; tiles = tl; arena = pintaArena; for (const p of pedacos.values()) if (p.malha) solta(p); pedacos.clear(); fila.length = 0; if (!agua) abrirAgua();
  if (!uAgua.cores.value.length) uAgua.cores.value = ['#000000', '#2f6fc0', '#4fa3e6', '#f0561c', '#b48cff'].map(c => { const q = new THREE.Color(c); return new THREE.Vector3(q.r, q.g, q.b); }); agua.visible = mapaDaAgua(m) || !!m.marSul;
}
export function aguaMudou() { mapaDaAgua(mapa); }
// vis: [x0, y0, x1, y1] em tiles; o que está na tela é pintado já, o resto aos poucos
// prazo (0.29.0): atrás da tela de entrada nada tem pressa; pinta em fatias até essa hora e devolve true quando o que se vê está pronto
export function passoDoChao(vis, tempo, prazo = 0) {
  if (mapa.pintar) { chaoInteiro(); return true; } let falta = 0; const x0 = Math.max(0, Math.floor(vis[0] / Q)), y0 = Math.max(0, Math.floor(vis[1] / Q)), x1 = Math.min(Math.ceil(mapa.w / Q) - 1, Math.floor(vis[2] / Q)), y1 = Math.min(Math.ceil(mapa.h / Q) - 1, Math.floor(vis[3] / Q)); let mudou = false;
  for (let y = Math.max(0, y0 - 1); y <= Math.min(Math.ceil(mapa.h / Q) - 1, y1 + 1); y++) for (let x = Math.max(0, x0 - 1); x <= Math.min(Math.ceil(mapa.w / Q) - 1, x1 + 1); x++) {
    const k = x + ',' + y, perto = x >= x0 && x <= x1 && y >= y0 && y <= y1; let p = pedacos.get(k); if (p && tempo >= p.visto && tempo - p.visto < 3) { p.uso = tempo; if (perto && !p.feito && !p.malha && prazo) falta++; else if (perto && !p.feito && !p.malha) { while (!p.faz.next().done); p.feito = true; pronto(p); const i = fila.indexOf(p); if (i >= 0) fila.splice(i, 1); } continue; }
    const s = assina(x, y); if (p && p.s === s) { p.visto = p.uso = tempo; continue; } if (p) mudou = true; else pedacos.set(k, p = { x, y, cv: nova(PX * 2, PX * 2) }); Object.assign(p, { s, visto: tempo, uso: tempo, feito: false }); p.faz = pinta(p); if (!fila.includes(p)) perto && prazo ? fila.unshift(p) : fila.push(p); if (perto && !p.malha && prazo) falta++; else if (perto && !p.malha) { while (!p.faz.next().done); p.feito = true; pronto(p); fila.splice(fila.indexOf(p), 1); }
  }
  if (mudou) aguaMudou(); const ate = prazo || performance.now() + 2.5; while (fila.length && performance.now() < ate) { const p = fila[0]; if (p.faz.next().done) { p.feito = true; pronto(p); fila.shift(); if (!falta) break; } }
  if (pedacos.size > GUARDA) { const v = [...pedacos].sort((a, b) => a[1].uso - b[1].uso)[0]; if (v[1].uso < tempo - 0.5) { if (v[1].malha) solta(v[1]); const i = fila.indexOf(v[1]); if (i >= 0) fila.splice(i, 1); pedacos.delete(v[0]); } }
  if (agua.visible) { agua.position.x = (vis[0] + vis[2]) / 2; agua.position.z = (vis[1] + vis[3]) / 2; agua.scale.set(vis[2] - vis[0] + 24, 1, vis[3] - vis[1] + 24); }
  return !falta;
}
// as Galerias têm o chão pintado inteiro (m.pintar)
function chaoInteiro() {
  let p = pedacos.get('tudo'); const w = mapa.w * T, h = mapa.h * T; if (!p) { p = { x: 0, y: 0, cv: nova(w * 2, h * 2), uso: 1e9, vez: 0 }; pedacos.set('tudo', p); const g = new THREE.PlaneGeometry(mapa.w, mapa.h); g.rotateX(-Math.PI / 2); g.translate(mapa.w / 2, 0, mapa.h / 2); const t = tex(p.cv); p.malha = new THREE.Mesh(g, veste(new THREE.MeshLambertMaterial({ map: t }), { chao: true })); p.malha.receiveShadow = true; P.cena.add(p.malha); }
  if (p.vez++ % 20 === 0) { const c = p.cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false; mapa.pintar(c, 0, 0); p.malha.material.map.needsUpdate = true; }
}
export const contaPedacos = () => pedacos.size;
