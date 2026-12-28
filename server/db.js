// Banco do servidor: SQLite em arquivo (node:sqlite, sem dependência externa). Um processo só; tudo em transações curtas.
import { DatabaseSync } from 'node:sqlite';

const ESQUEMA = `
CREATE TABLE IF NOT EXISTS contas (
  id INTEGER PRIMARY KEY, login TEXT NOT NULL UNIQUE, senha TEXT NOT NULL, sal TEXT NOT NULL, recuperacao TEXT NOT NULL,
  apelido TEXT NOT NULL, tag TEXT NOT NULL, aparencia TEXT NOT NULL DEFAULT '{}', jogador TEXT NOT NULL, tempo_jogo INTEGER NOT NULL DEFAULT 0,
  criada INTEGER NOT NULL, UNIQUE (apelido, tag));
CREATE TABLE IF NOT EXISTS sessoes (token TEXT PRIMARY KEY, conta INTEGER NOT NULL, expira INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tentativas (chave TEXT NOT NULL, quando INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS i_tentativas ON tentativas (chave, quando);
CREATE TABLE IF NOT EXISTS amizades (a INTEGER NOT NULL, b INTEGER NOT NULL, estado TEXT NOT NULL, quando INTEGER NOT NULL, PRIMARY KEY (a, b));
CREATE TABLE IF NOT EXISTS mundos (id INTEGER PRIMARY KEY, codigo TEXT NOT NULL UNIQUE, nome TEXT NOT NULL, dono INTEGER NOT NULL, estado TEXT NOT NULL DEFAULT '{}', criado INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS membros (mundo INTEGER NOT NULL, conta INTEGER NOT NULL, PRIMARY KEY (mundo, conta));
CREATE TABLE IF NOT EXISTS historico (id INTEGER PRIMARY KEY, tipo TEXT NOT NULL, a INTEGER NOT NULL, b INTEGER NOT NULL, dados TEXT NOT NULL, quando INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS correio (id INTEGER PRIMARY KEY, para INTEGER NOT NULL, de INTEGER NOT NULL, tipo TEXT NOT NULL, texto TEXT NOT NULL, quando INTEGER NOT NULL, aberto INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS i_correio ON correio (para, id);
CREATE TABLE IF NOT EXISTS correio_envios (de INTEGER NOT NULL, para INTEGER NOT NULL, tipo TEXT NOT NULL, quando INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS direitos (conta INTEGER NOT NULL, item TEXT NOT NULL, origem TEXT NOT NULL, desde INTEGER NOT NULL, ate INTEGER, entregue INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (conta, item));
CREATE TABLE IF NOT EXISTS banca (id INTEGER PRIMARY KEY, dono INTEGER NOT NULL, tipo TEXT NOT NULL, que TEXT NOT NULL, q INTEGER NOT NULL, preco INTEGER NOT NULL, quando INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS recados_loja (id INTEGER PRIMARY KEY, para INTEGER NOT NULL, de INTEGER NOT NULL, tipo TEXT NOT NULL, dados TEXT NOT NULL, quando INTEGER NOT NULL, lido INTEGER NOT NULL DEFAULT 0, estado INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS i_recados_loja ON recados_loja (para, id);
CREATE TABLE IF NOT EXISTS avisos (id INTEGER PRIMARY KEY, conta INTEGER NOT NULL, dados TEXT NOT NULL, quando INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS clas (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, chave TEXT NOT NULL UNIQUE, lider INTEGER NOT NULL, criado INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS cla_membros (conta INTEGER PRIMARY KEY, cla INTEGER NOT NULL, papel TEXT NOT NULL, desde INTEGER NOT NULL, pontos INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS i_cla_membros ON cla_membros (cla);
CREATE TABLE IF NOT EXISTS cla_feitos (cla INTEGER NOT NULL, tipo TEXT NOT NULL, semana INTEGER NOT NULL, q INTEGER NOT NULL, PRIMARY KEY (cla, tipo, semana));
CREATE TABLE IF NOT EXISTS denuncias (id INTEGER PRIMARY KEY, de INTEGER NOT NULL, contra INTEGER NOT NULL, motivo TEXT NOT NULL, provas TEXT NOT NULL, quando INTEGER NOT NULL, vista INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS meta (chave TEXT PRIMARY KEY, valor TEXT NOT NULL);
`;
export function abrirBanco(caminho = ':memory:') {
  const db = new DatabaseSync(caminho);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;'); db.exec(ESQUEMA);
  db.prepare("INSERT OR IGNORE INTO meta (chave, valor) VALUES ('esquema', '1')").run();
  const cache = new Map(), q = sql => { let s = cache.get(sql); if (!s) cache.set(sql, s = db.prepare(sql)); return s; };
  return {
    bruto: db,
    um: (sql, ...p) => q(sql).get(...p),
    todos: (sql, ...p) => q(sql).all(...p),
    faz: (sql, ...p) => q(sql).run(...p),
    // tudo ou nada: se a função lançar erro, nada do que ela fez fica gravado
    transacao(fn) { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } },
    fechar: () => db.close(),
  };
}
