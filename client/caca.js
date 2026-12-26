// Captura de chefe depois da vitória. A Sessao decide tudo (capturarBoss, engine/caca.js); aqui é a tela: o chefe cansado, a lanterna apontada para ele, as pilhas e a chance de cada uma.
import { J, $, faixa } from './jogo.js';
import { el, elIcone, retrato, quadroDoItem } from './ui.js';
import { tocar, grito } from './audio.js';
import { CACA } from '../content/segredos.js';
import { chanceDaCaca } from '../engine/caca.js';
import { telaDaLumbra, COR_DA_PILHA } from './batalha/captura.js';
import { pct } from './batalha/fluxo.js';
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
    const palco = el('div', 'palco'), bicho = retrato({ sp: c.sp, est: c.est, shiny: c.shiny }, 128, { anima: true }), cx = el('span', 'feixe'), diz = el('p', 'diz', `${c.nome} está cansado. Aponte a Lumbra!`), nomes = el('div', 'nm'), chances = el('div', 'vezes'), lista = el('div', 'opc');
    const lanterna = t => { const s = telaDaLumbra(J.jogador.lumbra, t, 4), k = Object.assign(el('canvas'), { width: s.width, height: s.height }); k.getContext('2d').drawImage(s, 0, 0); cx.textContent = ''; cx.style.setProperty('--luz', COR_DA_PILHA[t][1]); cx.append(k, el('i')); }; cx.hidden = true; palco.append(bicho, cx); nomes.append(el('b', '', forma({ sp: c.sp, est: c.est }).nome), el('em', '', 'Nv ' + c.lv)); if (c.shiny) nomes.append(elIcone('brilho', '#5db4ff'));
    $('#pT').textContent = 'Traga o chefe de volta à luz'; P.textContent = ''; b.textContent = ''; P.append(palco, nomes, chances, diz, lista);
    const sair = el('button', 'volta', 'Deixar ir'); sair.type = 'button'; sair.onclick = () => { if (!ocupado) fechar(); }; b.append(sair);
    const montar = () => {
      chances.textContent = ''; for (let i = 0; i < CACA.tentativas; i++) { const k = elIcone('caixa', i < restam ? '#d9a05a' : '#c9bda8'); if (i >= restam) k.style.opacity = '.35'; chances.append(k); }
      lista.textContent = ''; let tem = false;
      for (const t of ['comum', 'arcana', 'soberana']) { const n = J.jogador.itens['caixa_' + t] || 0, x = el('button'); x.type = 'button'; x.disabled = !n || ocupado || restam <= 0; x.dataset.caixa = t; tem ||= n > 0; x.append(quadroDoItem('caixa_' + t), el('b', '', pct(chanceDaCaca(c, t, J.jogador.lumbra || 0))), el('i', '', `${CAIXAS[t].nome.replace('Pilha de ', '')} ×${n}`)); x.onclick = () => apontar(t); lista.append(x); }
      if (!tem && restam > 0) diz.textContent = 'Você está sem pilhas. Ele vai embora.';
    };
    async function apontar(t) {
      if (ocupado) return; ocupado = true; montar(); sair.disabled = true; const r = await J.pedir('capturarBoss', [c.id, t]);
      if (!r || !r.ok) { diz.textContent = (r && r.motivo) || 'Não deu certo. Tente de novo.'; ocupado = false; sair.disabled = false; return montar(); }
      restam = r.restam; diz.textContent = '...'; lanterna(t); cx.hidden = false; cx.className = 'feixe entra'; tocar('lanterna_carga'); await espera(260); tocar('lanterna_liga', { fixo: true }); cx.className = 'feixe on'; await espera(380);
      for (let i = 0; i < Math.max(1, r.tremidas); i++) { bicho.classList.remove('puxa'); void bicho.offsetWidth; bicho.classList.add('puxa'); tocar('lanterna_puxa', { tom: 1 + i * 0.16, fixo: true }); await espera(620); }
      if (r.pegou) { tocar('captura', { fixo: true }); bicho.classList.add('luz'); await espera(520); cx.hidden = true; bicho.classList.remove('luz', 'puxa'); diz.textContent = `${r.capturado.nome} voltou para a luz com você!${r.capturado.armazem ? ' Foi para o armazém.' : ''}`; if (r.capturado.novaEspecie) nomes.append(el('span', 'rNovo', 'Nova espécie!')); lista.textContent = ''; chances.textContent = ''; grito(c.sp, c.est); sair.textContent = 'Continuar'; sair.className = 'pri'; sair.disabled = false; ocupado = false; sair.onclick = () => fechar(r.capturado); return; }
      tocar('lanterna_apaga', { fixo: true }); cx.className = 'feixe falha'; await espera(320); cx.hidden = true; bicho.classList.remove('puxa'); ocupado = false; sair.disabled = false;
      if (restam > 0) diz.textContent = restam === 1 ? 'Ela se soltou! Resta uma tentativa.' : `Ela se soltou! Restam ${restam} tentativas.`; else { diz.textContent = 'Ela se soltou e foi embora. Fica para a próxima!'; sair.textContent = 'Continuar'; }
      montar(); if (J.aoMudar) J.aoMudar();
    }
    montar(); $('#painel').hidden = false; tocar('aviso'); faixa('', ''); $('#faixa').hidden = true;
  });
}
