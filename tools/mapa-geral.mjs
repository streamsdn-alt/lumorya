// Conferência do mapa: gera um PPM com 1 tile = 1 pixel. Uso: node tools/mapa-geral.mjs saida.ppm [ilha2]
import { writeFileSync } from 'node:fs';
import { gerarMundo, CHAO, OBJ, SOLIDO_OBJ } from '../engine/mundo.js';
const COR = { lava: [236, 96, 36], gelo_liso: [176, 214, 236], rua: [206, 160, 124], mar: [40, 90, 160], areia: [236, 216, 150], grama: [120, 196, 100], grama_escura: [70, 150, 80], calcada: [214, 204, 186], rocha: [170, 162, 150], cinza: [96, 70, 70], neve: [240, 246, 250], breu: [72, 58, 100], laje: [214, 196, 160], trilha: [222, 190, 130], agua: [80, 160, 230], ponte: [140, 90, 50] };
const m = gerarMundo(process.argv[3] || 'ilha1'), buf = Buffer.alloc(m.w * m.h * 3); let conta = {};
for (let i = 0; i < m.w * m.h; i++) { let c = COR[CHAO[m.chao[i]]] || [190, 160, 120]; const o = OBJ[m.obj[i]]; if (o && SOLIDO_OBJ.has(o)) c = c.map(v => v * 0.55 | 0); buf.set(c, i * 3); const r = m.reg[i]; conta[r] = (conta[r] || 0) + 1; }
writeFileSync(process.argv[2], Buffer.concat([Buffer.from(`P6 ${m.w} ${m.h} 255\n`), buf])); console.log(conta);
