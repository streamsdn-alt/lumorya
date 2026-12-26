// Criaturas selvagens andando pelo mapa. Espécie, nível, prismático e jeito vêm em fichas sorteadas pela Sessao (no online, pelo servidor);
// aqui só se escolhe onde aparecem e como andam. Jeitos: normal (passeia), foge, persegue, dorme e grupo (anda junto do primeiro).
// 1.13 (comportamento, só visual e sempre a favor do jogador): algumas param para comer; as curiosas chegam perto de quem fica parado e esperam;
// quem persegue tem território e desiste ao sair dele; duas que se cruzam se cumprimentam; na chuva as de Água brincam e as de Fogo se encolhem; à noite andam menos.
// Nada disso muda o sorteio, a captura ou a batalha, e não há pedido novo ao servidor.
import { ENCONTROS, SELVAGENS as S } from '../../content/encontros.js';
import { ehSolido, regiaoEm } from '../../engine/mundo.js';
import { criar } from '../../engine/criatura.js';
import { virar } from '../sprites/andar.js';
import { ESPECIES } from '../../content/especies.js';
import { C as CLIMA } from './clima.js';

const T = 16, VEL = { normal: 14, foge: 36, persegue: 30, grupo: 20, curioso: 18, volta: 22 }, VE = 4.4 * T;   // VE: de que distância percebem o lumeiro
export const COMPORTAMENTO = { territorio: 6 * T, desiste: 4, pertoDoCurioso: 1.9 * T, paradoHa: 1.2, chanceDeComer: 0.3, cumprimento: 1.3 * T, entreCumprimentos: 9, noite: 0.5 };
const sorte = id => { let h = 2166136261; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return ((h >>> 0) % 1000) / 1000; };   // 0 a 1, fixo por ficha (sem gastar o sorteio do jogo)
// Mantém alguns selvagens em volta do jogador; devolve o que encostou nele (ou null).
export function atualizarSelvagens(J, dt, rng) {
  const L = J.selvagens, eu = J.eu, m = J.mundo;
  for (let i = L.length - 1; i >= 0; i--) if (Math.hypot(L[i].x - eu.x, L[i].y - eu.y) > S.raioSome * T) L.splice(i, 1);
  if (!J.fichas.length && !J.pedindoFichas && J.regiao && ENCONTROS[J.regiao.id]) {
    J.pedindoFichas = true; const reg = J.regiao;
    J.ses.chamar('selvagens', [6]).then(r => { J.pedindoFichas = false; if (r.ok && J.regiao === reg) J.fichas = r.lista.filter(f => f.regiao === reg.id); }, () => { J.pedindoFichas = false; });
  }
  const cabe = (x, y, reg) => { const tx = Math.floor(x / T), ty = Math.floor(y / T); return !ehSolido(m, tx, ty) && regiaoEm(m, tx, ty) === reg; };
  if ((J.nasceT -= dt) <= 0 && L.length < S.porPerto + (J.fichas[0] && J.fichas[0].grupo && J.fichas[0].grupo !== J.fichas[0].id ? 2 : 0) && J.fichas.length) {
    J.nasceT = S.intervalo;
    const f = J.fichas[0], guia = f.grupo && f.grupo !== f.id ? L.find(s => s.ficha === f.grupo) : null; let x, y;
    if (guia) { x = guia.x + (rng() - 0.5) * 2.4 * T; y = guia.y + (rng() - 0.5) * 2.4 * T; J.nasceT = 0.25; }   // quem anda em grupo nasce ao lado do primeiro
    else { const a = rng() * 6.283, d = (S.raioMin + rng() * (S.raio - S.raioMin)) * T; x = eu.x + Math.cos(a) * d * (J.vertical ? 0.7 : 1); y = eu.y + Math.sin(a) * d * (J.vertical ? 1 : 0.7); }
    const tx = Math.floor(x / T), ty = Math.floor(y / T), reg = !ehSolido(m, tx, ty) && regiaoEm(m, tx, ty);
    if (reg && reg === J.regiao && m.trilha[ty * m.w + tx] !== 1) { J.fichas.shift(); const jeito = f.jeito || 'normal'; L.push({ ficha: f.id, enxame: f.enxame || 0, m: criar(f.sp, f.lv, { est: f.est, shiny: f.shiny }), reg, x, y, tx: x, ty: y, espera: rng() * 2, face: 1, jeito, grupo: f.grupo || null, dorme: jeito === 'dorme', alerta: 0, casa: [x, y], curioso: jeito === 'normal' && sorte(String(f.id)) < 0.4, el: ESPECIES[f.sp].el, come: 0, pulo: 0, duvida: 0, desiste: 0, oi: -99 }); }
    else if (f.grupo && f.grupo !== f.id && !guia) J.fichas.shift();   // o primeiro do grupo já foi embora
  }
  const passo = (s, dx, dy, vel) => {   // anda na direção pedida, sem sair da região nem atravessar o que é sólido
    const d = Math.hypot(dx, dy); if (d < 0.01) return false;
    const nx = s.x + dx / d * vel * dt, ny = s.y + dy / d * vel * dt;
    if (cabe(nx, ny, s.reg)) { s.x = nx; s.y = ny; } else if (cabe(nx, s.y, s.reg)) s.x = nx; else if (cabe(s.x, ny, s.reg)) s.y = ny; else return false;
    s.dist = (s.dist || 0) + vel * dt; s.andouEm = J.tempo;   // 1.16: para a caminhada (o quadro sai da distância andada)
    if (Math.abs(dx) > 1) s.face = dx < 0 ? -1 : 1; virar(s, dx, dy); return true;
  };
  let tocou = null;
  const K = COMPORTAMENTO, chuva = CLIMA.forca > 0.5 && CLIMA.tipo === 'chuva', noite = (J.escuro || 0) > K.noite, parado = !eu.andando && J.tempo - (eu.parou || 0) > K.paradoHa;
  for (const s of L) {
    const ex = eu.x - s.x, ey = eu.y - s.y, de = Math.hypot(ex, ey);
    if (de < 11) tocou = s;
    if (s.alerta > 0) s.alerta -= dt;
    if (s.pulo > 0) s.pulo -= dt; if (s.duvida > 0) s.duvida -= dt; if (s.come > 0) s.come -= dt;
    if (s.dorme) continue;                                                                    // dorme: não sai do lugar
    if (s.desiste > 0) {                                                                      // saiu do território: volta para casa e não persegue por um tempo
      s.desiste -= dt; const hx = s.casa[0] - s.x, hy = s.casa[1] - s.y; if (Math.hypot(hx, hy) > 4) passo(s, hx, hy, VEL.volta); s.tx = s.x; s.ty = s.y; s.viu = false; continue;
    }
    if (s.jeito === 'persegue' && s.viu && Math.hypot(s.x - s.casa[0], s.y - s.casa[1]) > K.territorio) { s.desiste = K.desiste; s.viu = false; s.alerta = 0; continue; }
    if (s.jeito === 'foge' && de < VE) { if (s.alerta <= 0 && !s.viu) s.alerta = 0.7; s.viu = true; if (!passo(s, -ex, -ey, VEL.foge)) passo(s, -ey, ex, VEL.foge); s.tx = s.x; s.ty = s.y; continue; }
    if (s.jeito === 'persegue' && de < VE * 1.15 && J.carencia <= 0) { if (!s.viu) s.alerta = 0.7; s.viu = true; passo(s, ex, ey, VEL.persegue); s.tx = s.x; s.ty = s.y; continue; }
    s.viu = false;
    if (s.curioso && parado && de < VE * 1.3 && J.carencia <= 0) {                           // curiosa: chega perto de quem está parado e fica olhando (não encosta: quem decide a batalha é o jogador)
      if (!s.olhando) { s.olhando = true; s.duvida = 0.9; } s.come = 0;
      if (de > K.pertoDoCurioso) passo(s, ex, ey, VEL.curioso); else { if (Math.abs(ex) > 1) s.face = ex < 0 ? -1 : 1; virar(s, ex, ey); }
      s.tx = s.x; s.ty = s.y; s.espera = 0.5; continue;
    }
    s.olhando = false;
    if (s.jeito === 'grupo' && s.grupo !== s.ficha) {                                           // segue o primeiro do grupo
      const g = L.find(o => o.ficha === s.grupo);
      if (g && Math.hypot(g.x - s.x, g.y - s.y) > 1.7 * T) { passo(s, g.x - s.x, g.y - s.y, VEL.grupo); s.tx = s.x; s.ty = s.y; continue; }
    }
    if (s.espera > 0) {
      s.espera -= dt;
      if (s.jeito !== 'persegue' && J.tempo - s.oi > K.entreCumprimentos) for (const o of L) if (o !== s && !o.dorme && o.espera > 0 && J.tempo - o.oi > K.entreCumprimentos && Math.hypot(o.x - s.x, o.y - s.y) < K.cumprimento) { s.oi = o.oi = J.tempo; s.pulo = o.pulo = 0.45; s.face = o.x < s.x ? -1 : 1; o.face = -s.face; break; }   // duas paradas lado a lado: um pulinho de oi
      if (chuva && s.el === 'agua' && s.pulo <= 0 && s.espera < 0.2) s.pulo = 0.4;                                              // criatura de Água gosta de chuva
      continue;
    }
    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
    if (d < 2) {
      s.espera = (0.6 + rng() * 2.4) * (noite ? 2 : 1) * (chuva && s.el === 'fogo' ? 1.8 : 1);                                  // à noite andam menos; na chuva, as de Fogo se encolhem
      if (s.jeito === 'normal' && rng() < K.chanceDeComer) { s.come = 1.4 + rng() * 1.4; s.espera = Math.max(s.espera, s.come); }   // para e come alguma coisa do chão
      s.tx = s.x + (rng() - 0.5) * 5 * T; s.ty = s.y + (rng() - 0.5) * 5 * T; continue;
    }
    const x0 = s.x, y0 = s.y; if (!passo(s, dx, dy, VEL.normal) || Math.hypot(s.x - x0, s.y - y0) < VEL.normal * dt * 0.5) { s.tx = s.x; s.ty = s.y; s.espera = 0.4; }
  }
  return tocou;
}
