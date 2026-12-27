// O impacto do raio quadro a quadro, antes (acerto parado) e agora: node tools/fotos-impacto.mjs [porta]
import { abrirJogo } from './navegador.mjs'; import { criar } from '../engine/criatura.js'; import { writeFileSync } from 'node:fs';
const j = await abrirJogo({ porta: +(process.argv[2] || 8885) }), modo = () => j.avaliar(`return __BW.modo`);
try {
  await j.ir('/?dev'); await j.entrar('Lume'); await j.preparar(o => { o.tutorial = { passo: 'fim', feito: true }; o.time = [criar('quibo', 30, 0)]; }); 
  await j.avaliar(`__BW.hora = 0.5; __BW.eu.x = 247 * 16; __BW.eu.y = 158 * 16; __BW.carencia = 0`);
  for (let i = 0; i < 40 && await modo() !== 'batalha'; i++) { await j.avaliar(`const s = __BW.selvagens.filter(s => !s.presa)[0]; if (s) { __BW.eu.x = s.x - 6; __BW.eu.y = s.y; }`); await j.dorme(300); }
  await j.dorme(4500); console.log('modo', await modo());
  const r = await j.avaliar(`const D = __BW.devFx, F = D.FX, P = D.posicoes(), S = document.querySelector('canvas'), esc = S.width / __BW.vw, T = [.02, .06, .12, .2, .3, .42, .55], L = 100, A = 128, out = {}, custo = {};
    for (const tipo of ['raio']) { const cv = Object.assign(document.createElement('canvas'), { width: L * T.length * 2, height: A * 4 }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      for (const [linha, antes] of [[0, true], [1, false]]) { F.lista.length = F.marcas.length = F.parts.length = 0; F.pare = 0; F.calmo = antes; D.lancar(tipo, { x: P.meu.x + 10, y: P.meu.y - 24 }, { x: P.ini.x, y: P.ini.y - 22 }, false, 0);
        for (let i = 0; i < 200 && F.lista.length; i++) D.desenhar(1 / 60); let t = 0, n = 0; const t0 = performance.now();
        for (const [q, alvo] of T.entries()) { while (t < alvo) { D.desenhar(1 / 60); t += 1 / 60; n++; } g.drawImage(S, (P.ini.x - L / 2) * esc, (P.ini.y - 100) * esc, L * esc, A * esc, q * L * 2, linha * A * 2, L * 2, A * 2); }
        custo[tipo + (antes ? ' antes' : ' agora')] = +((performance.now() - t0) / n).toFixed(2); }
      F.calmo = false; out[tipo] = cv.toDataURL('image/png').slice(22); }
    return JSON.stringify([out, custo, esc])`);
  const [out, custo, esc] = JSON.parse(r); for (const t in out) writeFileSync(`fotos/impacto-${t}.png`, Buffer.from(out[t], 'base64')); console.log('ms por quadro', custo, 'escala', esc);
} catch (e) { console.log('PAROU', e.message.slice(0, 400)); await j.foto('fotos/impacto-erro.png'); }
console.log('erros', j.erros.slice(0, 3)); await j.fechar(); process.exit(0);
