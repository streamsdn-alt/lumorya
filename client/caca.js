// 1.21: captura de boss depois da vitória. A Sessao decide tudo (capturarBoss, engine/caca.js); aqui é a tela: o boss cansado, as pilhas e a chance de cada uma.
import { J, $, faixa } from './jogo.js';
import { el, elIcone, retrato, quadroDoItem } from './ui.js';
import { tocar, grito } from './audio.js';
import { CACA } from '../content/segredos.js';
import { CAIXAS } from '../content/regras.js';
import { forma } from '../engine/criatura.js';
import { pedirApelido } from './companheiro.js';
import { calmo } from './batalha/efeitos.js';

const espera = ms => new Promise(r => setTimeout(r, calmo() ? ms * 0.5 : ms));
const vistas = new Set(); let aberta = false;
// abre sozinha uma vez por boss, quando o jogador está livre no mapa
export function oferecerCaca(lista) { const c = (lista || []).find(q => !vistas.has(q.id)); if (!c || aberta || J.modo !== 'mundo' || !$('#painel').hidden || !$('#fala').hidden) return; vistas.add(c.id); telaDaCaca(c); }
export function telaDaCaca(c) {
  if (aberta) return Promise.resolve(); aberta = true; J.modo = 'conversa'; J.rota = null;
  return new Promise(res => {
    const caixa = $('#painel .caixa'), P = $('#pC'), b = $('#pB'); caixa.className = 'caixa caca'; let restam = c.n, ocupado = false;
    const fechar = async (cap) => { $('#painel').hidden = true; caixa.className = 'caixa'; aberta = false; if (cap) { const m = [...J.jogador.time, ...J.jogador.armazem].find(x => x.id === cap.id); if (m) await pedirApelido(m, 'Apelido', 'Agora não'); } if (J.modo === 'conversa') J.modo = 'mundo'; J.vivoJa = true; if (J.aoMudar) J.aoMudar(); res(); };
    const palco = el('div', 'palco'), bicho = retrato({ sp: c.sp, est: c.est, shiny: c.shiny }, 128, { anima: true }), cx = el('span', 'cx'), diz = el('p', 'diz', `${c.nome} está cansado. Use uma pilha!`), nomes = el('div', 'nm'), chances = el('div', 'vezes'), lista = el('div', 'opc');
    cx.append(elIcone('caixa', '#d9a05a')); cx.hidden = true; palco.append(bicho, cx); nomes.append(el('b', '', forma({ sp: c.sp, est: c.est }).nome), el('em', '', 'Nv ' + c.lv)); if (c.shiny) nomes.append(elIcone('brilho', '#5db4ff'));
    $('#pT').textContent = 'Capture o boss'; P.textContent = ''; b.textContent = ''; P.append(palco, nomes, chances, diz, lista);
    const sair = el('button', 'volta', 'Deixar ir'); sair.type = 'button'; sair.onclick = () => { if (!ocupado) fechar(); }; b.append(sair);
    const montar = () => {
      chances.textContent = ''; for (let i = 0; i < CACA.tentativas; i++) { const k = elIcone('caixa', i < restam ? '#d9a05a' : '#c9bda8'); if (i >= restam) k.style.opacity = '.35'; chances.append(k); }
      lista.textContent = ''; let tem = false;
      for (const t of ['comum', 'arcana', 'soberana']) { const n = J.jogador.itens['caixa_' + t] || 0, x = el('button'); x.type = 'button'; x.disabled = !n || ocupado || restam <= 0; x.dataset.caixa = t; tem ||= n > 0; x.append(quadroDoItem('caixa_' + t), el('b', '', Math.round(CACA.chance[t] * 100) + '%'), el('i', '', `${CAIXAS[t].nome.replace('Pilha ', '')} ×${n}`)); x.onclick = () => jogar(t); lista.append(x); }
      if (!tem && restam > 0) diz.textContent = 'Você está sem pilhas. Ele vai embora.';
    };
    async function jogar(t) {
      if (ocupado) return; ocupado = true; montar(); sair.disabled = true; const r = await J.pedir('capturarBoss', [c.id, t]);
      if (!r || !r.ok) { diz.textContent = (r && r.motivo) || 'Não deu certo. Tente de novo.'; ocupado = false; sair.disabled = false; return montar(); }
      restam = r.restam; diz.textContent = '...'; cx.hidden = false; cx.className = 'cx voa'; tocar('caixa_joga'); await espera(460); bicho.classList.add('some'); tocar('caixa_fecha'); cx.className = 'cx caiu'; await espera(380);
      for (let i = 0; i < r.tremidas; i++) { cx.classList.remove('treme'); void cx.offsetWidth; cx.classList.add('treme'); tocar('caixa_treme', { tom: 1 + i * 0.12, fixo: true }); await espera(560); }
      if (r.pegou) { tocar('captura', { fixo: true }); cx.classList.add('foi'); diz.textContent = `${r.capturado.nome} é seu!${r.capturado.armazem ? ' Foi para o armazém.' : ''}`; if (r.capturado.novaEspecie) nomes.append(el('span', 'rNovo', 'Nova espécie!')); lista.textContent = ''; chances.textContent = ''; bicho.classList.remove('some'); grito(c.sp, c.est); sair.textContent = 'Continuar'; sair.className = 'pri'; sair.disabled = false; ocupado = false; sair.onclick = () => fechar(r.capturado); return; }
      tocar('escapou'); cx.hidden = true; bicho.classList.remove('some'); ocupado = false; sair.disabled = false;
      if (restam > 0) diz.textContent = restam === 1 ? 'Escapou! Resta uma tentativa.' : `Escapou! Restam ${restam} tentativas.`; else { diz.textContent = 'Escapou e foi embora. Fica para a próxima!'; sair.textContent = 'Continuar'; }
      montar(); if (J.aoMudar) J.aoMudar();
    }
    montar(); $('#painel').hidden = false; tocar('aviso'); faixa('', ''); $('#faixa').hidden = true;
  });
}
