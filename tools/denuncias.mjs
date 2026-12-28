// As denúncias que chegaram, da mais nova para a mais velha: node tools/denuncias.mjs caminho/do/banco.db [quantas]
import { DatabaseSync } from 'node:sqlite'; import { MOTIVOS } from '../content/palavras.js';
const [arq, n = '30'] = process.argv.slice(2); if (!arq) { console.error('uso: node tools/denuncias.mjs <banco> [quantas]'); process.exit(1); }
const db = new DatabaseSync(arq, { readOnly: true }), nome = id => { const c = db.prepare('SELECT apelido, tag FROM contas WHERE id = ?').get(id); return c ? `${c.apelido}#${c.tag}` : '?'; }, quando = t => new Date(t).toLocaleString('pt-BR');
const l = db.prepare('SELECT * FROM denuncias ORDER BY id DESC LIMIT ?').all(Number(n)); if (!l.length) console.log('Nenhuma denúncia.');
for (const d of l) { console.log(`\n${quando(d.quando)} · ${nome(d.contra)} · ${(MOTIVOS.find(m => m[0] === d.motivo) || [])[1]} (quem avisou: ${nome(d.de)})`); for (const f of JSON.parse(d.provas)) console.log(`   ${quando(f.q)} [${f.c}] ${f.t}`); }
