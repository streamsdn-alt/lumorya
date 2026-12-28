// Contas: ID de login privado, senha com hash (scrypt + sal), apelido público com #0000, sessão por token, código de recuperação e limite de tentativas.
import { nomeLimpo } from '../content/palavras.js';
import { EMBLEMAS } from '../content/segredos.js';
import { GORRO_DE_NATAL, limparAparencia } from '../content/aparencia.js';
import { vestirCompradas } from '../content/roupas.js';
import { scryptSync, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { vestirDaLoja } from '../content/vitrine.js';
import { criarDireitos } from './loja.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { apagarDoBanco } from './apagar.js';

const DIA = 86400000, SESSAO_DIAS = 30, JANELA = 15 * 60000, MAX_TENTATIVAS = 5;
const hashSenha = (senha, sal) => scryptSync(senha, sal, 32, { N: 16384, r: 8, p: 1 }).toString('hex');
const sha = t => createHash('sha256').update(t).digest('hex');
const igual = (a, b) => { const x = Buffer.from(a, 'hex'), y = Buffer.from(b, 'hex'); return x.length === y.length && timingSafeEqual(x, y); };
const nao = motivo => ({ ok: false, motivo });
const RE_LOGIN = /^[a-z0-9_.]{3,24}$/, RE_APELIDO = /^[\p{L}\p{N} _-]{3,16}$/u;
export { limparAparencia };   // 1.14: a lista do que é aparência (cores e formatos de cada peça) fica em content/aparencia.js, igual para a tela e para o servidor
const senhaOk = s => typeof s === 'string' && s.length >= 8 && s.length <= 128;
const novoCodigo = () => randomBytes(9).toString('base64url').toUpperCase().replace(/[^A-Z0-9]/g, 'X').match(/.{4}/g).join('-');

export function criarContas(db, agora = () => Date.now()) {
  const bloqueado = chave => db.um('SELECT COUNT(*) n FROM tentativas WHERE chave = ? AND quando > ?', chave, agora() - JANELA).n >= MAX_TENTATIVAS;
  const falhou = chave => { db.faz('INSERT INTO tentativas (chave, quando) VALUES (?, ?)', chave, agora()); db.faz('DELETE FROM tentativas WHERE quando < ?', agora() - JANELA * 4); };
  const novaSessao = conta => { const token = randomBytes(32).toString('base64url'); db.faz('INSERT INTO sessoes (token, conta, expira) VALUES (?, ?, ?)', sha(token), conta, agora() + SESSAO_DIAS * DIA); return token; };
  const direitos = criarDireitos(db, agora);
  // o que é da loja só aparece enquanto a conta tem o direito (a assinatura pode acabar)
  const comDireito = (id, { base, ...a }) => { if (!a.manto && !a.tecido) return a; const { manto, tecido, ...resto } = a; return vestirDaLoja(resto, a, k => direitos.tem(id, k)); };
  const publico = c => ({ id: c.id, apelido: c.apelido, tag: c.tag, nome: `${c.apelido}#${c.tag}`, aparencia: comDireito(c.id, JSON.parse(c.aparencia)), base: JSON.parse(c.aparencia).base || null });
  return {
    publico, direitos,
    criar({ login, senha, apelido, aparencia }) {
      login = String(login || '').trim().toLowerCase(); apelido = String(apelido || '').trim();
      if (!RE_LOGIN.test(login)) return nao('O ID de login precisa ter de 3 a 24 letras minúsculas, números, ponto ou sublinhado.');
      if (!senhaOk(senha)) return nao('A senha precisa ter pelo menos 8 caracteres.');
      if (senha.toLowerCase().includes(login)) return nao('A senha não pode conter o ID de login.');
      if (!RE_APELIDO.test(apelido)) return nao('O apelido precisa ter de 3 a 16 letras, números, espaço, hífen ou sublinhado.');
      if (db.um('SELECT 1 x FROM contas WHERE login = ?', login)) return nao('Esse ID de login já está em uso.');
      if (!nomeLimpo(apelido)) return nao('Escolha outro apelido.');
      let tag; for (let i = 0; i < 40 && !tag; i++) { const t = String(Math.floor(Math.random() * 10000)).padStart(4, '0'); if (!db.um('SELECT 1 x FROM contas WHERE apelido = ? AND tag = ?', apelido, t)) tag = t; }
      if (!tag) return nao('Esse apelido está lotado. Escolha outro.');
      const sal = randomBytes(16).toString('hex'), codigo = novoCodigo();
      const u = Number((db.um("SELECT valor FROM meta WHERE chave = 'ultimaConta'") || {}).valor || 0), n = Math.max(u, db.um('SELECT MAX(id) n FROM contas').n || 0) + 1;   // 0.26.0: o número de uma conta apagada não se repete
      const r = db.faz('INSERT INTO contas (id, login, senha, sal, recuperacao, apelido, tag, aparencia, jogador, criada) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', n, login, hashSenha(senha, sal), sal, hashSenha(codigo, sal), apelido, tag, JSON.stringify(limparAparencia(aparencia)), JSON.stringify(novoJogador()), agora());
      const id = Number(r.lastInsertRowid);
      return { ok: true, token: novaSessao(id), conta: publico(db.um('SELECT * FROM contas WHERE id = ?', id)), recuperacao: codigo };   // o código de recuperação só aparece agora
    },
    entrar({ login, senha }, ip = '') {
      login = String(login || '').trim().toLowerCase(); const kL = 'l:' + login, kI = 'i:' + ip;
      if (bloqueado(kL) || bloqueado(kI)) return nao('Muitas tentativas. Espere 15 minutos e tente de novo.');
      const c = db.um('SELECT * FROM contas WHERE login = ?', login);
      const certa = igual(hashSenha(String(senha || ''), c ? c.sal : '00'), c ? c.senha : '00'.repeat(32));   // mesmo custo quando a conta não existe
      if (!c || !certa) { falhou(kL); falhou(kI); return nao('ID de login ou senha incorretos.'); }
      return { ok: true, token: novaSessao(c.id), conta: publico(c) };
    },
    porToken(token) {
      if (typeof token !== 'string' || token.length < 20) return null;
      const s = db.um('SELECT conta, expira FROM sessoes WHERE token = ?', sha(token)); if (!s || s.expira < agora()) return null;
      return db.um('SELECT * FROM contas WHERE id = ?', s.conta) || null;
    },
    sair(token) { db.faz('DELETE FROM sessoes WHERE token = ?', sha(String(token))); return { ok: true }; },
    // troca de senha: exige a atual; encerra todas as outras sessões
    trocarSenha(conta, { atual, nova }) {
      const k = 's:' + conta.id; if (bloqueado(k)) return nao('Muitas tentativas. Espere 15 minutos.');
      if (!igual(hashSenha(String(atual || ''), conta.sal), conta.senha)) { falhou(k); return nao('A senha atual não confere.'); }
      if (!senhaOk(nova)) return nao('A senha nova precisa ter pelo menos 8 caracteres.');
      db.transacao(() => { db.faz('UPDATE contas SET senha = ? WHERE id = ?', hashSenha(nova, conta.sal), conta.id); db.faz('DELETE FROM sessoes WHERE conta = ?', conta.id); });
      return { ok: true, token: novaSessao(conta.id) };
    },
    // 0.26.0: apagar de vez. sairDeTudo roda depois da senha conferida e antes de as linhas sumirem
    apagar(conta, { senha }, sairDeTudo = () => {}) {
      const k = 's:' + conta.id; if (bloqueado(k)) return nao('Muitas tentativas. Espere 15 minutos.');
      if (!igual(hashSenha(String(senha || ''), conta.sal), conta.senha)) { falhou(k); return nao('A senha não confere.'); }
      sairDeTudo(); apagarDoBanco(db, conta.id); return { ok: true };
    },
    // recuperação: ID de login + código guardado no cadastro. Gera código novo; o antigo deixa de valer.
    recuperar({ login, codigo, nova }, ip = '') {
      login = String(login || '').trim().toLowerCase(); const kL = 'r:' + login, kI = 'i:' + ip;
      if (bloqueado(kL) || bloqueado(kI)) return nao('Muitas tentativas. Espere 15 minutos e tente de novo.');
      const c = db.um('SELECT * FROM contas WHERE login = ?', login), cod = String(codigo || '').trim().toUpperCase();
      if (!c || !igual(hashSenha(cod, c.sal), c.recuperacao)) { falhou(kL); falhou(kI); return nao('ID de login ou código de recuperação incorretos.'); }
      if (!senhaOk(nova)) return nao('A senha nova precisa ter pelo menos 8 caracteres.');
      const novo = novoCodigo();
      db.transacao(() => { db.faz('UPDATE contas SET senha = ?, recuperacao = ? WHERE id = ?', hashSenha(nova, c.sal), hashSenha(novo, c.sal), c.id); db.faz('DELETE FROM sessoes WHERE conta = ?', c.id); });
      return { ok: true, token: novaSessao(c.id), conta: publico(c), recuperacao: novo };
    },
    aparencia(conta, v) {
      const { base } = JSON.parse(db.um('SELECT aparencia a FROM contas WHERE id = ?', conta.id).a), pedida = limparAparencia(v), o = base ? { ...base } : pedida, j = JSON.parse(db.um('SELECT jogador FROM contas WHERE id = ?', conta.id).jogador);
      if (v && v.bone === 'emblemas' && Object.keys(EMBLEMAS).every(r => j.emblemas && j.emblemas[r])) o.bone = 'emblemas';   // boné exclusivo: só para quem juntou os sete emblemas
      if (v && v.chapeuTipo === GORRO_DE_NATAL && j.natal && j.natal.gorro) o.chapeuTipo = GORRO_DE_NATAL;   // 1.17: ganho na árvore de Natal
      vestirCompradas(o, v, id => !!(j.roupas && j.roupas[id]));   // 1.19: roupa do Ateliê, só para quem comprou
      vestirDaLoja(o, v, k => direitos.tem(conta.id, k));
      // 0.21.0: o rosto e a roupa de criação valem para sempre. Depois de confirmados (fixa), só muda o que foi comprado ou ganho, com a cor que a pessoa quiser
      if (base) for (const [t, c] of [['chapeuTipo', 'chapeu'], ['roupaTipo', 'roupa'], ['extraTipo', 'extra']]) if (o[t] !== base[t] && pedida[c]) o[c] = pedida[c];
      const guarda = base ? { ...o, base } : v && v.fixa === true ? { ...o, base: pedida } : o; db.faz('UPDATE contas SET aparencia = ? WHERE id = ?', JSON.stringify(guarda), conta.id); return { ok: true, aparencia: o, base: guarda.base || null };
    },
    jogador: conta => normalizar(JSON.parse(db.um('SELECT jogador FROM contas WHERE id = ?', conta.id).jogador)),
    gravar(id, jogador) { db.faz('UPDATE contas SET jogador = ? WHERE id = ?', JSON.stringify(jogador), id); },
    limparTentativas: () => db.faz('DELETE FROM tentativas WHERE quando < ?', agora() - JANELA * 4),
    limparSessoes() { db.faz('DELETE FROM sessoes WHERE expira < ?', agora()); },
  };
}
