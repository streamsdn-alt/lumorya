// Clãs na tela (0.17.0): a Magna funda e cuida do clã, o Cássio mostra o ranking. Quem decide é o servidor (server/clas.js).
import { J, faixa } from './jogo.js';
import { O, pede, chamarPergunta } from './online.js';
import { el, botao, chaves } from './ui.js';
import { avisar } from './hud.js';
import { janela } from './lojas.js';
import { tocar } from './audio.js';
import { conversar } from './conversa.js';
import { boneco, abrirPerfil } from './perfil.js';
import { escolher } from './batalha/fluxo.js';
import { CLA, PAPEL, FEITOS } from '../content/cla.js';
import { MOEDA } from '../content/regras.js';

export const meuCla = () => (O.conta && O.cla) || null;
const guarda = c => { O.cla = c ? { id: c.id, nome: c.nome, papel: c.papel } : null; return c; }, curto = n => n.split('#')[0];
export function chegouCla(m) {
  guarda(m.cla); if (!m.dizer) return; const diz = () => { if (J.modo === 'batalha') return setTimeout(diz, 700); if (!O.jogando) return; tocar('aviso', { vol: 0.7 }); faixa(...m.dizer); }; diz();
}
export const conviteDeCla = m => chamarPergunta(`${curto(m.de.nome)} chamou você para o clã ${m.nome}.`, 'Entrar', async () => { const r = await pede('cla.responder', { de: m.de.id, aceitar: true }); if (r.ok) { guarda(r.cla); tocar('conquista', { vol: 0.7 }); faixa(m.nome, 'Agora você é do clã'); } else faixa('Clã', r.motivo); }, () => pede('cla.responder', { de: m.de.id, aceitar: false }));
// uma linha de escrever, com o botão ao lado
function escrita(dica, max, verbo, fazer) {
  const f = el('form', 'claCampo'), i = Object.assign(el('input'), { type: 'text', maxLength: max, placeholder: dica, autocomplete: 'off' }), b = botao(verbo, null, 'pri'); i.setAttribute('aria-label', dica); b.type = 'submit'; b.onclick = null; i.onkeydown = e => e.stopPropagation();
  f.onsubmit = async e => { e.preventDefault(); if (!i.value.trim() || b.disabled) return; b.disabled = true; await fazer(i.value.trim(), i); b.disabled = false; }; f.append(i, b); return f;
}
// ---------- Magna: fundar e gerenciar ----------
export async function falarDoCla(p) {
  if (!O.conta) return conversar(p, ['Clã é para quem joga com internet. Entre na sua conta e volte aqui.']);
  const r = await pede('cla.ver'); if (!r.ok) return conversar(p, [r.motivo]); if (guarda(r.cla)) return gerenciar(r.cla);
  const falta = CLA.preco - (J.jogador.caixotas || 0), diz = `Eu guardo o livro dos clãs. Fundar um custa ${MOEDA.texto(CLA.preco)}.`;
  if (falta > 0) return conversar(p, [diz, `Ainda faltam ${MOEDA.texto(falta)} para você. Se alguém convidar, entrar é de graça.`]);
  if (await conversar(p, [diz], ['Fundar um clã', 'Agora não']) !== 0) return;
  const c = await janela('Fundar um clã', 'cla', (c, b, fecha) => { const nota = el('p', 'nota', `De 3 a 16 letras. Custa ${MOEDA.texto(CLA.preco)}.`); c.append(escrita('Nome do clã', 16, 'Fundar', async nome => { const q = await pede('cla.criar', { nome }); if (!q.ok) { nota.textContent = q.motivo; nota.classList.add('ruim'); return; } fecha(q.cla); }), nota); b.append(botao('Voltar', () => fecha(null))); });
  if (!c) return; guarda(c); if (J.aoMudar) J.aoMudar(); tocar('conquista'); await conversar(p, [{ txt: `Está escrito: ${c.nome}! Agora chame a sua gente.`, cara: 'feliz' }]); return gerenciar(c);
}
async function gerenciar(c) {
  while (c) {
    const manda = c.papel !== 'membro', eu = O.conta.id, v = await janela(c.nome, 'cla', (x, b, fecha) => {
      const L = el('div', 'claGente'); for (const p of c.gente) { const q = botao('', () => fecha(p), p.on ? '' : 'fora'), t = el('span', 't'); t.append(el('b', '', p.id === eu ? 'Você' : curto(p.nome)), el('i', p.papel, `${PAPEL[p.papel]} · ${p.pontos} pt`)); q.append(boneco(p.aparencia), t); L.append(q); }
      x.append(el('p', 'nota', `${c.gente.length} de ${CLA.max} · ${c.gente.filter(p => p.on).length} jogando agora`), L);
      if (manda && c.gente.length < CLA.max) x.append(escrita('Nick da pessoa', 21, 'Convidar', async (nome, i) => { const r = await pede('cla.convidar', { nome }); avisar(r.ok ? `Convite enviado para ${r.nome}` : r.motivo, r.ok ? 'pessoas' : 'exclama', r.ok ? '#4cc356' : '#ffc93c'); if (r.ok) i.value = ''; }));
      b.append(botao('Sair do clã', () => fecha('sair')), botao('Fechar', () => fecha(null), 'pri'));
    });
    if (!v) return; let r;
    if (v === 'sair') { const so = c.gente.length === 1; if (await escolher(so ? `Só tem você. Sair acaba com o clã ${c.nome}, e o ouro não volta.` : c.papel === 'lider' ? `Sair do clã? ${curto(c.gente.find(p => p.id !== eu).nome)} passa a liderar.` : 'Sair do clã?', [{ txt: so ? 'Acabar com o clã' : 'Sair' }]) !== 0) { c = (await pede('cla.ver')).cla; continue; } r = await pede('cla.sair'); }
    else if (v.id === eu) continue; else {
      const lider = c.papel === 'lider', o = [['Ver o perfil', () => abrirPerfil(v.id)]];
      if (lider) o.push(v.papel === 'vice' ? ['Tirar de vice-líder', () => pede('cla.papel', { id: v.id, papel: 'membro' })] : ['Tornar vice-líder', () => pede('cla.papel', { id: v.id, papel: 'vice' })], ['Passar a liderança', async () => await escolher(`${curto(v.nome)} passa a liderar ${c.nome}?`, [{ txt: 'Passar a liderança' }]) === 0 ? pede('cla.passar', { id: v.id }) : null]);
      if (lider || c.papel === 'vice' && v.papel === 'membro') o.push(['Tirar do clã', async () => await escolher(`Tirar ${curto(v.nome)} do clã?`, [{ txt: 'Tirar' }]) === 0 ? pede('cla.tirar', { id: v.id }) : null]);
      const i = await escolher(`${curto(v.nome)} · ${PAPEL[v.papel]}`, o.map(([txt]) => ({ txt }))); if (i != null) r = await o[i][1]();
    }
    if (r && !r.ok) avisar(r.motivo, 'exclama', '#ffc93c'); if (!r || !r.ok) r = await pede('cla.ver'); c = guarda(r.ok ? r.cla : null);
  }
}
// ---------- Cássio: o ranking ----------
let qual = 'semana';
export async function rankingDeClas(p) {
  if (!O.conta) return conversar(p, ['O placar dos clãs é para quem joga com internet.']); const r = await pede('cla.ranking'); if (!r.ok) return conversar(p, [r.motivo]);
  return janela('Ranking dos clãs', 'cla', (c, b, fecha) => {
    const pinta = () => {
      c.textContent = ''; const L = el('ol', 'podio claRank'); c.append(chaves([['semana', 'Semana', 'relogio'], ['geral', 'Geral', 'trofeu']], qual, v => { qual = v; pinta(); }));
      for (const x of r[qual]) { const i = el('li', x.eu ? 'eu' : ''), t = el('div'); t.append(el('b', '', x.nome), el('i', '', `${x.lider} · ${x.gente} ${x.gente === 1 ? 'pessoa' : 'pessoas'}`), el('i', '', Object.keys(FEITOS).filter(k => x.f[k]).map(k => `${x.f[k]} ${FEITOS[k][x.f[k] === 1 ? 0 : 1]}`).join(' · '))); i.append(el('em', 'l' + x.lugar, String(x.lugar)), t, el('span', '', `${x.v} pt`)); L.append(i); }
      c.append(r[qual].length ? L : el('p', 'nota vazio', qual === 'semana' ? 'Ninguém pontuou nesta semana ainda.' : 'Nenhum clã pontuou ainda.'));
    }; pinta(); b.append(botao('Como pontuar', () => fecha('como')), botao('Fechar', () => fecha(), 'pri'));
  }).then(v => v === 'como' ? conversar(p, ['Duelo vencido vale 1 ponto. Caçada em grupo vale 2, e a Vigília, 3.', 'Vencer a Disputa do Farol vale 10. Duelo dentro do clã não conta, e contra a mesma pessoa contam 3 por dia.']).then(() => rankingDeClas(p)) : null);
}
