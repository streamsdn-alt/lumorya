// Criaturas do mapa. Quem são, o nível e o lugar de cada uma vêm da Sessao (no online, do servidor) e são os mesmos para todo mundo; sair e voltar não troca nada.
// Aqui só se desenha o passeio em volta do lugar dela. Jeitos: normal (passeia), foge, persegue e dorme. Quem está em batalha com outro lumeiro aparece apagada.
import { ENCONTROS } from '../../content/encontros.js';
import { ehSolido, regiaoEm } from '../../engine/mundo.js';
import { criar } from '../../engine/criatura.js';
import { ehFeroz } from '../../engine/aparicoes.js';
import { FEROZ } from '../../content/regras.js';
import { A_PE } from '../../content/caminhos.js';
import { virar } from '../sprites/andar.js';
import { C as CLIMA } from './clima.js';

const T = 16, VEL = { normal: 14, foge: 36, persegue: 30, curioso: 18, volta: 24 }, VE = 4.4 * T;   // VE: de que distância percebem o lumeiro
export const COMPORTAMENTO = { volta: 3 * T, territorio: 6 * T, desiste: 4, pertoDoCurioso: 1.9 * T, paradoHa: 1.2, chanceDeComer: 0.3, noite: 0.5, consulta: 3, longe: 24 * T };
const sorte = id => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };   // 0 a 1, fixo por criatura
// a lista da região: quem saiu some, quem nasceu entra, quem continua não pula de lugar
function receber(J, reg, lista) {
  const L = J.selvagens, ids = new Set(lista.map(f => f.id)); for (let i = L.length - 1; i >= 0; i--) if (!ids.has(L[i].ficha)) L.splice(i, 1);
  for (const f of lista) {
    const s = L.find(q => q.ficha === f.id); if (s) { s.presa = f.presa; continue; } const x = f.x * T, y = f.y * T, jeito = f.jeito || 'normal';
    L.push({ ficha: f.id, m: criar(f.sp, f.lv, { est: f.est, shiny: f.shiny }), reg, x, y, tx: x, ty: y, espera: sorte(f.id) * 3, face: 1, jeito, presa: f.presa, dorme: jeito === 'dorme', alerta: 0, casa: [x, y], curioso: jeito === 'normal' && sorte(f.id) < 0.4, come: 0, pulo: 0, duvida: 0, desiste: 0, nasce: J.tempo });
  }
}
// Cuida das criaturas da região; devolve a que encostou no jogador (ou null).
export function atualizarSelvagens(J, dt, rng) {
  const L = J.selvagens, eu = J.eu, m = J.mundo, K = COMPORTAMENTO; J.consultaT = (J.consultaT || 0) - dt;
  if (!m.sala && J.regiao && ENCONTROS[J.regiao.id] && !J.consultando && (J.consultaT <= 0 || J.selvagensJa)) {
    J.consultando = true; J.selvagensJa = false; J.consultaT = K.consulta; const reg = J.regiao, ses = J.ses;
    ses.chamar('selvagens', []).then(r => { J.consultando = false; if (r.ok && J.regiao === reg && J.ses === ses && J.modo !== 'batalha') { const l = r.lista.filter(f => f.regiao === reg.id); if (l.length || !r.lista.length) receber(J, reg, l); } }, () => { J.consultando = false; });
  }
  const cabe = (x, y, reg) => { const tx = Math.floor(x / T), ty = Math.floor((y - 2) / T); return !ehSolido(m, tx, ty) && regiaoEm(m, tx, ty) === reg; };
  const passo = (s, dx, dy, vel) => {   // anda na direção pedida, sem sair da região nem atravessar o que é sólido
    const d = Math.hypot(dx, dy); if (d < 0.01) return false; const nx = s.x + dx / d * vel * dt, ny = s.y + dy / d * vel * dt;
    if (cabe(nx, ny, s.reg)) { s.x = nx; s.y = ny; } else if (cabe(nx, s.y, s.reg)) s.x = nx; else if (cabe(s.x, ny, s.reg)) s.y = ny; else return false;
    s.dist = (s.dist || 0) + vel * dt; s.andouEm = J.tempo; if (Math.abs(dx) > 1) s.face = dx < 0 ? -1 : 1; virar(s, dx, dy); return true;
  };
  const topo = Math.max(0, ...J.jogador.time.map(q => q.lv), ...J.jogador.armazem.map(q => q.lv)); let tocou = null; const chuva = CLIMA.forca > 0.5 && CLIMA.tipo === 'chuva', noite = (J.escuro || 0) > K.noite, parado = !eu.andando && J.tempo - (eu.parou || 0) > K.paradoHa;
  for (const s of L) {
    const ex = eu.x - s.x, ey = eu.y - s.y, de = Math.hypot(ex, ey); if (de > K.longe) continue;   // longe da tela: fica quieta
    if (s.alerta > 0) s.alerta -= dt; if (s.pulo > 0) s.pulo -= dt; if (s.duvida > 0) s.duvida -= dt; if (s.come > 0) s.come -= dt;
    if (s.presa) continue; if (de < 11) tocou = s; const feroz = s.feroz = ehFeroz(topo, s.m.lv, s.reg.id); if (s.dorme && !(feroz && de < FEROZ.ve * T * 0.6)) continue; if (feroz) s.dorme = false;   // quem dorme acorda quando a pessoa chega perto
    const longeDeCasa = Math.hypot(s.x - s.casa[0], s.y - s.casa[1]);
    if (s.desiste > 0) { s.desiste -= dt; if (feroz && de < 3 * T && J.carencia <= 0 && longeDeCasa < K.territorio) s.desiste = 0; if (longeDeCasa > 4) passo(s, s.casa[0] - s.x, s.casa[1] - s.y, VEL.volta); s.tx = s.x; s.ty = s.y; s.viu = false; continue; }   // saiu do território: volta para o lugar dela
    if (longeDeCasa > (feroz ? FEROZ.territorio * T : K.territorio) && s.viu) { s.desiste = feroz ? FEROZ.desiste : K.desiste; s.viu = false; s.alerta = 0; continue; }
    if (feroz && de < (s.viu ? FEROZ.territorio : FEROZ.ve) * T && J.carencia <= 0) {   // 0.24.0: corre mais que a pessoa; contorna o que estiver no caminho
      if (!s.viu) s.alerta = 0.7; s.viu = true; const v = A_PE.vel * FEROZ.vel, lado = sorte(s.ficha) < 0.5 ? 1 : -1; if (!passo(s, ex, ey, v)) passo(s, -ey * lado, ex * lado, v); s.tx = s.x; s.ty = s.y; continue;
    }
    if (s.jeito === 'foge' && de < VE) { if (!s.viu) s.alerta = 0.7; s.viu = true; if (!passo(s, -ex, -ey, VEL.foge)) passo(s, -ey, ex, VEL.foge); s.tx = s.x; s.ty = s.y; continue; }
    if (s.jeito === 'persegue' && de < VE * 1.15 && J.carencia <= 0) { if (!s.viu) s.alerta = 0.7; s.viu = true; passo(s, ex, ey, VEL.persegue); s.tx = s.x; s.ty = s.y; continue; }
    s.viu = false;
    if (s.curioso && parado && de < VE * 1.3 && J.carencia <= 0) {   // curiosa: chega perto de quem está parado e fica olhando, sem encostar
      if (!s.olhando) { s.olhando = true; s.duvida = 0.9; } s.come = 0; if (de > K.pertoDoCurioso) passo(s, ex, ey, VEL.curioso); else { if (Math.abs(ex) > 1) s.face = ex < 0 ? -1 : 1; virar(s, ex, ey); } s.tx = s.x; s.ty = s.y; s.espera = 0.5; continue;
    }
    s.olhando = false; if (s.espera > 0) { s.espera -= dt; continue; }
    const dx = s.tx - s.x, dy = s.ty - s.y;
    if (Math.hypot(dx, dy) < 2) {   // escolhe o próximo passo, sempre em volta do lugar dela
      s.espera = (0.6 + rng() * 2.4) * (noite ? 2 : 1) * (chuva ? 1.5 : 1); if (s.jeito === 'normal' && rng() < K.chanceDeComer) { s.come = 1.4 + rng() * 1.4; s.espera = Math.max(s.espera, s.come); }
      s.tx = s.casa[0] + (rng() - 0.5) * 2 * K.volta; s.ty = s.casa[1] + (rng() - 0.5) * 2 * K.volta; continue;
    }
    const x0 = s.x, y0 = s.y; if (!passo(s, dx, dy, VEL.normal) || Math.hypot(s.x - x0, s.y - y0) < VEL.normal * dt * 0.5) { s.tx = s.x; s.ty = s.y; s.espera = 0.4; }
  }
  return tocou;
}
