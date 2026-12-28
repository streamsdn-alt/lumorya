// Personagem (1.14): as peças que o jogador escolhe para o lumeiro. Cada peça tem formatos (tipos) e uma paleta de cores.
// É a mesma lista para a tela (client/personagem.js), para o desenho (client/sprites/pessoas.js) e para o servidor, que só guarda o que estiver aqui.
// Cor livre (qualquer #rrggbb) continua valendo: é o que o guarda-roupa antigo gravava, e ninguém perde a cor que já tinha escolhido.
export const PECAS = {
  pele: { nome: 'Pele', cor: 'pele', cores: ['#fbe0c8', '#f2c19a', '#e0a878', '#c68a5a', '#9a6238', '#6e4326'] },
  cabelo: { nome: 'Cabelo', cor: 'cabelo', tipo: 'cabeloTipo', padrao: 'solto',
    tipos: [['solto', 'Solto'], ['curto', 'Curto'], ['franja', 'Franja'], ['espetado', 'Espetado'], ['longo', 'Longo'], ['rabo', 'Rabo'], ['tranca', 'Trança'], ['coque', 'Coque'], ['cacheado', 'Cacheado'], ['careca', 'Raspado']],
    cores: ['#1f1a24', '#5a3825', '#8a5a2b', '#c8502e', '#e8c15a', '#f4f0e6', '#8f6fd6', '#3fa3c8'] },
  olho: { nome: 'Olhos', cor: 'olho', tipo: 'olhoTipo', padrao: 'normal',
    tipos: [['normal', 'Normal'], ['cilios', 'Cílios'], ['sereno', 'Sereno'], ['brilhante', 'Brilhante'], ['oculos', 'Óculos']],
    cores: ['#2a1c33', '#6b3f1d', '#2f6fb8', '#2f8f46', '#7a4fc0', '#8a8f9c'] },
  roupa: { nome: 'Roupa', cor: 'roupa', tipo: 'roupaTipo', padrao: 'manto',
    tipos: [['manto', 'Vitral'], ['camiseta', 'Camiseta'], ['camisa', 'Manga longa'], ['colete', 'Colete'], ['casaco', 'Casaco'], ['macacao', 'Macacão'], ['vestido', 'Vestido'], ['capa', 'Capa']],
    cores: ['#7a62e0', '#ff8a3d', '#e23d4b', '#f2c744', '#3fa35c', '#22b8a6', '#3b6fd6', '#8f6fd6', '#f4f0e6', '#3a3340'] },
  calca: { nome: 'Calça', cor: 'calca', tipo: 'calcaTipo', padrao: 'comprida',
    tipos: [['comprida', 'Comprida'], ['bermuda', 'Bermuda'], ['saia', 'Saia'], ['listra', 'Com listra'], ['larga', 'Boca larga']],
    cores: ['#3b4a7a', '#2a2a3a', '#6b4a2f', '#7d8a3a', '#b0423c', '#8a8f9c', '#f0e6d2', '#5a3f8a'] },
  sapato: { nome: 'Sapato', cor: 'sapato', tipo: 'sapatoTipo', padrao: 'sapato',
    tipos: [['sapato', 'Sapato'], ['tenis', 'Tênis'], ['bota', 'Bota'], ['cano', 'Cano alto'], ['sandalia', 'Sandália']],
    cores: ['#7a4a2c', '#3a2a2a', '#1f1a24', '#7a4a2a', '#c23b3b', '#2f6fb8', '#f4f0e6', '#3fa35c', '#e0a030'] },
  chapeu: { nome: 'Cabeça', cor: 'chapeu', tipo: 'chapeuTipo', padrao: 'capuz',
    tipos: [['capuz', 'Capuz'], ['bone', 'Boné'], ['touca', 'Touca'], ['faixa', 'Faixa'], ['palha', 'Palha'], ['nenhum', 'Sem nada']],
    cores: ['#ffd98a', '#22b8a6', '#e23d4b', '#f2c744', '#3b6fd6', '#8f6fd6', '#3a3340', '#f4f0e6', '#ff8a3d'] },
};
export const GORRO_DE_NATAL = 'natal';   // 1.17: formato de boné que não está à venda: só para quem abriu um presente na árvore
export const ORDEM_DAS_PECAS = ['pele', 'cabelo', 'olho', 'roupa', 'calca', 'sapato', 'chapeu'];
const COR = /^#[0-9a-f]{6}$/i;
// Só passa o que o jogo conhece: cores em #rrggbb e formatos da lista. O resto é jogado fora (o que vem do navegador não é de confiança).
export function limparAparencia(v) {
  const o = {}; if (!v || typeof v !== 'object') return o;
  for (const k of ORDEM_DAS_PECAS) { const p = PECAS[k]; if (typeof v[p.cor] === 'string' && COR.test(v[p.cor])) o[p.cor] = v[p.cor].toLowerCase(); if (p.tipo && typeof v[p.tipo] === 'string' && p.tipos.some(t => t[0] === v[p.tipo])) o[p.tipo] = v[p.tipo]; }
  return o;
}
// um visual sorteado (botão "Sortear" do Personagem): rng() devolve um número em [0, 1)
export function aparenciaSorteada(rng) {
  const um = l => l[Math.floor(rng() * l.length)], o = {};
  for (const k of ORDEM_DAS_PECAS) { const p = PECAS[k]; o[p.cor] = um(p.cores); if (p.tipo) o[p.tipo] = um(p.tipos)[0]; }
  return o;
}
