// O palco 3D: tela WebGL atrás da tela do jogo, câmera, sol, mapa de luz e brilho. Tudo aqui é desenho.
import * as THREE from 'three';
import { CAMERA, LUZ3, QUALIDADE, BRILHO3 } from '../../content/cena.js';
export { THREE };
export const P = { pronto: false, R: null, cena: null, cam: null, nivel: 0, tempo: { value: 0 } };
export const nova = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const tex = (cv, o = {}) => { const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return Object.assign(t, o); };

// ---------- mapa de luz ----------
// Uma imagem pequena, vista de cima, com toda a luz dos lampiões, janelas, cristais e criaturas (cor) e a sombra de contato no pé das coisas (alfa).
// Todo material do mundo lê essa imagem, então o número de luzes não pesa.
const LM = { lado: 512, tam: 56, alvo: null, cena: null, cam: null, malha: null, n: 0, max: 700 };
export const uLuz = { luzMapa: { value: null }, luzCanto: { value: new THREE.Vector2() }, luzTam: { value: LM.tam }, luzForca: { value: 1 }, relogio: P.tempo, foco: { value: new THREE.Vector4(0, 0, 7, 0.2) }, nuvemMapa: { value: null }, nuvem: { value: 0 }, relevo: { value: 1 } };
function mapaDeNuvens() {   // manchas suaves que se repetem sem emenda
  const n = 64, d = new Uint8Array(n * n), g = 8, r = Array.from({ length: g * g * 2 }, (_, i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); }), v = (x, y, e, o) => { const X = Math.floor(x), Y = Math.floor(y), a = x - X, b = y - Y, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), q = (i, j) => r[((Y + j) % e + e) % e * g + ((X + i) % e + e) % e + o]; return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - w) + (q(0, 1) * (1 - u) + q(1, 1) * u) * w; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = Math.round(255 * (0.68 * v(x / 16, y / 16, 4, 0) + 0.32 * v(x / 8, y / 8, 8, g * g))); const t = new THREE.DataTexture(d, n, n, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; uLuz.nuvemMapa.value = t;
}
function abrirMapaDeLuz() {
  mapaDeNuvens();
  LM.alvo = new THREE.WebGLRenderTarget(LM.lado, LM.lado, { type: THREE.HalfFloatType, depthBuffer: false }); uLuz.luzMapa.value = LM.alvo.texture; LM.cena = new THREE.Scene(); LM.cam = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  LM.lugar = new THREE.InstancedBufferAttribute(new Float32Array(LM.max * 4), 4); LM.cor = new THREE.InstancedBufferAttribute(new Float32Array(LM.max * 4), 4); LM.lugar.setUsage(THREE.DynamicDrawUsage); LM.cor.setUsage(THREE.DynamicDrawUsage); g.setAttribute('lugar', LM.lugar); g.setAttribute('tinta', LM.cor);
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'attribute vec4 lugar; attribute vec4 tinta; varying vec2 v; varying vec4 c; varying vec2 meio; void main(){ v=position.xy; c=tinta; meio=lugar.zw; gl_Position=projectionMatrix*vec4(lugar.xy+position.xy*lugar.zw,0.,1.); }',
    fragmentShader: 'varying vec2 v; varying vec4 c; varying vec2 meio; void main(){ if(c.a>0.){ vec2 q=max(abs(v)*meio-meio+vec2(.55),0.)/.55; float k=c.r>0.?min(1.,max(0.,1.-dot(v,v))*1.5):1.-min(1.,length(q)); gl_FragColor=vec4(0.,0.,0.,c.a*k*k*(3.-2.*k)); } else { float k=max(0.,1.-dot(v,v)); gl_FragColor=vec4(c.rgb*k*k,0.); } }' });
  LM.malha = new THREE.Mesh(g, m); LM.malha.frustumCulled = false; LM.cena.add(LM.malha);
}
export const luzes = { limpa() { LM.n = 0; }, // cor: [r, g, b] de 0 a 1; raio em tiles
  poe(x, z, raio, cor, f = 1) { if (LM.n >= LM.max) return; const i = LM.n++; LM.lugar.setXYZW(i, x, z, raio, raio * 0.86); LM.cor.setXYZW(i, cor[0] * f, cor[1] * f, cor[2] * f, 0); },
  contato(x, z, mx, mz, f = 0.5, redondo = 0) { if (LM.n >= LM.max) return; const i = LM.n++; LM.lugar.setXYZW(i, x, z, mx + 0.4, mz + 0.4); LM.cor.setXYZW(i, redondo, 0, 0, f);   // redondo: a sombra é uma elipse (peças soltas); sem isso, acompanha a parede da casa
  },
  pinta(x, z) { const g = LM.tam / LM.lado, X = Math.round((x - LM.tam / 2) / g) * g, Z = Math.round((z - LM.tam / 2) / g) * g; uLuz.luzCanto.value.set(X, Z); Object.assign(LM.cam, { left: X, right: X + LM.tam, bottom: Z, top: Z + LM.tam }); LM.cam.updateProjectionMatrix();
    LM.malha.geometry.instanceCount = LM.n; LM.lugar.needsUpdate = LM.cor.needsUpdate = true; const a = P.R.getRenderTarget(), c = P.R.getClearAlpha(), cor = P.R.getClearColor(new THREE.Color()); P.R.setRenderTarget(LM.alvo); P.R.setClearColor(0, 0); P.R.clear(); if (LM.n) P.R.render(LM.cena, LM.cam); P.R.setRenderTarget(a); P.R.setClearColor(cor, c); } };

// ---------- materiais ----------
// veste um material do three: lê o mapa de luz; chao: recebe a sombra de contato; vento: balança com a altura; aceso: a cor passa de 1 e entra no brilho
// relevo: a textura que se sente. O claro e o escuro do próprio desenho viram altura: a junta da pedra afunda, a telha e a folha saltam, e tanto o sol quanto os lampiões batem de lado nelas.
// alto: quanto salta, em tiles. Some sozinho nos dois graus mais leves de qualidade.
const RELEVO = { cabeca: 'uniform float relevo; vec3 nLiso, nRelevo; float altoDe(sampler2D m, vec2 u){ return dot(textureLod(m,u,.7).rgb,vec3(.3,.59,.11)); }', corpo: alto => `nLiso=nRelevo=normal;
#ifdef USE_MAP
if(relevo>0.){ vec2 px=1.1/vec2(textureSize(map,0)); vec2 g=vec2(altoDe(map,vMapUv+vec2(px.x,0.))-altoDe(map,vMapUv-vec2(px.x,0.)),altoDe(map,vMapUv+vec2(0.,px.y))-altoDe(map,vMapUv-vec2(0.,px.y)))/(2.*px);
  vec3 sX=dFdx(-vViewPosition), sY=dFdy(-vViewPosition), r1=cross(sY,normal), r2=cross(normal,sX); float det=dot(sX,r1); vec2 dh=vec2(dot(g,dFdx(vMapUv)),dot(g,dFdy(vMapUv)))*${alto.toFixed(3)}*relevo; vec3 inclina=sign(det)*(dh.x*r1+dh.y*r2)/max(abs(det),1e-7); float forte=length(inclina); inclina*=min(1.,1.1/max(forte,1e-4)); nRelevo=normalize(normal-inclina); normal=nRelevo; }
#endif` };
// raio (0.25.1): a peça com relevo recua na direção de quem olha, ponto por ponto, e não sempre na do meio da tela. Assim a silhueta é a do desenho em qualquer canto,
// e o volume continua valendo para o sol, a sombra e quem passa na frente. Nada desce abaixo do chão.
const RAIO = `
{ vec3 eixo=vec3(0.,${Math.sin(CAMERA.inclina).toFixed(5)},${Math.cos(CAMERA.inclina).toFixed(5)}); float recua=position.z/eixo.z; mat4 mr=modelMatrix;
#ifdef USE_INSTANCING
 mr=modelMatrix*instanceMatrix;
#endif
 vec3 chapa=(mr*vec4(transformed-recua*eixo,1.)).xyz, olho=cameraPosition-chapa; olho/=dot(olho,eixo); recua*=length(mr[2].xyz); if(chapa.y>.01&&chapa.y+recua*olho.y<.01) recua=(.01-chapa.y)/olho.y; gl_Position=projectionMatrix*viewMatrix*vec4(chapa+recua*olho,1.); }`;
// reta: na beira da tela a peça redonda continua em pé, como as pessoas, em vez de pender com a perspectiva
const RETA = '\n{ mat4 mr=modelMatrix;\n#ifdef USE_INSTANCING\n mr=modelMatrix*instanceMatrix;\n#endif\n vec4 pe=mr*vec4(0.,0.,0.,1.), q=projectionMatrix*viewMatrix*pe; gl_Position.x=gl_Position.w*q.x/q.w+projectionMatrix[0][0]*((mr*vec4(transformed,1.)).x-pe.x); }';
export function veste(mt, o = {}) {
  const alto = o.relevo ?? (o.chao ? 0.13 : 0.085);
  mt.onBeforeCompile = s => {
    Object.assign(s.uniforms, uLuz, { balanca: { value: o.vento || 0 } }, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; uniform float relogio, balanca;' + (o.vCabeca || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vCorpo || '') + '\n#ifdef USE_INSTANCING\n{ vec3 pe=instanceMatrix[3].xyz; float ha=max(0.,position.y); transformed.x+=sin(relogio*1.7+pe.x*.9+pe.z*.6)*balanca*ha*ha; }\n#endif\n')
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n q=instanceMatrix*q;\n#endif\n vMundo=(modelMatrix*q).xyz; }' + (o.raio ? RAIO + (o.raio === 'reta' ? RETA : '') : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; uniform sampler2D luzMapa; uniform vec2 luzCanto; uniform float luzTam; uniform float luzForca; uniform float relogio; uniform vec4 foco; uniform sampler2D nuvemMapa; uniform float nuvem;' + (alto ? RELEVO.cabeca : '') + (o.fCabeca || ''));
    if (alto) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + RELEVO.corpo(alto));
    if (o.fMapa) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', o.fMapa);
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ vec2 uvL=(vMundo.xz-luzCanto)/luzTam; vec4 L=texture2D(luzMapa,uvL); outgoingLight*=mix(vec3(1.),vec3(.66,.68,.9),nuvem*2.2*smoothstep(.5,.66,texture2D(nuvemMapa,vMundo.xz*.018+vec2(relogio*.006,relogio*.0023)).r)); float dentro=step(0.,uvL.x)*step(uvL.x,1.)*step(0.,uvL.y)*step(uvL.y,1.); float sobe=exp(-max(0.,vMundo.y-1.2)*.55);
      ${alto ? 'if(relevo>0.){ vec2 pL=vec2(2.5/512.,0.); vec3 um=vec3(1.); vec2 gL=vec2(dot(texture2D(luzMapa,uvL+pL).rgb-texture2D(luzMapa,uvL-pL).rgb,um),dot(texture2D(luzMapa,uvL+pL.yx).rgb-texture2D(luzMapa,uvL-pL.yx).rgb,um)); vec3 dN=((nRelevo-nLiso)*mat3(viewMatrix)); L.rgb*=clamp(1.+1.5*dot(dN.xz,gL/(length(gL)+.03)),.35,1.9); }' : ''}
      L.rgb/=1.+.4*max(L.r,max(L.g,L.b)); outgoingLight+=diffuseColor.rgb*L.rgb*luzForca*sobe*dentro; ${o.chao ? 'outgoingLight*=1.-min(.62,L.a)*dentro;' : o.pe ? 'outgoingLight*=1.-.34*dentro*(1.-smoothstep(0.,.55,vMundo.y));' : ''} ${o.fFim || ''}
      { float d=distance(vMundo.xz,foco.xy), viva=max(1.-smoothstep(foco.z,foco.z*2.3,d),min(1.,max(L.r,max(L.g,L.b))*2.2*dentro)), c=foco.w*(1.-viva), cinza=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight=mix(outgoingLight,cinza*vec3(.93,.88,1.22),c); } }\n#include <opaque_fragment>`);
  };
  const chave = JSON.stringify([alto, !!o.chao, !!o.pe && !o.chao, o.raio || 0, o.fMapa, o.fFim, o.vCorpo]); mt.customProgramCacheKey = () => chave; return mt;
}

// ---------- abrir ----------
export function abrirPalco(tela) {
  try {
    const cv = Object.assign(document.createElement('canvas'), { id: 'palco' }); const R = P.R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); if (!R.capabilities.isWebGL2) return false; R.debug.checkShaderErrors = /[?&]dev/.test(location.search);   // conferir cada sombreador custa quase meio segundo na abertura: só em desenvolvimento
    tela.before(cv); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false; P.cv = cv; P.cena = new THREE.Scene(); P.cena.fog = new THREE.Fog('#9ccfe8', 60, 90); P.cam = new THREE.PerspectiveCamera(CAMERA.fov, 1, 1, 160);
    P.ceu = new THREE.HemisphereLight('#fff', '#888', 1.5); P.sol = new THREE.DirectionalLight('#fff', 2.5); P.sol.castShadow = true; Object.assign(P.sol.shadow, { bias: -0.0007, normalBias: 0.035, radius: 2 }); P.cena.add(P.ceu, P.sol, P.sol.target);
    abrirMapaDeLuz(); abrirBrilho(); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); P.pronto = false; cv.style.visibility = 'hidden'; }); cv.addEventListener('webglcontextrestored', () => location.reload());
    P.pronto = true; return true;
  } catch (e) { console.warn('sem 3D neste aparelho: o jogo segue no desenho simples', e && e.message); P.pronto = false; return false; }
}
export function qualidade(n) {
  n = Math.max(0, Math.min(QUALIDADE.length - 1, n)); const q = QUALIDADE[n]; if (P.q === q) return; P.nivel = n; P.q = q; const s = P.sol.shadow; P.sol.castShadow = q.sombra > 0; if (q.sombra && s.mapSize.x !== q.sombra) { s.mapSize.set(q.sombra, q.sombra); if (s.map) { s.map.dispose(); s.map = null; } } P.w = 0;
}
// a foto sai com a nitidez cheia mesmo no aparelho em que o jogo desceu de qualidade; logo depois tudo volta
export function comNitidez(fn) { if (!P.pronto) return fn(); const q = P.q; P.q = { ...q, densidade: 2, brilho: true }; try { return fn(); } finally { P.q = q; } }
export function medidas() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, P.q.densidade); if (P.w === w && P.h === h && P.d === d) return; P.w = w; P.h = h; P.d = d; P.R.setPixelRatio(d); P.R.setSize(w, h, false); P.cam.aspect = w / h; P.cam.updateProjectionMatrix(); tamanhoDoBrilho(Math.round(w * d), Math.round(h * d)); }

// ---------- brilho e ajuste de cor ----------
const B = {};
function abrirBrilho() {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); B.cena = new THREE.Scene(); B.cam = new THREE.Camera(); B.malha = new THREE.Mesh(tri); B.malha.frustumCulled = false; B.cena.add(B.malha);
  const V = 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', sh = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  B.claro = sh(`varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec3 q=texture2D(t,u+(vec2(float(x),float(y))*2.-1.)*px).rgb; float m=max(q.r,max(q.g,q.b)); c+=min(q*smoothstep(${BRILHO3.corte.toFixed(2)},${(BRILHO3.corte + 0.5).toFixed(2)},m),vec3(3.)); } gl_FragColor=vec4(c*.25,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() } });
  B.borra = sh('varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+px*1.385).rgb+texture2D(t,u-px*1.385).rgb)*.316; c+=(texture2D(t,u+px*3.231).rgb+texture2D(t,u-px*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
  B.fim = sh(`varying vec2 u; uniform sampler2D t; uniform sampler2D a; uniform sampler2D b; uniform float forca; uniform vec3 mult; uniform vec3 soma; uniform float escuro;
    vec3 sr(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
    void main(){ vec3 c=texture2D(t,u).rgb+(texture2D(a,u).rgb*.6+texture2D(b,u).rgb)*forca; float m=max(c.r,max(c.g,c.b)); c/=max(1.,1.+(m-1.)*.45); c=sr(min(c,vec3(1.)));
      c=c*mult; c=1.-(1.-c)*(1.-soma); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,${BRILHO3.cor.toFixed(3)}); c=(c-.5)*${BRILHO3.contraste.toFixed(3)}+.5; vec2 q=u-.5; c*=1.-dot(q,q)*${BRILHO3.vinheta.toFixed(3)}*2.; gl_FragColor=vec4(mix(c,vec3(.063,.039,.102),escuro),1.); }`, { t: { value: null }, a: { value: null }, b: { value: null }, forca: { value: 0 }, mult: { value: new THREE.Vector3(1, 1, 1) }, soma: { value: new THREE.Vector3() }, escuro: { value: 0 } });
}
export const cor = { mult: v => B.fim.uniforms.mult.value.set(...v), soma: v => B.fim.uniforms.soma.value.set(...v) };
function tamanhoDoBrilho(w, h) {
  for (const k of ['tela', 'a1', 'a2', 'b1', 'b2']) if (B[k]) B[k].dispose(); const o = { type: THREE.HalfFloatType, depthBuffer: false }; B.tela = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: P.d < 1.5 && innerWidth > 800 ? 4 : 0 });
  const q = d => new THREE.WebGLRenderTarget(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d)), o); B.a1 = q(4); B.a2 = q(4); B.b1 = q(12); B.b2 = q(12);
}
const passa = (m, alvo) => { B.malha.material = m; P.R.setRenderTarget(alvo); P.R.render(B.cena, B.cam); };
export function mostra(cena = P.cena, cam = P.cam) {
  const R = P.R; R.info.reset(); R.setRenderTarget(B.tela); R.clear(); R.render(cena, cam); const c = B.claro.uniforms, b = B.borra.uniforms, f = B.fim.uniforms; f.t.value = B.tela.texture; f.forca.value = P.q.brilho ? BRILHO3.forca : 0; f.a.value = B.a1.texture; f.b.value = B.b1.texture;
  if (P.q.brilho) { c.t.value = B.tela.texture; c.px.value.set(1 / B.tela.width, 1 / B.tela.height); passa(B.claro, B.a1); const vai = (de, alvo, x, y) => { b.t.value = de.texture; b.px.value.set(x / de.width, y / de.height); passa(B.borra, alvo); }; vai(B.a1, B.a2, 1, 0); vai(B.a2, B.a1, 0, 1); vai(B.a1, B.b2, 1, 0); vai(B.b2, B.b1, 0, 1); vai(B.b1, B.b2, 1.6, 0); vai(B.b2, B.b1, 0, 1.6); }
  passa(B.fim, null);
}
const V3 = new THREE.Vector3();
// ponto do mundo (x, z em tiles, y altura) -> 0 a 1 na tela · e o caminho de volta, no chão ou numa altura
export function naTela3(x, y, z, cam = P.cam) { V3.set(x, y, z).project(cam); return [V3.x * 0.5 + 0.5, 0.5 - V3.y * 0.5]; }
export function noChao3(u, v, cam = P.cam) { V3.set(u * 2 - 1, 1 - v * 2, 0.5).unproject(cam).sub(cam.position); const k = -cam.position.y / V3.y; return [cam.position.x + V3.x * k, cam.position.z + V3.z * k]; }
// a luz do lugar e da hora
const C1 = new THREE.Color(), C2 = new THREE.Color(), mistura = (alvo, a, b, k) => alvo.copy(C1.set(a)).lerp(C2.set(b), k);
export function ambiente(noite, tarde, lugar) {
  const d = lugar ? LUZ3[lugar] : LUZ3.dia, n = lugar ? d : LUZ3.noite, t = lugar ? d : LUZ3.tarde, k = lugar ? 0 : noite, q = lugar ? 0 : tarde;
  mistura(P.ceu.color, d.ceu[0], n.ceu[0], k).lerp(C1.set(t.ceu[0]), q); mistura(P.ceu.groundColor, d.ceu[1], n.ceu[1], k).lerp(C1.set(t.ceu[1]), q); P.ceu.intensity = d.ceu[2] + (n.ceu[2] - d.ceu[2]) * k; mistura(P.sol.color, d.sol[0], n.sol[0], k).lerp(C1.set(t.sol[0]), q); P.sol.intensity = d.sol[1] + (n.sol[1] - d.sol[1]) * k;
  const F = P.cena.fog.color; if (lugar) F.set(LUZ3.fundo.sala); else mistura(F, LUZ3.fundo.dia, LUZ3.fundo.noite, k); P.cena.background = F;
}
