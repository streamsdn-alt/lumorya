// Galerias do Farol (0.9.0): cinco salas embaixo do Farol. Todos os números são valores de teste.
// Posições em tiles da grade de cada sala (13×18): x de 1 a 11 e y de 3 a 16 são piso; as linhas 0 a 2 são a parede do fundo; a porta de entrar fica embaixo e a de seguir em cima.
export const TAMANHO = { w: 13, h: 18, porta: [6, 17], entrada: [6.5, 16.4], frente: [6.5, 3], volta: [6.5, 4.4] };
export const GUARDIAO = 'guardiao_farol';
export const GALERIA = {
  fagulha: 'farol',                      // abre com a Fagulha do Heitor
  gente: 4, sumiuEm: 25,                 // até quantos por grupo · segundos sem notícia para sair dele
  alcance: 4.5, folga: 0.4, apagaEm: 600,              // de quantos tiles se mexe numa peça · segundos de tolerância da rede nos cristais · segundos até um grupo vazio sumir
  premio: { fragmento: 12 },             // na primeira vitória do dia contra o Guardião
  boss: { nivel: 34, vida: 0.92, forca: 2.2, ia: 2, porPessoa: 0.8, apagaEm: 0.6, casca: 1.3, furiaEm: 0.25, descanso: 2 },   // casca: a defesa com a lanterna apagada · descanso: turnos entre um clarão e o próximo
};
// O que o Guardião sabe fazer. O Clarão só sai depois de um turno inteiro juntando luz.
export const GOLPES_DO_GUARDIAO = [
  ['gf_punho', { nome: 'Punho de Pedra', slot: 'basico', poder: 34, custo: 0, desc: 'Força 34.', cena: 'O chão inteiro treme' }],
  ['gf_facho', { nome: 'Facho da Lanterna', slot: 'marca', poder: 52, custo: 4, efeito: { status: 'cego', chance: 0.3 }, desc: 'Força 52, 30% de chance de cegar.', cena: 'A lanterna do peito vira um facho' }],
  ['gf_muralha', { nome: 'Muralha', slot: 'segunda_luz', poder: 0, custo: 6, efeito: { protege: 1 }, desc: 'Recebe metade do dano.', cena: 'Cruza os braços de pedra' }],
  ['gf_clarao', { nome: 'Clarão do Farol', slot: 'luz_plena', poder: 96, custo: 0, supremo: true, efeito: { certeiro: true }, desc: 'Força 96, nunca erra.', cena: 'Toda a luz guardada sai de uma vez' }],
].map(([id, h]) => [id, { el: 'dourada', nivel: 1, efeito: {}, visual: 'raio', tipo: h.poder ? 'ataque' : 'suporte', ...h }]);
export const FALAS_DO_GUARDIAO = {
  treme: 'A lanterna do Guardião está falhando...', apaga: 'A lanterna apagou! A pedra dele ficou mais dura.',
  junta: 'O Guardião junta toda a luz! Proteja-se, cure ou troque.', solta: 'A luz guardada vai sair!',
};
// peças: cristal (dura: segundos aceso; sem ela, fica aceso) · espelho (v: como começa, 0 = '/', 1 = '\\'; certo só no teste) · vigia: criatura que guarda uma peça
// fonte: de onde sai o facho e para onde ele vai · enfeites: [peça, x, y] (ocupam o tile)
export const CORREDORES = {
  gal1: { n: 1, nome: 'Porta Apagada', dica: 'Aponte a Lumbra para o cristal', fundo: 'galeria',
    pecas: [{ id: 'c1', tipo: 'cristal', x: 6, y: 7 }], vigias: [], enfeites: [['coluna', 2, 6], ['coluna', 10, 6], ['coluna', 2, 12], ['coluna', 10, 12], ['entulho', 1, 15], ['entulho', 11, 3]] },
  gal2: { n: 2, nome: 'Corredor dos Espelhos', dica: 'Leve a luz até o cristal', fundo: 'galeria', fonte: { x: 2, y: 14, dir: [0, -1] },
    pecas: [{ id: 'e1', tipo: 'espelho', x: 2, y: 8, v: 1 }, { id: 'e2', tipo: 'espelho', x: 10, y: 8, v: 1 }, { id: 'c1', tipo: 'cristal', x: 10, y: 4, facho: true }],
    vigias: [{ id: 'v1', sp: 'lelumo', est: 2, lv: 30, x: 9, y: 10, guarda: 'e2' }], enfeites: [['coluna', 5, 5], ['coluna', 5, 11], ['entulho', 11, 15], ['entulho', 1, 3]] },
  gal3: { n: 3, nome: 'Sala das Sombras', dica: 'Deixe os três acesos ao mesmo tempo', fundo: 'galeria',
    pecas: [{ id: 'c1', tipo: 'cristal', x: 2, y: 13, dura: 10 }, { id: 'c2', tipo: 'cristal', x: 10, y: 10, dura: 6 }, { id: 'c3', tipo: 'cristal', x: 2, y: 5, dura: 3 }],
    vigias: [{ id: 'v1', sp: 'ezuvi', est: 2, lv: 31, x: 9, y: 12, guarda: 'c2' }, { id: 'v2', sp: 'vizu', est: 2, lv: 32, x: 4, y: 6, guarda: 'c3' }], enfeites: [['coluna', 6, 9], ['coluna', 10, 5], ['entulho', 11, 15], ['entulho', 6, 13]] },
  gal4: { n: 4, nome: 'Fogueira', dica: 'O time descansa e o caminho fica guardado', fundo: 'galeria', pecas: [], vigias: [], fogueira: [6, 10], enfeites: [['coluna', 2, 5], ['coluna', 10, 5], ['entulho', 2, 14], ['entulho', 10, 14]] },
  gal5: { n: 5, nome: 'Salão do Guardião', dica: 'Ele acordou', fundo: 'salao', pecas: [], vigias: [], guardiao: [6.5, 10.5], enfeites: [['braseiro', 2, 5], ['braseiro', 10, 5], ['braseiro', 2, 14], ['braseiro', 10, 14]] },
};
export const ULTIMA = 5, salaN = n => 'gal' + n;
export const ehGaleria = sala => Object.hasOwn(CORREDORES, String(sala));
