// Pontos de interesse do mapa: baús, fogueiras, a fenda da Yurzo e o Cavaleiro das Cinzas. Desenho e conversa.
// Os bosses, os baús do dia e o mercador mudam de lugar: ficam em vivo.js.
import { tocar } from '../audio.js';
import { J, faixa } from '../jogo.js';
import { painel, iniciarDesafio, iniciarBatalha } from '../batalha/fluxo.js';
import { diaReal, cavaleiroHoje } from '../../engine/jogador.js';
import { regiaoAberta } from '../../content/desafios.js';
import * as CAV from '../sprites/cavaleiro-dados.js';
import { infla } from '../sprites/infla.js';
import { arte, larg, alto, pinta } from './arte.js';
import { fogueira } from './moveis.js';
import { CAVALEIRO } from '../../content/segredos.js';
import { entidadesDoVivo, pontoVivoPerto, rotuloVivo, usarPontoVivo } from './vivo.js';
import { entidadesDosCaminhos, caminhoPerto, rotuloDoCaminho, usarCaminho } from './caminhos.js';
import { debaixoDagua, entidadesDosLugares, lugarPerto, rotuloDoLugar, usarLugar } from './lugares.js';
import { entidadesDaExploracao, exploracaoPerto, rotuloDaExploracao, usarExploracao } from './exploracao.js';

const T = 16;
let S = null;
function sprites() {
  if (S) return S;
  // Cavaleiro das Cinzas (1.24): caveira de capuz numa moto de rocha vulcânica, da folha assada por tools/repaginada/cavaleiro.py
  const cru = infla(Uint8Array.from(atob(CAV.Z), c => c.charCodeAt(0)), CAV.LARG * 2 * CAV.ALT), cores = CAV.PAL.match(/../g).map(h => parseInt(h, 16));
  const recorte = (x0, y0, w, h) => { const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), d = new ImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = cru[(y + y0) * CAV.LARG * 2 + x + x0], k = (y * w + x) * 4; if (i) { for (let c = 0; c < 3; c++) d.data[k + c] = cores[(i - 1) * 3 + c]; d.data[k + 3] = 255; } } cv.getContext('2d').putImageData(d, 0, 0); return cv; };
  return S = { fog: fogueira(), bau: [arte('bau_fechado')[0], arte('bau_aberto')[0]], fenda: arte('fenda')[0], cav: [recorte(0, 0, CAV.LARG, CAV.ALT), recorte(CAV.LARG, 0, CAV.LARG, CAV.ALT)], cavRosto: recorte(14, 0, 64, 64) };
}
// o ponto existe agora para este jogador?
export function ativo(p, jog = J.jogador, dia = diaReal()) {
  if (p.tipo === 'cavaleiro') return jog.cavaleiro !== dia && cavaleiroHoje(jog, dia) === p.def.regiao;
  return true;
}
export function entidadesDosPontos(m, tempo) {
  const s = sprites(), jog = J.jogador, dia = diaReal(), out = [];
  for (const p of m.pontos) {
    if (!ativo(p, jog, dia)) continue;
    const x = p.x * T, y = p.y * T;
    if (p.tipo === 'bau') { if (debaixoDagua(m, p)) continue; const im = s.bau[jog.baus[p.id] ? 1 : 0]; out.push({ y, desenha: (c, ox, oy) => pinta(c, im, Math.round(x + ox - larg(im) / 2), Math.round(y + oy - alto(im) + 2)) }); }
    else if (p.tipo === 'descanso') { const im = s.fog[Math.floor(tempo * 9) % s.fog.length]; out.push({ y, desenha: (c, ox, oy) => pinta(c, im, Math.round(x + ox - larg(im) / 2), Math.round(y + oy - alto(im) + 3)) }); }
    else if (p.tipo === 'fenda') out.push({ y, desenha: (c, ox, oy) => { const X = Math.round(x + ox), Y = Math.round(y + oy), k = 0.5 + 0.5 * Math.sin(tempo * 2.2); pinta(c, s.fenda, X - larg(s.fenda) / 2, Y - alto(s.fenda) + 2); c.fillStyle = `rgba(255,110,40,${(0.16 + k * 0.2).toFixed(2)})`; c.beginPath(); c.ellipse(X, Y - 2, 8, 4 + k * 2, 0, 0, 7); c.fill(); for (let i = 0; i < 3; i++) { const f = (tempo * 0.5 + i / 3) % 1; c.fillStyle = `rgba(255,170,70,${(1 - f).toFixed(2)})`; c.fillRect(X - 5 + i * 5 + Math.round(Math.sin(f * 6 + i) * 2), Math.round(Y - 3 - f * 15), 1, 1); } } });
    else if (p.tipo === 'cavaleiro') { const im = s.cav[Math.floor(tempo * 6) % 2]; out.push({ y, desenha: (c, ox, oy) => { c.fillStyle = 'rgba(20,10,40,.25)'; c.fillRect(Math.round(x + ox) - 17, Math.round(y + oy) - 2, 36, 4); c.drawImage(im, Math.round(x + ox) - CAV.LARG / 4, Math.round(y + oy) - CAV.ALT / 2 + 1, CAV.LARG / 2, CAV.ALT / 2); } }); }
  }
  return out.concat(entidadesDoVivo(tempo), entidadesDosCaminhos(m, tempo), entidadesDaExploracao(m, tempo), entidadesDosLugares(m, tempo));   // bosses, baús do dia e mercador: vêm da Sessao, não do mapa. Pontos de exploração (1.13): saem do mapa, sem mexer nele
}
export const pontoPerto = (m, eu) => m.pontos.find(p => Math.hypot(p.x * T - eu.x, p.y * T - 6 - eu.y) < 26 && ativo(p) && !(p.tipo === 'bau' && (J.jogador.baus[p.id] || debaixoDagua(m, p)))) || pontoVivoPerto(eu) || exploracaoPerto(m, eu) || lugarPerto(m, eu) || caminhoPerto(m, eu);
export const rotuloDoPonto = p => rotuloDoLugar(p) || rotuloDoCaminho(p) || rotuloVivo(p) || rotuloDaExploracao(p) || ({ bau: 'Abrir', fenda: 'Entrar', cavaleiro: 'Desafiar', descanso: 'Descansar' })[p.tipo];
const acordado = () => J.jogador.time.some(m => m.hp > 0);

export async function usarPonto(p) {
  if (rotuloDoLugar(p)) return usarLugar(p);
  if (rotuloDoCaminho(p)) return usarCaminho(p);
  if (rotuloVivo(p)) return usarPontoVivo(p);
  if (rotuloDaExploracao(p)) return usarExploracao(p);
  if (p.tipo === 'bau') { const r = await J.pedir('abrirBau', [p.id]); if (J.aoMudar) J.aoMudar(); return painel('Baú', r.ok ? r.linhas : [r.motivo]); }
  if (p.tipo === 'descanso') { const r = await J.pedir('curar', []); if (J.aoMudar) J.aoMudar(); return faixa('Fogueira', r.ok ? 'Metade da vida de volta' : r.motivo); }
  if (!acordado()) return painel('Sem criatura', ['Cure o time na Enfermaria antes de se arriscar.']);
  if (p.tipo === 'fenda') {
    if (J.jogador.passagem === diaReal()) return painel('Fenda no vulcão', ['Você já entrou hoje. O calor ainda não baixou; volte amanhã.']);
    if (await painel('Fenda no vulcão', ['Uma passagem estreita entre as rochas. Lá dentro, algo tilinta como metal.'], ['Entrar', 'Deixar']) !== 0) return;
    const r = await J.pedir('fenda', []); if (J.aoMudar) J.aoMudar();
    if (!r.ok) return painel('Fenda no vulcão', [r.motivo]);
    if (r.vazia) return painel('Fenda no vulcão', ['Só brasas e silêncio. O que mora aqui não quis aparecer hoje.']);
    return iniciarBatalha(null, r);
  }
  if (p.tipo === 'cavaleiro') {
    tocar('motor', { vol: 0.8 });
    if (await painel('???', ['Um motor ronca baixo. A caveira vira o rosto para você, sem dizer nada.', 'Parece um convite.'], ['Aceitar', 'Recuar']) !== 0) return;
    const f = await iniciarDesafio('cavaleiro', [], { nome: CAVALEIRO.nome, fala: CAVALEIRO.entrada, cor: '#ff7a2e', imagem: sprites().cavRosto }); if (!f) return;
    if (f.cavaleiro) { J.modo = 'conversa'; tocar('motor', { tom: 1.3 }); await painel(CAVALEIRO.nome, ['A caveira inclina a cabeça, acelera e some numa trilha de cinzas.']); }
    faixa('O Cavaleiro partiu', 'Ele não fica duas vezes no mesmo dia');
  }
}
