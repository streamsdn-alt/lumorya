// Dá, tira ou mostra o que uma conta tem da loja. Roda no servidor, por quem cuida dele:
//   node server/direitos.mjs lista Apelido#0000
//   node server/direitos.mjs dar Apelido#0000 manto:sol        (para sempre)
//   node server/direitos.mjs dar Apelido#0000 assinatura 30    (dias)
//   node server/direitos.mjs tirar Apelido#0000 manto:sol
import { abrirBanco } from './db.js';
import { criarDireitos } from './loja.js';
import { VITRINE } from '../content/vitrine.js';
const [acao, quem = '', item, dias] = process.argv.slice(2), db = abrirBanco(process.env.LY_BANCO || './dados/lumorya.db'), D = criarDireitos(db), [nome, tag] = quem.split('#');
const c = db.um('SELECT id FROM contas WHERE apelido = ? AND tag = ?', nome, tag || '');
if (!c || !['lista', 'dar', 'tirar'].includes(acao)) { console.log(c ? 'Use: lista, dar ou tirar.' : 'Conta não encontrada. Use Apelido#0000.'); console.log('Itens:', Object.keys(VITRINE).join(', '), 'assinatura'); process.exitCode = 1; }
else { if (acao !== 'lista') console.log(acao === 'dar' ? D.dar(c.id, item, { dias: Number(dias) || null }) : D.tirar(c.id, item)); console.log(D.lista(c.id).map(x => `${x.item}${x.ate ? ' até ' + new Date(x.ate).toISOString().slice(0, 10) : ''}`).join('\n') || 'nada'); }
db.fechar();
