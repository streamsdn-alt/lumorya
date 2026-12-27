// Jogar junto (0.11.0): o grupo, a caçada, a Vigília (sala com hora marcada) e a Disputa do Farol. Todos os números são valores de teste.
export const MUNDO = { max: 100, perto: 480, longeMs: 3000, cheio: 25, folgaMs: 6 };   // max: online ao mesmo tempo · perto: pixels em que cada passo é mandado na hora · longeMs: de quanto em quanto tempo quem está longe recebe a posição · cheio e folgaMs: com muita gente junta, os passos saem mais espaçados
export const GRUPO = { max: 4, convite: 60000, volta: 5 * 60000 };                     // volta: quanto tempo o lugar de quem caiu fica guardado
export const CACADA = { min: 2, porPessoa: 5, dura: 20, minhas: 2, premio: { fragmento: 4 } };   // dura: minutos · minhas: quantas cada um precisa vencer ou capturar para ganhar · prêmio uma vez por dia
// Horas de Brasília. O Altar abre às 12h, 18h e 21h: nada aqui cai junto com ele.
export const VIGILIA = { horas: [13, 16, 20], fuso: -3, dura: 20, ondas: 5, porPessoa: 1, minhas: 2, niveis: [-2, -1, 0, 0, 1], quantas: [1, 2, 2, 2, 3], premio: { fragmento: 5 } };   // ondas: cada uma pede porPessoa vitórias de cada um que está na sala · niveis: em relação à criatura mais forte de quem luta
export const DISPUTA = { horas: [19, 22], fuso: -3, dura: 20, min: 2, defesa: 4, espera: 30 };   // defesa: criaturas que guardam o Farol · espera: segundos para tentar de novo depois de perder. O prêmio é só visual
export const horasDe = E => E.horas.map(h => h + 'h').join(', ').replace(/, ([^,]*)$/, ' e $1');
