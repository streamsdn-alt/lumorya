// A loja no servidor: quem tem direito a quê. Não há pagamento aqui: comprar responde que ainda não abriu.
// Os direitos ficam no banco, separados do progresso, e são conferidos a cada uso. `ate` nulo = para sempre.
import { VITRINE, ASSINATURA, GESTOS, GESTO, VENDA_ABERTA, gestoLivre } from '../content/vitrine.js';

const nao = motivo => ({ ok: false, motivo }), DIA = 86400000;
export function criarDireitos(db, agora = () => Date.now()) {
  const vale = (conta, item) => !!db.um('SELECT 1 x FROM direitos WHERE conta = ? AND item = ? AND (ate IS NULL OR ate > ?)', conta, item, agora());
  const D = {
    assina: conta => vale(conta, ASSINATURA.id),
    tem: (conta, item) => vale(conta, item) || (!!VITRINE[item] && ASSINATURA.da.includes(VITRINE[item].tipo) && D.assina(conta)),
    lista: conta => db.todos('SELECT item, ate FROM direitos WHERE conta = ? AND (ate IS NULL OR ate > ?)', conta, agora()),
    // só o dono do servidor chama (server/direitos.mjs) e, um dia, a confirmação do pagamento
    dar(conta, item, { dias = null, origem = 'dono' } = {}) {
      if (item !== ASSINATURA.id && !Object.hasOwn(VITRINE, item)) return nao('Item desconhecido.'); if (item === ASSINATURA.id) dias ||= ASSINATURA.dias;
      const t = agora(), v = db.um('SELECT ate, entregue FROM direitos WHERE conta = ? AND item = ?', conta, item), ate = dias ? Math.max(t, v && v.ate || 0) + dias * DIA : null;   // assinar de novo soma ao que falta
      db.faz('INSERT OR REPLACE INTO direitos (conta, item, origem, desde, ate, entregue) VALUES (?, ?, ?, ?, ?, ?)', conta, item, origem, t, ate, v ? v.entregue : 0); return { ok: true, ate };
    },
    tirar(conta, item) { db.faz('DELETE FROM direitos WHERE conta = ? AND item = ?', conta, item); return { ok: true }; },
  };
  return D;
}
export function criarLoja({ db, hub, agora, direitos, bloqueio }) {
  const ultimo = new Map();
  const L = {
    // os móveis entram uma vez na casa de quem ganhou o direito
    entregar(eu) {
      const s = hub.sessao(eu); if (!s) return; const l = db.todos("SELECT item FROM direitos WHERE conta = ? AND entregue = 0 AND item LIKE 'movel:%'", eu); if (!l.length) return;
      db.transacao(() => { hub.creditar(eu, j => { for (const { item } of l) { const k = item.slice(6); j.casa.guardados[k] = (j.casa.guardados[k] || 0) + 1; } }); db.faz("UPDATE direitos SET entregue = 1 WHERE conta = ? AND item LIKE 'movel:%'", eu); });
    },
    ver(eu) { L.entregar(eu); const a = direitos.lista(eu).find(x => x.item === ASSINATURA.id); return { ok: true, aberta: VENDA_ABERTA, tenho: Object.keys(VITRINE).filter(k => direitos.tem(eu, k)), assina: a ? a.ate : null }; },
    comprar() { return nao('As compras ainda não abriram. Por enquanto, dá para experimentar.'); },
    gesto(eu, g) {
      if (typeof g !== 'string' || !Object.hasOwn(GESTOS, g)) return nao('Gesto desconhecido.'); if (!gestoLivre(g) && !direitos.tem(eu, 'gesto:' + g)) return nao('Esse gesto é da loja.');
      const t = agora(); if (t - (ultimo.get(eu) || 0) < GESTO.espera) return nao('Calma!'); ultimo.set(eu, t); const mid = hub.mundoDe(eu); if (mid) for (const o of hub.noMundo(mid)) if (o !== eu && !bloqueio(eu, o)) hub.avisar(o, { t: 'gesto', de: eu, g }); return { ok: true, g };
    },
  };
  return L;
}
