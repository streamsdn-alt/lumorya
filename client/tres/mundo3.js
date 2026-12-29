// O mundo em 2.5D: junta chão, água, volumes, figuras, luzes e câmera em cada quadro. Recebe do jogo a mesma lista de coisas que o desenho simples recebe.
import { THREE, P, luzes, uLuz, abrirPalco, qualidade, medidas, mostra, ambiente, cor, naTela3, noChao3 } from './base.js';
import { papel, abrirPapel, comecaFiguras, fechaFiguras } from './papel.js';
import { trocarMapa, passoDoChao, liquido } from './chao.js';
import { noite as acesos, feita } from './volumes.js';
import { R } from '../mundo/rastros.js';
import { MACIAS } from '../../content/variedades.js';
import { formaDe, construcao, solta, paredes } from './pecas.js';
import { muro } from './cidade3.js';
import { CAMERA, SENTIMENTO, ADORMECIDA, AR3, COR_VIVA, QUALIDADE } from '../../content/cena.js';
import { CHAO, OBJ, hash2 } from '../../engine/mundo.js';
import { REGIOES } from '../../content/regioes.js';
import { qualDesenho, DESENHO, EFEITO, FIXOS } from '../mundo/objetos.js';
import { AMBIENTE } from '../mundo/ambiente.js';
import { arte, larg, alto } from '../mundo/arte.js';
import { ACENDE, TAM, PES } from '../sprites/criaturas.js';
import { corDoHalo, pontosDeLuz } from '../mundo/brilho.js';
import { fontesDeLuz, pintarArena, naBeira } from '../mundo/render.js';
import { lampadasAcesas, natalAgora } from '../mundo/natal.js';
import { sol } from '../mundo/luz.js';
import { corDaRegiao, corDaHora } from '../mundo/cor.js';
import { cone } from '../mundo/feixe.js';
import { FEIXE_DO_FAROL as F } from '../../content/luz.js';
const T = 16, E = CAMERA.emPe, S = Math.sin(CAMERA.inclina), C = Math.cos(CAMERA.inclina), TAN = Math.tan(CAMERA.fov * Math.PI / 360);
const V = { mapa: null, x: 0, z: 0, perto: 1, vw: 216, vh: 384, est: new Map(), lotes: new Map(), janela: null, sala: null, feixe: null, casas: null, ms: 16, cont: 0 };
export const V3D = V;
export function abrir3D(tela) { if (!abrirPalco(tela)) return false; qualidade(0); abrirPapel(P.cena); return true; }
export const temTres = () => P.pronto;

// ---------- trocar de mapa ----------
function troca(m, tiles, st) {
  for (const g of V.est.values()) if (g) { P.cena.remove(g); solta(g); } V.est.clear(); for (const l of V.lotes.values()) { P.cena.remove(l.im); l.im.dispose(); } V.lotes.clear(); V.janela = null; if (V.sala) P.cena.remove(V.sala); V.sala = null; if (V.muro) P.cena.remove(V.muro); V.muro = muro(m); if (V.muro) P.cena.add(V.muro);
  V.mapa = m; V.pintado = !!m.pintar; V.natal = natalAgora(); trocarMapa(m, tiles, pintarArena); if (m.sala && !m.rua && !(m.galeria && !m.pintar)) { V.sala = paredes(m, tiles, (x, y) => CHAO[m.chao[y * m.w + x]]); P.cena.add(V.sala); } V.seco = true;
}
// ---------- objetos do mapa em lote: refeito quando a vista sai da folga ----------
const TABUA = /^(ponte|deque)/; let MADEIRA = null;   // a beira de madeira das pontes, onde a água fica mais embaixo
const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), P0 = new THREE.Vector3(), E0 = new THREE.Vector3();
function objetos(m, vis, tempo) {
  const j = V.janela; if (j && vis[0] >= j[0] && vis[1] >= j[1] && vis[2] <= j[2] && vis[3] <= j[3] && tempo - V.quandoObj < 4 && tempo >= V.quandoObj) return;
  const k = 4, x0 = Math.max(0, Math.floor(vis[0]) - k), y0 = Math.max(0, Math.floor(vis[1]) - k), x1 = Math.min(m.w - 1, Math.ceil(vis[2]) + k), y1 = Math.min(m.h - 1, Math.ceil(vis[3]) + k); V.janela = [vis[0] - k + 1, vis[1] - k + 1, vis[2] + k - 1, vis[3] + k - 1]; V.quandoObj = tempo; const por = new Map(), madeira = []; V.fixos = []; V.lirios = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * m.w + x, chao = CHAO[m.chao[i]]; if (TABUA.test(chao) && y + 1 < m.h && liquido(CHAO[m.chao[i + m.w]])) madeira.push(x + 0.5, -0.3, y + 1 - 0.03, 1); if (chao === 'agua' && !m.obj[i] && x > 2 && y > 2 && hash2(x, y, 81) < 0.09 && naBeira(m, x, y)) V.lirios.push([x, y]);
    const tapa = m.tapa && m.solido[i] && m.tapa.get(i), o = OBJ[m.obj[i]]; if ((!o && !tapa) || (V.muro && o === 'muralha')) continue; const nome = tapa || qualDesenho(o, x, y, (REGIOES[m.reg[i]] || {}).id), q = DESENHO(nome), s = q[q.length === 3 ? 1 : 0], f = formaDe(nome, s), jx = FIXOS.has(nome) ? 0 : (Math.floor(hash2(x, y, 5) * 5) - 2) / T;
    const liq = CHAO[m.chao[i]] === 'mar' || CHAO[m.chao[i]] === 'agua', X = x + 0.5 + jx, Z = y + 1 - (f.recuo || 0.08); let l = por.get(nome); if (!l) por.set(nome, l = { f, p: [] }); l.p.push(X, liq ? -0.2 : 0, Z, f.baixo || nome === 'bloco' ? 1 : 0.94 + hash2(x, y, 6) * 0.14); V.fixos.push({ nome, i, k: l.p.length / 4 - 1, tam: l.p[l.p.length - 1], x: X, z: Z, pe: y + 1, f, s, liq, n: x * 7 + y * 13 });
  }
  if (madeira.length) por.set('_madeira', { f: MADEIRA ||= { g: new THREE.BoxGeometry(1, 0.3, 0.06).translate(0, 0.14, 0), m: feita('tabuas', 32, 10, '#8a5c34'), baixo: true }, p: madeira });
  for (const [n, l] of V.lotes) if (!por.has(n)) l.im.visible = false;
  for (const [nome, { f, p }] of por) { const n = p.length / 4; let l = V.lotes.get(nome); if (!l || l.cap < n) { if (l) { P.cena.remove(l.im); l.im.dispose(); } const cap = Math.ceil(n * 1.5) + 4; l = { cap, im: new THREE.InstancedMesh(f.g, f.m, cap) }; l.im.frustumCulled = false; l.im.castShadow = !f.baixo; l.im.receiveShadow = true; V.lotes.set(nome, l); P.cena.add(l.im); } l.im.visible = true; l.im.count = n; for (let i = 0; i < n; i++) l.im.setMatrixAt(i, M4.compose(P0.set(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]), Q0, E0.setScalar(p[i * 4 + 3]))); l.im.instanceMatrix.needsUpdate = true; }
}
// 0.24.0: a planta em que alguém encostou pende para os lados e volta (a matriz dela inclina: o pé fica no lugar)
function mexe(tempo) {
  if (!R.mexidas.size && !V.mexendo) return; let n = 0; for (const o of V.fixos) { const t0 = R.mexidas.get(o.i), d = t0 == null ? 9 : tempo - t0, viva = d < 0.9 && MACIAS.test(o.nome); if (!viva && !o.torta) continue; const l = V.lotes.get(o.nome); if (!l) continue; o.torta = viva; n += viva;
    const s = viva ? Math.sin(d * 19) * Math.exp(-d * 3.4) * 0.5 : 0; M4.compose(P0.set(o.x, o.liq ? -0.2 : 0, o.z), Q0, E0.set(o.tam * (1 + Math.abs(s) * 0.16), o.tam * (1 - Math.abs(s) * 0.3), o.tam)); M4.elements[4] = s * o.tam; l.im.setMatrixAt(o.k, M4); l.im.instanceMatrix.needsUpdate = true; } V.mexendo = n > 0;
}
// ---------- câmera ----------
// alvo: { x, y } em pixels do mundo · perto: quanto aproximar agora · vista: [vw, vh] lógicos (já com o zoom das Opções)
function camera(alvo, perto, vw, vh, dt, parado) {
  const k = parado ? 1 : 1 - Math.exp(-dt * CAMERA.suave); V.perto += (perto - V.perto) * k; V.vw = vw; V.vh = vh; const dist = vh / T / 2 / TAN / V.perto, x = alvo.x / T, z = alvo.y / T; V.x = x; V.z = z; V.dist = dist;
  P.cam.position.set(x, S * dist + 0.8, z + C * dist); P.cam.lookAt(x, 0.8, z); P.cam.updateMatrixWorld(); const f = P.cena.fog; f.near = dist + 16; f.far = dist + 46;
}
const visivel = () => { const [ax, az] = noChao3(0, 0), [bx] = noChao3(1, 0), [, cz] = noChao3(0, 1); return [ax - 1, Math.max(az, V.z - 40) - 1, bx + 1, cz + 3]; };
export const vistaDaqui = visivel;
// posição na tela lógica de um ponto do mundo (x, y em pixels, alto: pixels acima do chão) e o caminho de volta
export function naTela(x, y, alto = 0) { const [u, v] = naTela3(x / T, alto / T * E, y / T); return { x: u * V.vw, y: v * V.vh }; }
export function noMundo(lx, ly) { const [x, z] = noChao3(lx / V.vw, ly / V.vh); return { x: x * T, y: z * T }; }

const CORES = new Map(), LISTAS = new WeakMap(), corDe = t => { if (typeof t !== 'object') return corDoTexto(t); let c = LISTAS.get(t); if (!c) LISTAS.set(t, c = corDoTexto(t)); return c; }, corDoTexto = t => { const k = Array.isArray(t) ? t.join() : t; let c = CORES.get(k); if (!c) CORES.set(k, c = k.split(',').map(v => (v / 255) ** 1.6)); return c; };
// ---------- o quadro ----------
// q: { m, S, tiles, ents, vida, tempo, dt, hora, noite, alvo, perto, vw, vh, calmo, leve, regiao, constr, viagem }
export function preparar(q) { if (V.mapa !== q.m || V.pintado !== !!q.m.pintar || (!q.m.sala && V.natal !== natalAgora())) { troca(q.m, q.tiles, q.S); V.perto = q.perto * (q.calmo ? 1 : 1.16); } medidas(); camera(q.alvo, q.perto, q.vw, q.vh, q.dt, q.calmo);   // chegou a um lugar novo: a câmera começa perto e se afasta, como quem olha em volta
  return visivel(); }
export function desenhar3(q) {
  if (V.sala && V.sala.userData.luz) V.sala.userData.luz(); const { m, tempo, noite, tarde } = q, vis = visivel(), lugar = m.sala && !m.rua ? (m.galeria ? 'caverna' : 'sala') : null, piscar = k => q.calmo ? 1 : 0.93 + 0.07 * Math.sin(tempo * 2.6 + k); P.tempo.value = q.calmo ? 0 : tempo;
  // sol: anda com a hora; a noite, o luar vem sempre do mesmo lado
  const dx = lugar ? 0.35 : sol(q.hora).dx, g = 34 / (P.q.sombra || 1024) * 4, r = Math.max(15, (vis[2] - vis[0]) * 0.62), sx = Math.round(V.x / g) * g, sz = Math.round((V.z - 2) / g) * g; P.sol.position.set(sx - dx * 17 - 1.5, 22, sz + 10); P.sol.target.position.set(sx, 0, sz); const sc = P.sol.shadow.camera; if (sc.right !== r) { Object.assign(sc, { left: -r, right: r, top: r * 1.25, bottom: -r * 1.1, near: 1, far: 70 }); sc.updateProjectionMatrix(); }
  ambiente(noite, tarde, lugar); uLuz.foco.value.set(q.eu.x / T, q.eu.y / T, COR_VIVA.raio, lugar ? COR_VIVA.sala : COR_VIVA.dia + (COR_VIVA.noite - COR_VIVA.dia) * noite); uLuz.relevo.value = q.leve || P.nivel > 1 ? 0 : 1; uLuz.luzForca.value = lugar ? 0.8 : 0.1 + 1.05 * noite;
  for (const mt of acesos) mt.emissiveIntensity = (mt.userData.base || 0) + (lugar ? 0.5 : noite) * (mt.userData.forca || 1.15);
  const [vr, mr] = lugar ? [[1, 1, 1], [0, 0, 0]] : corDaRegiao(q.regiao, m.id, tempo), [hv] = lugar ? [[1, 1, 1]] : corDaHora(q.hora), quente = tarde * 0.3; lugarDaCor(q, lugar, noite); cor.mult(vr.map((v, i) => (1 - (1 - v) * 0.5 - (1 - Math.min(1, hv[i] / Math.max(...hv))) * quente) * V.sente.luz[i])); cor.soma(mr.map((v, i) => (v * 0.5 + V.sente.sombra[i]) / 255 * 0.8));
  // q.prazo (0.29.0): com a tela de entrada na frente, o lugar é preparado em fatias. Devolve true só quando o quadro saiu inteiro; o que já foi feito fica guardado para a próxima fatia
  const passou = () => q.prazo && performance.now() > q.prazo; if (!passoDoChao(vis, tempo, q.prazo) || passou()) return false; objetos(m, vis, tempo); if (passou()) return false; mexe(tempo); comecaFiguras(); luzes.limpa(); papel.novoQuadro();
  const luz = (x, y, raio, c, f) => { x /= T; y /= T; if (x > vis[0] - 6 && x < vis[2] + 6 && y > vis[1] - 6 && y < vis[3] + 6) luzes.poe(x, y, raio / T, c, f); };
  // as criaturas: o clarão delas no chão e os pontos de luz do corpo, na cor cheia
  const antes = ACENDE.fn; ACENDE.fn = (b, X, Y, v, esp, s) => { const c = corDoHalo(b, v); if (c) luz(X, papel.pe, 34, corDe(c), 0.34 * (0.25 + noite)); if (noite > 0.05 && s && s.width === TAM) { const p = pontosDeLuz(b, v, s), n = s.width / 2; papel.save(); papel.globalCompositeOperation = 'lighter'; papel.globalAlpha = 0.75 * noite; papel.translate(X, Y); if (esp) papel.scale(-1, 1); papel.drawImage(p, -n / 2, -n + PES / 2, n, n); papel.restore(); } };
  // objetos do mapa: contato com o chão, luz e efeito solto
  for (const o of V.fixos) { if (o.x < vis[0] || o.x > vis[2] || o.z < vis[1] || o.z > vis[3] + 2) continue; if (!o.liq) for (const [cx, l, r] of o.f.apoios) luzes.contato(o.x + cx, o.z - r - Math.min(0.3, l * 0.3), l * 1.08, Math.min(0.55, 0.1 + l * 0.42), 0.5, 1); if (o.f.aceso) { if (o.f.cor === undefined) o.f.cor = corDoHalo(o.nome, o.s) || undefined; if (o.f.cor) luzes.poe(o.x, o.z, 2.6, corDe(o.f.cor), 0.5 * (o.f.aceso.forca || 1) * piscar(o.n)); }
    const fx = !q.leve && AMBIENTE[EFEITO[o.nome]]; if (fx) { papel.comeca(o.pe * T + 3); fx(papel, o.x * T, o.pe * T, larg(o.s), alto(o.s), tempo, o.n); } }
  if (q.vida) { const L = [], x0 = Math.max(0, Math.floor(vis[0])), y0 = Math.max(0, Math.floor(vis[1])), x1 = Math.min(m.w - 1, Math.ceil(vis[2])), y1 = Math.min(m.h - 1, Math.ceil(vis[3])); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!m.obj[y * m.w + x]) q.vida.tile(x, y, CHAO[m.chao[y * m.w + x]], L); for (const e of L) { papel.comeca(e.y + 1); papel.drawImage(e.s, e.fx, e.fy, e.fw, e.fh, e.sx, e.sy, e.fw, e.fh); } papel.comeca(0, true); q.vida.chao(papel, 0, 0); }
  if (V.lirios.length) { const v = arte('vitoria')[0]; papel.comeca(0, true, -3.4); for (const [x, y] of V.lirios) papel.drawImage(v, x * T + 8 - larg(v) / 2, y * T + 13 - alto(v) + Math.sin(tempo * 1.2 + x), larg(v), alto(v)); }
  if (V.muro && noite > 0.03) for (const l of V.muro.userData.luzes) luz(l.x * T, l.z * T, 24, corDe(l.cor), 0.26 * noite);
  // construções
  V.vez = (V.vez || 0) + 1; for (const e of q.ents) {
    if (passou()) { ACENDE.fn = antes; papel.pula = null; papel.volume = false; return false; }
    if (e.est) {
      const { e: st, d } = e.est; let v = V.est.get(st); if (v === undefined || (v && v.userData.d !== d.q[0])) { if (v) { P.cena.remove(v); solta(v); } v = construcao(st, d, V.natal && !m.sala && q.neva); if (v) { v.userData.d = d.q[0]; P.cena.add(v); } V.est.set(st, v); } if (v) { v.userData.vez = V.vez; v.visible = true; if (st.anda) v.position.set(st.x + st.w / 2, st.sobe || 0, st.y + st.h); if (v.userData.gira) v.userData.gira.rotation.z = q.calmo ? 0.3 : -tempo * 0.55; const p = v.userData.porta; if (p) { const abre = q.aberta === st.id; p.a += ((abre ? 1 : 0) - p.a) * Math.min(1, q.dt * 13); if (abre && p.a > 0.97) p.a = 1; if (p.a < 0.01) p.a = 0; p.vao.visible = p.a > 0; if (p.folhas) for (const o of p.folhas) o.scale.x = 1 - p.a * 0.88; else p.dob.rotation.y = -p.a * 2.72; if (p.a) luz((st.x + (st.px ?? st.w / 2)) * T, (st.y + st.h) * T + 12, 46, corDe('255,190,96'), p.a * (0.5 + noite)); } }
      if (v && v.userData.apoios) { for (const [cx, l, r] of v.userData.apoios) luzes.contato(st.x + st.w / 2 + cx, st.y + st.h - r - Math.min(0.3, l * 0.3), l * 1.06, Math.min(0.6, 0.1 + l * 0.4), 0.5, 1); }
      else if (!d.chao && !e.est.parede && !d.fundo) { const solta = !st.sala && st.h * 2 >= st.w && !st.fora, L = d.q && d.q[0] ? (d.q[0].lw || d.q[0].width / 2) / T : st.w; luzes.contato(st.x + st.w / 2, st.y + st.h / 2, (solta ? Math.min(st.w, L) : st.w) / 2 + 0.05, st.h / 2 + 0.1, 0.42, solta ? 1 : 0); } if (d.luz) luz(e.est.bx + d.luz[0], e.est.pe, d.luz[2] * 1.7, corDe('255,190,96'), 0.8);
      const muro = !v && e.est.parede ? 5 : 0; papel.comeca(d.chao ? 0 : e.est.pe + (v ? 9 : muro), !!d.chao, v ? 7 : -muro); papel.pula = v ? d.q : null; papel.volume = !!v; e.desenha(papel, 0, 0); papel.pula = null; papel.volume = false; continue;
    }
    if (e.volume) { const { nome, x, w, h } = e.volume; let v = V.est.get(nome); if (!v) { v = construcao({ tipo: nome, x: x - w / 2, y: e.y / T, w, h: 0 }, { q: [e.s], sobe: -2 }); P.cena.add(v); V.est.set(nome, v); } v.userData.vez = V.vez; v.visible = true; luzes.contato(x, e.y / T - 0.2, w * 0.42, 0.7, 0.42); continue; }
    if (e.luz) { const [x, y, raio, c, f] = e.luz; luz(x, y, raio, corDe(c), f * (0.2 + 0.8 * noite)); }   // 0.25.0: a lanterna do vigia ilumina de verdade
    if (e.so2d) continue; const chao = e.y <= -1e7; papel.comeca(chao ? 0 : e.pe ?? (e.y >= 1e8 ? q.eu.y + 12 : e.y), chao, e.alto || 0); if (e.fw) papel.drawImage(e.s, e.fx, e.fy, e.fw, e.fh, e.sx, e.sy, e.fw, e.fh); else if (e.s) papel.drawImage(e.s, e.sx, e.sy, larg(e.s), alto(e.s)); else e.desenha(papel, 0, 0);
  }
  for (const v of V.est.values()) if (v) v.visible = v.userData.vez === V.vez; ACENDE.fn = antes;
  if (noite > 0.03 || lugar) { for (const [x, y, raio, c, pe] of fontesDeLuz(m, q.S, tempo, vis)) luz(x, pe ?? y, raio * 1.75, corDe(c), 0.85 * piscar(x)); if (!m.sala) for (const l of lampadasAcesas(m, q.constr, tempo, q.calmo)) { if (l.x / T < vis[0] || l.x / T > vis[2] || l.z / T < vis[1] || l.z / T > vis[3] + 3) continue; papel.comeca(l.z + 7, false, 5); papel.globalCompositeOperation = 'lighter'; papel.fillStyle = `rgba(${l.cor},${(noite * l.k).toFixed(2)})`; papel.fillRect(l.x, l.y, 2, 2); papel.fillStyle = `rgba(${l.cor},${(noite * l.k * 0.28).toFixed(2)})`; papel.fillRect(l.x - 1, l.y - 1, 4, 4); if (l.i % 3 === 0) luz(l.x, l.z + 6, 22, corDe(l.cor), 0.3 * l.k); } }
  farol(m, q, noite, tempo); ar(q, vis, lugar, noite); fechaFiguras(); luzes.pinta(V.x, V.z - 3);
  if (q.prazo && V.compila !== 2) { if (!V.compila) { V.compila = 1; const fim = () => { V.compila = 2; }; P.R.compileAsync(P.cena, P.cam).then(fim, fim); } return false; }   // os sombreadores são montados pela placa sem parar a página
  const sm = P.R.shadowMap; sm.autoUpdate = false; sm.needsUpdate = !(V.quadro = (V.quadro || 0) + 1 & 1); mostra(); return true;   // a sombra é refeita um quadro sim, um não
}
// a cor do lugar: passa de uma região para a outra aos poucos; onde a Fagulha ainda não voltou, a cor dorme ao longe
const NEUTRO = { luz: [1, 1, 1], sombra: [0, 0, 0], ar: '#ffe9c0', sobe: 0.1, nuvem: 0 };
function lugarDaCor(q, lugar, noite) {
  const id = q.regiao && q.regiao.id || q.regiao, s = lugar ? NEUTRO : SENTIMENTO[id] || NEUTRO, k = V.sente && V.sente.m === q.m ? Math.min(1, q.dt * 1.2) : 1, c = new THREE.Color(s.ar), alvo = [...s.luz, ...s.sombra, c.r, c.g, c.b, s.sobe, s.nuvem], a = V.sente ? V.sente.v : alvo.slice(); for (let i = 0; i < alvo.length; i++) a[i] += (alvo[i] - a[i]) * k;
  V.sente = { m: q.m, v: a, luz: a.slice(0, 3), sombra: a.slice(3, 6), ar: a.slice(6, 9), sobe: a[9] }; uLuz.nuvem.value = a[10] * (1 - 0.7 * noite);
  if (lugar || !q.dorme) { V.onda = { id: null, t: 9 }; return; } const f = uLuz.foco.value, dorme = q.dorme(id); if (V.onda && V.onda.id === id && V.onda.dorme && !dorme) V.onda = { id, t: 0, dorme: false }; else if (!V.onda || V.onda.id !== id) V.onda = { id, t: 9, dorme }; V.onda.dorme = dorme; V.onda.t += q.dt / ADORMECIDA.onda;
  V.dorme = (V.dorme ?? (dorme ? 1 : 0)) + ((dorme || V.onda.t < 1 ? 1 : 0) - (V.dorme ?? 0)) * (dorme || V.onda.t < 1 || V.onda.t > 8 ? Math.min(1, q.dt * 1.2) : 1); f.w += ADORMECIDA.calma * V.dorme; if (V.onda.t < 1) { const o = V.onda.t; f.z += (ADORMECIDA.alcance - f.z) * o * o; f.w = Math.min(0.9, f.w + 0.35 * Math.sin(Math.min(1, o * 4) * Math.PI / 2)); }
}
// o ar: poucos pontos de luz fora de foco entre a câmera e o chão. Os de cima passam mais depressa que o mapa, e é isso que dá a distância
function ar(q, vis, lugar, noite) {
  let p = V.ar; if (!p) { const n = AR3.pontos, g = new THREE.BufferGeometry(), a = new Float32Array(n * 3); g.setAttribute('position', new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('n', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => i), 1));
    p = V.ar = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { t: P.tempo, cor: { value: new THREE.Color() }, f: { value: 0 }, px: { value: 1 } }, vertexShader: 'attribute float n; uniform float t, px; varying float a, b; void main(){ vec4 q=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; b=smoothstep(3.,8.,position.y); a=(.35+.65*abs(sin(t*(.5+fract(n*.37))+n*2.1)))*mix(1.,.3,b)*smoothstep(0.,.7,position.y)*(1.-smoothstep(8.,9.5,position.y)); gl_PointSize=px*mix(3.,17.,b); }', fragmentShader: 'uniform vec3 cor; uniform float f; varying float a, b; void main(){ float d=length(gl_PointCoord-.5)*2.; float k=mix(exp(-d*d*4.),1.-smoothstep(.72,1.,d),b*.8); if(k<.02) discard; gl_FragColor=vec4(cor*a*f*k,1.); }' })); p.frustumCulled = false; p.renderOrder = 9; P.cena.add(p); }
  p.visible = !lugar && !q.calmo && !q.leve && P.nivel < 3; if (!p.visible) return; const a = p.geometry.attributes.position, L = 22, F = 34, x0 = V.x - L / 2, z0 = V.z - F / 2 - 2, volta = (v, n) => ((v % n) + n) % n, t = q.tempo; for (let i = 0; i < a.count; i++) { const h = k => { const s = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return s - Math.floor(s); }; a.setXYZ(i, x0 + volta(h(1) * L + t * (0.18 + 0.3 * h(4)) + Math.sin(t * 0.5 + i) * 0.4 - x0, L), volta(h(2) * 9.5 + t * V.sente.sobe * (0.5 + h(5)), 9.5), z0 + volta(h(3) * F + Math.sin(t * 0.3 + i * 2) * 0.4 - z0, F)); }
  a.needsUpdate = true; const u = p.material.uniforms; u.cor.value.setRGB(...V.sente.ar); u.f.value = AR3.brilho * (0.55 + 0.75 * noite); u.px.value = P.h * P.d / 844 * 1.6;
}
// o feixe do farol: duas lâminas de luz que giram na altura da lanterna, e o clarão que passa no chão
function farol(m, q, noite, tempo) {
  let f = V.feixe; if (!f) { const g = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0).rotateX(-Math.PI / 2), t = new THREE.CanvasTexture(cone(F.cor, 0.1, 0)); t.colorSpace = THREE.SRGBColorSpace; const mt = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); f = V.feixe = new THREE.Group(); for (let k = 0; k < 2; k++) { const o = new THREE.Mesh(g, mt); o.rotation.y = k * Math.PI; f.add(o); } f.mt = mt; P.cena.add(f); }
  const e = !m.sala && noite > 0.05 && m.estruturas.find(k => k.tipo === 'farol'); f.visible = !!e; if (!e) return; const a = q.calmo ? 0.5 : tempo / F.volta * Math.PI * 2, x = e.x + e.w / 2, z = e.y + e.h - 1.9, L = F.longe / T * 1.5; f.position.set(x, 8.1, z); f.rotation.y = -a; f.children.forEach(o => o.scale.set(L, 1, F.largo / T * 1.3)); f.mt.opacity = 0.5 * noite; for (const s of [0, Math.PI]) for (const [d, r, k] of [[5, 3, 0.35], [9, 4.4, 0.5], [13, 5.4, 0.35]]) luzes.poe(x + Math.cos(a + s) * d, z + Math.sin(a + s) * d, r, corDe(F.cor), k);
}
// o aparelho não dá conta: desce um degrau de qualidade. Devolve true quando já está no mais leve
export function medir(ms) { if (ms > 250) return P.nivel === QUALIDADE.length - 1; V.ms = V.ms * 0.96 + Math.min(80, ms) * 0.04; if (++V.cont > 110 && V.ms > 21 && P.nivel < QUALIDADE.length - 1) { qualidade(P.nivel + 1); V.cont = 0; V.ms = 16; } return P.nivel === QUALIDADE.length - 1; }
export const esconder = v => { if (P.cv) P.cv.style.visibility = v ? 'hidden' : 'visible'; };
