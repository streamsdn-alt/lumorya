// Chat do mundo (1.15): os limites e a limpeza do texto. Vale igual na tela e no servidor; quem decide é o servidor.
export const CHAT = { max: 120, guarda: 30, intervalo: 1000, janela: 15000, porJanela: 6 };   // max: letras por fala · guarda: falas que o servidor lembra (só na memória) · ritmo: uma por segundo e 6 a cada 15 s
// Uma fala é uma linha de texto simples: sem caracteres de controle, sem espaços sobrando, no máximo CHAT.max letras. O que não é texto vira ''.
export function limparFala(t) {
  if (typeof t !== 'string') return '';
  return [...t.replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}\u2028\u2029]+/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, CHAT.max).join('').trim();
}
