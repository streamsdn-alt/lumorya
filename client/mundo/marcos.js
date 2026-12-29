// Os marcos dos biomas na tela (1.25): vulcão, montanhas, lago de lava, cachoeira… A posição vem de content/marcos.js; o desenho, de cenario-dados.js.
// 2.0: nenhum marco passa do tamanho de uma casa (uns cinco tiles); as medidas do clarão são as do desenho inteiro e caem pela metade aqui.
import { arte, dados, telaDe, luzDe } from './arte.js';
const marco = (nome, o = {}) => { const { corre = null, clarao = null, sobe = 0, ...resto } = o; return { q: arte(nome, { corre }), sobe: Math.round(sobe / 2), ...(clarao ? { clarao: clarao.map((v, i) => i < 3 ? v / 2 : v) } : {}), ...resto }; };
const LUZ = '255,120,50';
// o que a Fenda engoliu perde a cor de onde veio e ganha a da pedra dela; o desenho é o mesmo
const breu = p => { const l = luzDe(p); return [12 + l * 0.6, 8 + l * 0.5, 30 + l * 0.8].map((v, i) => Math.round(v * 0.88 + p[i] * 0.12)); }, apagado = nome => ({ q: [telaDe(dados(nome), breu)] });
export function criarMarcos() {
  const d = {
    g_vulcao: marco('g_vulcao', { corre: 'lava', ambiente: 'vulcao', sobe: -6, clarao: [94, 30, 90, LUZ] }), g_lava: marco('g_lava', { corre: 'lava', ambiente: 'lago_lava', sobe: -4, clarao: [98, 70, 110, LUZ] }),
    altar_celeste: marco('altar_celeste', { ambiente: 'sete_luzes', clarao: [120, 170, 150, '226,220,255'] }), trono_partido: marco('trono_partido', { ambiente: 'trono', clarao: [24, 100, 60, '176,110,255'] }), esqueleto: marco('esqueleto', { ambiente: 'sono_do_gigante' }),   // 0.25.0
    g_monte: marco('g_monte', { ambiente: 'neve_alta', sobe: -6 }), g_gelo: marco('g_gelo', { ambiente: 'brilhos', sobe: -6 }),
    g_mina: marco('g_mina', { sobe: -8, clarao: [118, 122, 26, '255,206,110'] }),
    g_carvalho: marco('g_carvalho', { ambiente: 'folhagem', sobe: -4 }), g_cogumelos: marco('g_cogumelos', { ambiente: 'esporos', sobe: -4 }),
    g_templo: marco('g_templo', { ambiente: 'brilhos', sobe: -4 }), g_templo_breu: { ...apagado('g_templo'), ambiente: 'brilhos', sobe: -4 }, g_arco: marco('g_arco', { sobe: -5 }), g_arco_breu: { ...apagado('g_arco'), sobe: -2 }, g_monte_breu: { ...apagado('g_monte'), sobe: -3 },
    g_ferro: marco('g_ferro', { ambiente: 'brilhos', sobe: -4 }), g_nau: marco('g_nau', { sobe: -4 }), g_santuario: marco('g_santuario', { sobe: -4, clarao: [71, 100, 30, '255,206,110'] }), g_mangue: marco('g_mangue', { ambiente: 'folhagem', sobe: -6 }),
  };
  return d;
}
