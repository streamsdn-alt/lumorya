// Pontos de interesse do mapa: baús e fogueiras. Desenho e conversa.
// Os bosses, os baús do dia e o mercador mudam de lugar: ficam em vivo.js.
import { tocar } from '../audio.js';
import { J, faixa } from '../jogo.js';
import { painel } from '../batalha/fluxo.js';
import { arte, larg, alto, pinta } from './arte.js';
import { fogueira } from './moveis.js';
import { entidadesDoVivo, pontoVivoPerto, rotuloVivo, usarPontoVivo } from './vivo.js';
import { entidadesDosCaminhos, caminhoPerto, rotuloDoCaminho, usarCaminho } from './caminhos.js';
import { abrirLoja } from '../comercio.js';
import { abrirOficina } from '../oficina.js';
import { debaixoDagua, entidadesDosLugares, lugarPerto, rotuloDoLugar, usarLugar } from './lugares.js';
import { entidadesDaExploracao, exploracaoPerto, rotuloDaExploracao, usarExploracao } from './exploracao.js';

const T = 16;
let S = null;
function sprites() {
  if (S) return S;
  return S = { fog: fogueira(), bau: [arte('bau_fechado')[0], arte('bau_aberto')[0]] };
}
export function entidadesDosPontos(m, tempo) {
  const s = sprites(), jog = J.jogador , out = [];
  for (const p of m.pontos) {
    const x = p.x * T, y = p.y * T;
    if (p.tipo === 'bau') { if (debaixoDagua(m, p)) continue; const im = s.bau[jog.baus[p.id] ? 1 : 0]; out.push({ y, desenha: (c, ox, oy) => pinta(c, im, Math.round(x + ox - larg(im) / 2), Math.round(y + oy - alto(im) + 2)) }); }
    else if (p.tipo === 'descanso') { const im = s.fog[Math.floor(tempo * 9) % s.fog.length]; out.push({ y, desenha: (c, ox, oy) => pinta(c, im, Math.round(x + ox - larg(im) / 2), Math.round(y + oy - alto(im) + 3)) }); }
  }
  return out.concat(entidadesDoVivo(tempo), entidadesDosCaminhos(m, tempo), entidadesDaExploracao(m, tempo), entidadesDosLugares(m, tempo));   // bosses, baús do dia e mercador: vêm da Sessao, não do mapa. Pontos de exploração (1.13): saem do mapa, sem mexer nele
}
export const pontoPerto = (m, eu) => m.pontos.find(p => Math.hypot(p.x * T - eu.x, p.y * T - 6 - eu.y) < 26 && !(p.tipo === 'bau' && (J.jogador.baus[p.id] || debaixoDagua(m, p)))) || (m.servicos || []).find(p => Math.abs(p.x * T - eu.x) < 24 && eu.y > p.y * T - 16 && eu.y < p.y * T + 26) || pontoVivoPerto(eu) || exploracaoPerto(m, eu) || lugarPerto(m, eu) || caminhoPerto(m, eu);
const DO_SERVICO = { descanso: 'Descansar', loja: 'Comprar', oficina: 'Melhorar' };
export const rotuloDoPonto = p => (p.tipo === 'servico' && DO_SERVICO[p.servico]) || rotuloDoLugar(p) || rotuloDoCaminho(p) || rotuloVivo(p) || rotuloDaExploracao(p) || ({ bau: 'Abrir', descanso: 'Descansar' })[p.tipo];

export async function usarPonto(p) {
  if (p.tipo === 'servico') { if (p.servico === 'loja') return abrirLoja(p.nome); if (p.servico === 'oficina') return abrirOficina('Forja'); const r = await J.pedir('curar', []); if (J.aoMudar) J.aoMudar(); return faixa(p.nome, r.ok ? 'Time descansado' : r.motivo); }
  if (rotuloDoLugar(p)) return usarLugar(p);
  if (rotuloDoCaminho(p)) return usarCaminho(p);
  if (rotuloVivo(p)) return usarPontoVivo(p);
  if (rotuloDaExploracao(p)) return usarExploracao(p);
  if (p.tipo === 'bau') { const r = await J.pedir('abrirBau', [p.id]); if (J.aoMudar) J.aoMudar(); return painel('Baú', r.ok ? r.linhas : [r.motivo]); }
  if (p.tipo === 'descanso') { const r = await J.pedir('curar', []); if (J.aoMudar) J.aoMudar(); return faixa('Fogueira', r.ok ? 'Metade da vida de volta' : r.motivo); }
}
