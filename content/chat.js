// Chat do mundo (1.15): os limites e a limpeza do texto. Vale igual na tela e no servidor; quem decide é o servidor.
export const CHAT = { max: 120, guarda: 30, intervalo: 1000, janela: 15000, porJanela: 6 };   // max: letras por fala · guarda: falas que o servidor lembra (só na memória) · ritmo: uma por segundo e 6 a cada 15 s
// Uma fala é uma linha de texto simples: sem caracteres de controle, sem espaços sobrando, no máximo CHAT.max letras. O que não é texto vira ''.
export function limparFala(t) {
  if (typeof t !== 'string') return '';
  return [...t.replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}\u2028\u2029]+/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, CHAT.max).join('').trim();
}
// 0.16.0: os atalhos do chat. O que começa com barra e não é um deles nunca vai para todos: volta um aviso.
export const ATALHOS = [['/:', '/:nick', 'só para a pessoa'], ['/todos ', '/todos', 'para todo mundo'], ['/grupo ', '/grupo', 'para o grupo'], ['/clan ', '/clan', 'para o clã'], ['//grupo ', '//grupo nick', 'convidar para o grupo']];
export function lerAtalho(t) {
  const f = limparFala(t); if (f[0] !== '/') return { canal: null, texto: f };
  if (f.startsWith('/:')) return { canal: 'pessoal', texto: f.slice(2).trim() };
  const m = /^(\/\/?)(\S*)\s*(.*)$/u.exec(f), nome = m[2].toLowerCase().replace('ã', 'a'), texto = m[3];
  if (nome === 'grupo') return { canal: m[1] === '//' ? 'convite' : 'grupo', texto };
  if (m[1] === '/' && nome === 'todos') return { canal: 'todos', texto };
  if (m[1] === '/' && (nome === 'clan' || nome === 'cla')) return { canal: 'cla', texto };
  return { erro: 'Atalho desconhecido. Use /:nick, /todos, /grupo ou /clan.' };
}
