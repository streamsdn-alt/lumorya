// As luzes que esperam a de outra pessoa (segredos a dois). Vive só na memória do servidor: se ele reinicia ou alguém cai, a luz apaga e nada se perde.
import { LEMBRANCA_REGRA as R } from '../content/lembrancas.js';
export class Pares {
  constructor() { this.m = new Map(); }
  vivas(id, agora) { const L = (this.m.get(id) || []).filter(q => q.ate > agora); if (L.length) this.m.set(id, L); else this.m.delete(id); return L; }
  // cada pessoa tem uma lanterna: uma luz nova dela apaga a anterior. Devolve quem segura a outra cor, ou null. pode(quem): a outra pessoa continua ali?
  acender(id, luz, quem, agora, pode = () => true) {
    const L = this.vivas(id, agora).filter(q => q.quem !== quem && q.luz !== luz && pode(q.quem)), par = L[0]; if (par) { this.m.delete(id); return par.quem; }
    this.m.set(id, [...L, { luz, quem, ate: agora + R.dura * 1000 }]); return null;
  }
  apagar(quem) { const ids = []; for (const [id, L] of this.m) if (L.some(q => q.quem === quem)) { ids.push(id); const s = L.filter(q => q.quem !== quem); if (s.length) this.m.set(id, s); else this.m.delete(id); } return ids; }
}
