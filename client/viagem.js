// A travessia no Vaga-lume, vista de cima, no próprio mar das quatro terras: o barco se afasta de uma, a tela escurece e ele chega na outra.
// Quem decide se o barco sai é a Sessao (pedido `navegar`); aqui é só a cena. Um toque pula.
import { J, $, faixa } from './jogo.js';
import { tocar } from './audio.js';
import { zerarVivo } from './mundo/vivo.js';
import { conversar } from './conversa.js';
import { arte, larg, alto, pinta } from './mundo/arte.js';
import { ROTAS, DESTINOS } from '../content/porto.js';
import { el } from './ui.js';
import { escolher } from './batalha/fluxo.js';
import { BATALHAS } from './pinturas-dados.js';
import { MAPAS, REGIAO, REGIOES } from '../content/regioes.js';
import { calmo } from './batalha/efeitos.js';

const T = 16, VAI = 2.6, VEM = 2.8, VEU = 0.45; let V = null;
export const emViagem = () => !!V;
// a conexão caiu no meio da cena: o barco some e a tela volta ao normal (o servidor já sabe em que ilha a pessoa está)
export function abortarViagem() { if (!V) return; V = J.viagem = null; $('#app').classList.remove('viajando'); if (J.modo === 'viagem') J.modo = 'mundo'; }
export function pularViagem() { if (V && V.t > 0.5) V.t = Math.max(V.t, V.parte ? VEM - VEU : VAI - VEU); }
// 0.24.0: o Seu Quirino leva a qualquer uma das outras três terras. Cada escolha mostra a pintura do lugar, os níveis e o que há lá
function cartao(id, topo) {
  const D = DESTINOS[id], b = el('div', 'destino'), im = Object.assign(new Image(), { src: 'data:image/webp;base64,' + BATALHAS[D.pinta], alt: '' }), t = el('span', 't'), min = (REGIOES.filter(r => r.mapa === id && r.niveis).map(r => r.niveis[0]).sort((x, y) => x - y)[0]) || 0;
  t.append(el('b', '', D.nome), el('i', min > topo + 5 ? 'forte' : '', min > topo + 5 ? D.faixa + ' · forte demais para o seu time' : D.faixa), el('span', '', D.diz)); b.append(im, t); return b;
}
export async function embarcar(p) {
  const aqui = J.jogador.mapa, topo = Math.max(1, ...J.jogador.time.map(m => m.lv)), ids = Object.keys(DESTINOS).filter(id => id !== aqui);
  if (await conversar(p, [aqui === 'ilha1' ? 'O Vaga-lume está pronto, e o mar também.' : 'Eu disse que esperava, não disse?'], ['Escolher o destino', 'Agora não']) !== 0) return;
  const i = await escolher('Para onde vamos?', ids.map(id => ({ no: cartao(id, topo) }))); if (i == null) return; return viajar(p, ids[i]);
}
async function viajar(p, destino) {
  const de = J.jogador.mapa, r = await J.pedir('navegar', [destino]); if (!r.ok) return conversar(p, [r.motivo]);
  tocar('golpe_agua', { vol: 0.6 }); J.rota = null; J.eu.andando = false; J.selvagens = []; $('#acao').hidden = true; $('#app').classList.add('viajando'); J.modo = 'viagem';
  const cena = parte => new Promise(fim => { V = J.viagem = { t: 0, parte, rota: ROTAS[parte ? r.mapa : de], fim, quieto: calmo() }; });
  await cena(0); zerarVivo(); J.chegar(r.x * T, r.y * T); await cena(1);
  V = J.viagem = null; $('#app').classList.remove('viajando'); J.chegar(r.x * T, r.y * T); J.eu.dir = r.mapa === 'ilha1' ? 0 : 3; J.carencia = 2; J.modo = 'mundo'; J.perto = undefined; J.vivoJa = J.selvagensJa = true;
  faixa(r.nome, r.primeira ? 'Terra nova à vista!' : REGIAO[MAPAS[r.mapa].cidade].nome); J.faixaT = 4; if (J.aoMudar) J.aoMudar();
}
// onde o barco está agora, em pontos do mapa, e para onde a câmera olha
export function passoViagem(dt) {
  if (!V) return null; V.t += dt; const D = V.parte ? VEM : VAI, k = Math.min(1, V.t / D), q = V.parte ? 1 - Math.pow(1 - k, 2) : k * k, R = V.rota, u = V.parte ? 1 - q : q;
  V.x = (R.x + R.dx * u) * T; V.y = (R.y + (R.dy || 0) * u) * T; V.vel = V.parte ? 1 - k : k; if (V.t >= D) { const f = V.fim; if (f) { V.fim = null; f(); } }
  return { x: Math.round(V.x - J.vw / 2), y: Math.round(V.y - J.vh * 0.58) };
}
export function entidadeDoBarco(tempo) {
  if (!V) return []; const { x, y, parte, vel, quieto } = V;
  return [{ y, desenha: (c, ox, oy) => {
    const s = arte('vagalume')[0], w = larg(s), h = alto(s), X = Math.round(x + ox), Y = Math.round(y + oy) + (quieto ? 0 : Math.round(Math.sin(tempo * 2.2) * 2) / 2), pra = parte ? -1 : 1;
    for (let i = 0; i < 14; i++) { const f = (tempo * 0.9 + i / 14) % 1, d = w * 0.36 + f * 46 * (0.3 + vel), a = (1 - f) * 0.7 * Math.min(1, vel * 2 + 0.15); c.fillStyle = `rgba(236,248,255,${a.toFixed(2)})`; c.fillRect(Math.round(X - pra * d), Math.round(Y - 3 + (i % 2 ? 1 : -1) * (2 + f * 7)), 3 + Math.round(f * 4), 1); }   // a esteira de espuma
    c.save(); c.translate(X, 0); if (pra < 0) c.scale(-1, 1); pinta(c, s, -Math.round(w / 2), Y - h); c.restore();
  } }];
}
export const veuDaViagem = () => { if (!V) return 0; const D = V.parte ? VEM : VAI; return V.parte ? Math.max(1 - V.t / VEU, (V.t - D + VEU) / VEU, 0) : Math.max(1 - V.t / VEU, (V.t - D + VEU) / VEU, 0); };
