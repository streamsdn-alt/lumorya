// A batalha em 2.5D: a pintura da região vira relevo. O chão deita, o fundo fica de pé e mais longe, os lados vêm um pouco para a frente.
// Parada no centro, a câmera mostra a pintura igual à de sempre; quando ela se mexe, cada distância anda no seu ritmo.
// As criaturas e os golpes continuam no canvas de cima (nítidos); daqui saem a posição e o tamanho de cada uma, as sombras no chão e a luz dos golpes sobre o cenário.
import { THREE, P, medidas, mostra, cor } from './base.js';
import { ARENA3 } from '../../content/cena.js';
const N = 6, S = { cena: null, cam: new THREE.Camera(), x: 0, y: 0, z: 0, chave: null, luz: [], figs: [], q: null };
const U = { eu: { value: new THREE.Vector3() }, alvo: { value: new THREE.Vector3() }, alvoXY: { value: new THREE.Vector2() }, meio: { value: new THREE.Vector2() }, zoom: { value: new THREE.Vector3() }, treme: { value: new THREE.Vector2() }, tela: { value: new THREE.Vector2(1, 1) },
  t: { value: null }, moldura: { value: new THREE.Vector3() }, foco: { value: 0 }, tempo: { value: 0 }, nuvem: { value: 0 }, luzP: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, luzC: { value: Array.from({ length: N }, () => new THREE.Vector3()) } };
const VERT = `uniform vec3 eu, alvo, zoom; uniform vec2 alvoXY, meio, treme, tela; varying vec2 px; varying float fundo; varying vec2 vUv2;
  void main(){ float Z=position.z, w=Z-eu.z, wt=alvo.z-eu.z; vec2 W=(position.xy-meio)*Z; vec2 s=alvoXY+(W-eu.xy)/w-(alvo.xy-eu.xy)/wt;
    s=(s-zoom.xy)*(1.+zoom.z)+zoom.xy+treme; px=position.xy; fundo=normal.x; vUv2=uv; vec2 n=vec2(s.x/tela.x*2.-1., 1.-s.y/tela.y*2.); gl_Position=vec4(n*w, clamp(Z*.1,0.,.99)*w, w); }`;
const FRAG = `uniform sampler2D t; uniform vec3 moldura; uniform float foco, tempo, nuvem; uniform vec4 luzP[${N}]; uniform vec3 luzC[${N}]; varying vec2 px; varying float fundo;
  float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec2 u=(px+moldura.z)/moldura.xy; vec3 c=texture2D(t,vec2(u.x,1.-u.y),foco*fundo).rgb; float chao=1.-fundo;
    float n=r(vec2(px.x*.012+tempo*.05, px.y*.03+tempo*.012)); c*=1.-nuvem*chao*smoothstep(.5,.78,n)*vec3(.24,.22,.12);
    vec3 l=vec3(0.); for(int i=0;i<${N};i++){ vec2 d=(px-luzP[i].xy)/vec2(1.,mix(.5,1.,fundo)); float q=max(0.,1.-length(d)/luzP[i].z); l+=luzC[i]*q*q*luzP[i].w*mix(1.,.45,fundo); }
    gl_FragColor=vec4(c*(1.+l*1.5)+l*.05,1.); }`;
function abrir() {
  S.cena = new THREE.Scene(); S.mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, side: THREE.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false });
  S.chao = new THREE.Mesh(new THREE.BufferGeometry(), S.mat); S.chao.frustumCulled = false; S.cena.add(S.chao);
  for (let i = 0; i < 2; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); g.setIndex([0, 2, 1, 1, 2, 3]);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'uniform sampler2D fig; uniform float forca; varying vec2 vUv2; void main(){ float a=texture2D(fig,vUv2).a; if(a<.3) discard; gl_FragColor=vec4(.055,.03,.12,forca*(.35+.65*(1.-vUv2.y))); }', uniforms: { ...U, fig: { value: null }, forca: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 2; m.visible = false; S.cena.add(m); S.figs.push(m); }
}
const suave = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
// a distância de cada ponto da pintura
function distancia(x, y) { const g = S.g, lado = Math.min(1.4, Math.abs(x - g.cx) / g.meia), parede = g.Zf * (1 - ARENA3.lados * lado * lado), chao = y > g.hy + 1 ? g.K / (y - g.hy) : 99; return Math.min(parede, chao); }
function relevo(e, vw, VH, Q) {
  const a = e.ini, b = e.meu, D = Math.max(30, b.y - a.y), hy = a.y - D * ARENA3.horizonte, K = (a.y + b.y) / 2 - hy; S.g = { hy, K, cx: (a.x + b.x) / 2, meia: Q.w * 0.6, Zf: K / (a.y - D * ARENA3.pe - hy) };
  const nx = 26, ny = 46, x0 = -vw * 0.35, x1 = vw * 1.35, y0 = -VH * 0.25, y1 = Math.max(VH, Q.h) * 1.12, p = [], n = [], ix = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx, y = y0 + (y1 - y0) * j / ny, Z = distancia(x, y); p.push(x, y, Z); n.push(suave((a.y - D * 0.1 - y) / (D * 0.5)), 0, 0); if (i < nx && j < ny) { const k = j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } }
  const g = S.chao.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n.length / 3 * 2), 2)); g.setIndex(ix);
  U.meio.value.set(S.g.cx, hy); U.alvoXY.value.set(S.g.cx, (a.y + b.y) / 2); U.alvo.value.set(0, K, 1);
}
export const temArena = () => P.pronto;
// pintura: { cv, e, M } já tingida pela hora · chave: muda quando a luz ou a tela mudam
export function montarArena(pintura, Q, vw, VH) {
  if (!S.cena) abrir(); medidas(); if (S.pintura === pintura) return; S.pintura = pintura; const t = new THREE.CanvasTexture(pintura.cv); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace; if (U.t.value) U.t.value.dispose(); U.t.value = t;
  U.moldura.value.set(vw + pintura.M * 2, VH + pintura.M * 2, pintura.M); U.tela.value.set(vw, VH); S.vw = vw; relevo(pintura.e, vw, VH, Q);
}
// a câmera: lado (-1 a 1), altura e aproximação (0 = no lugar)
export function olhar(lado, alto, perto, dt, seco) { const k = seco ? 1 : Math.min(1, dt * ARENA3.suave), a = S.vw || 200; S.x += (lado * a * ARENA3.lado - S.x) * k; S.y += (alto * a * ARENA3.alto - S.y) * k; S.z += (perto * ARENA3.perto - S.z) * k; U.eu.value.set(S.x, S.y, S.z); }
// onde um ponto do chão da pintura aparece agora, e quanto quem está ali cresce
export function pontoDaArena(x, y) { const g = S.g; if (!g) return { x, y, k: 1 }; const Z = g.K / Math.max(1, y - g.hy), w = Z - S.z, wt = 1 - S.z, t = U.alvoXY.value; return { x: t.x + ((x - g.cx) * Z - S.x) / w + S.x / wt, y: t.y + ((y - g.hy) * Z - S.y) / w - (g.K - S.y) / wt, k: Z / w }; }
export const luzDaArena = (x, y, raio, c, forca) => { if (S.luz.length < N) S.luz.push([x, y, raio, c, forca]); };
const texturas = new WeakMap();
// a sombra da figura, deitada no chão para trás e para o lado
export function sombraDaArena(i, sprite, x, y, w, h, forca, vira) {
  const m = S.figs[i]; if (!m || !S.g) return; let t = texturas.get(sprite); if (!t) { t = new THREE.CanvasTexture(sprite); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; texturas.set(sprite, t); }
  const p = m.geometry.attributes.position, u = m.geometry.attributes.uv, yt = Math.max(S.g.hy + 8, y - h * ARENA3.sombra[1]), ex = h * ARENA3.sombra[0]; [[x - w / 2, y], [x + w / 2, y], [x - w / 2 + ex, yt], [x + w / 2 + ex, yt]].forEach(([a, b], k) => { p.setXYZ(k, a, b, S.g.K / (b - S.g.hy)); u.setXY(k, vira ? 1 - k % 2 : k % 2, k < 2 ? 0.04 : 1); }); p.needsUpdate = u.needsUpdate = true;
  m.material.uniforms.fig.value = t; m.material.uniforms.forca.value = forca; m.visible = forca > 0.01;
}
export function mostrarArena({ zoom, treme, tempo, foco, nuvem }) {
  U.zoom.value.set(...zoom); U.treme.value.set(...treme); U.tempo.value = tempo; U.foco.value = foco; U.nuvem.value = nuvem;
  for (let i = 0; i < N; i++) { const l = S.luz[i]; if (l) { U.luzP.value[i].set(l[0], l[1], l[2], l[4]); U.luzC.value[i].set(...l[3]); } else U.luzP.value[i].set(0, 0, 1, 0); } S.luz.length = 0;
  cor.mult([1, 1, 1]); cor.soma([0, 0, 0]); mostra(S.cena, S.cam); for (const m of S.figs) m.visible = false;
}
