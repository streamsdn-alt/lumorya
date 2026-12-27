// Leva docs/origem/lumorya-dados.json para dentro do jogo: node tools/dados.mjs  →  content/dados.js
// Só saem as criaturas de ATIVAS (as que já têm arte). Para abrir uma etapa nova, acrescente os nomes aqui e rode de novo.
import { readFileSync, writeFileSync } from 'node:fs';
import { RETOQUES } from './retoques.mjs';
const D = JSON.parse(readFileSync(new URL('../docs/origem/lumorya-dados.json', import.meta.url), 'utf8'));
const ATIVAS = ['Quibo', 'Mulbi', 'Lelumo', 'Nubru', 'Fliku', 'Plibo', 'Ezuvi', 'Zefiko', 'Mofru', 'Trizo', 'Ogalu', 'Vizu', 'Orek', 'Hesvi', 'Dalquo', 'Auken', 'Sorvhael',
  'Lhumbe', 'Glyvu', 'Yulmi', 'Dhoskel', 'Trundi', 'Ulvane', 'Bhorum', 'Ioruamel',
  'Gludo', 'Xufi', 'Lhozi', 'Barug', 'Ghunko', 'Bipru', 'Uivro', 'Caziro', 'Vorgu', 'Naluve', 'Karkub', 'Fopi',
  'Fizco', 'Yurzo', 'Vimbo', 'Ozen', 'Druvo', 'Gombu', 'Kezun', 'Suvra', 'Obrox', 'Varkhendu',
  'Duxi', 'Tobrun', 'Nhoko', 'Hargo', 'Ivivi', 'Pazelo', 'Uzhelo', 'Wezi', 'Ubrak', 'Othumare',
  'Nipro', 'Qizu', 'Huomi', 'Pufru', 'Umolo', 'Zuivo', 'Eilhume', 'Zondru', 'Gromval', 'Yelune',
  'Razhi', 'Pimfu', 'Dobrak', 'Unkelo', 'Okhu', 'Trive', 'Zhuma', 'Loyru', 'Zeptu', 'Kuzael'];
const chave = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const luzes = Object.fromEntries(Object.entries(D.luzes).map(([n, l]) => [chave(n), { nome: n, cor: l.cores[0], brilho: l.cores[1], escura: l.cores[2], regiao: l.regiao, vence: chave(l.vence) }]));
const criaturas = ATIVAS.map(nome => { const c = D.criaturas.find(q => q.nome === nome); if (!c) throw new Error('Falta ' + nome);
  const a = c.atributos_base_luz_plena, r = RETOQUES[nome] || {}, visual = r.v || (Array.isArray(c.visual) ? c.visual : [c.visual]);
  return { id: chave(nome), fases: r.f || c.fases, luz: chave(c.luz), raridade: chave(c.raridade), perfil: c.perfil, regiao: c.regiao, montaria: c.montaria ? chave(c.montaria) : null, base: [a.vida, a.ataque, a.defesa, a.velocidade], visual,
    golpes: c.golpes.map((g, k) => ({ nome: r.g?.[k]?.[0] || g.nome, slot: g.slot, energia: g.energia, nivel: g.nivel_minimo, tela: r.g?.[k]?.[1] || g.animacao, efeito: g.efeito, codigo: g.codigo })) }; });
const linha = o => '  ' + JSON.stringify(o);
writeFileSync(new URL('../content/dados.js', import.meta.url), `// Gerado por tools/dados.mjs a partir de docs/origem/lumorya-dados.json. Não edite à mão.
export const LUZES = ${JSON.stringify(luzes, null, 2)};
export const CRIATURAS = [\n${criaturas.map(linha).join(',\n')}\n];
// por nível: [experiência para subir, experiência por vitória, ouro por vitória]
export const TABELA_XP = [\n${D.xp.map(x => linha([x.para_subir, x.por_vitoria, x.ouro_vitoria])).join(',\n')}\n];
// por nível da Lumbra: [sucesso em %, ouro, fragmentos]
export const TABELA_LUMBRA = [\n${D.lumbra.map(l => linha(l)).join(',\n')}\n];
`);
console.log(criaturas.length, 'criaturas');
