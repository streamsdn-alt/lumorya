// Ajuda dos testes de conta antiga. A 1.13 acrescenta campos a cada criatura (registro, personalidade, vínculo...) e dá três petiscos
// de chegada a quem já jogava. "Nada do que existia muda" continua sendo conferido: aqui sai uma cópia sem o que a 1.13 acrescentou.
// 1.18: a variação de cada um só sobe em quem já existia; se a vida máxima subiu e ele estava cheio, a vida acompanha (nunca desce).
import { atributos } from '../engine/criatura.js';
const NOVOS = ['reg', 'pers', 'vinc', 'evos', 'bat', 'hoje', 'presente', 'uni', 'sexo'];
export function vidaDeAntes(m) { if (!m.uni) return m.hp; if (m.uni.some(v => v < 0)) throw new Error('monstrinho antigo ficou mais fraco'); const { uni, ...sem } = m, antes = atributos(sem).hp; return m.hp === atributos(m).hp ? antes : m.hp; }
export function semIdentidade(j) {
  const c = JSON.parse(JSON.stringify(j));
  for (const m of [...(c.time || []), ...(c.armazem || [])]) { m.hp = vidaDeAntes(m); for (const k of NOVOS) delete m[k]; }
  if (c.itens && c.itens.petisco != null) { c.itens.petisco -= 3; if (c.itens.petisco <= 0) delete c.itens.petisco; }
  return c;
}
