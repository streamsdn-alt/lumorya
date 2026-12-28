// Apagar a própria conta (0.26.0): sai de tudo que é compartilhado e não deixa linha nenhuma da pessoa no banco. Só a própria pessoa pede, com a senha.
export function apagarDoBanco(db, id) {
  db.transacao(() => {
    for (const [t, ...cols] of [['sessoes', 'conta'], ['amizades', 'a', 'b'], ['membros', 'conta'], ['historico', 'a', 'b'], ['correio', 'para', 'de'], ['correio_envios', 'de', 'para'], ['direitos', 'conta'], ['banca', 'dono'], ['recados_loja', 'para', 'de'], ['avisos', 'conta'], ['cla_membros', 'conta'], ['denuncias', 'contra']]) for (const c of cols) db.faz(`DELETE FROM ${t} WHERE ${c} = ?`, id);
    db.faz('UPDATE denuncias SET de = 0 WHERE de = ?', id);   // a denúncia que a pessoa fez continua valendo, sem dizer de quem veio
    db.faz('UPDATE mundos SET dono = 0 WHERE dono = ?', id); db.faz('DELETE FROM contas WHERE id = ?', id);
    const u = Number((db.um("SELECT valor FROM meta WHERE chave = 'ultimaConta'") || {}).valor || 0); if (id > u) db.faz("INSERT INTO meta (chave, valor) VALUES ('ultimaConta', ?) ON CONFLICT (chave) DO UPDATE SET valor = excluded.valor", String(id));   // o número nunca volta para outra pessoa
  });
}
