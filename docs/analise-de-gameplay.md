# Lumorya: análise de gameplay (0.9.0, 27/12/2026)

Só análise. Nenhuma regra mudou. Números de `node tools/gameplay.mjs <ritmo|caminho|decisao|time|captura|apoio|ideias>` e `tools/partida.mjs`, com jogador automático. Gente de verdade joga diferente. Horas contadas a 45 vitórias por hora.

## Notas

| Critério | Nota | Por quê |
|---|---|---|
| Primeiros minutos | 9 | Primeira captura em 51 s e visita terminada em 59 s, no roteiro automático |
| Ambientes | 8 | Cada região tem cor e árvores próprias; o chão ainda é muito vazio |
| Menus | 8 | Uma tela só, claros |
| Exploração | 6 | Média de 1 criatura por tela; em cerca de um terço das telas, nenhuma (Pico: metade) |
| Captura | 6 | A luz é ótima, mas o bônus de vida baixa quase não se alcança |
| Decisão na luta | 4 | Apertar sempre o mesmo golpe vence os primeiros mestres |
| Mestres | 5 | A luz do time decide quase tudo antes da luta |
| Ritmo até o 30 | 7 | Uma novidade a cada 1 a 7 horas |
| Ritmo do 30 ao 60 | 4 | 15 a 23 horas entre um mestre e outro |
| Som | 4 | Só a cidade tem música própria |

## O que os números mostram

**Decisão na luta.** Time sorteado de cinco, no nível do mestre:

| Mestre | Só o golpe sem custo | O mais forte aceso | Pensando em luz, condição e troca |
|---|---|---|---|
| Bento, 8 | 100% | 99% | 98% |
| Yara, 14 | 100% | 100% | 99% |
| Caetano, 20 | 91% | 98% | 93% |
| Zuleica, 26 | 99% | 100% | 98% |
| Heitor, 30 | 62% | 92% | 84% |
| Damião, 38 | 48% | 82% | 76% |
| Neusa, 46 | 38% | 70% | 63% |
| Ícaro, 54 | 26% | 62% | 46% |
| Selene, 60 | 18% | 57% | 34% |

Os quatro primeiros mestres têm 3 ou 4 criaturas. Do Bento à Selene, apertar o golpe mais forte é igual ou melhor do que usar apoio e condição: 94 dos 320 golpes são de apoio e rendem pouco. Contra um time sorteado do nível 60, bater forte vence 66% e pensar vence 48%. Parte disso pode ser limite do jogador automático.

**Luz do time.** Com a luz certa, 98% a 100% de vitória contra os mestres de uma luz só; com a errada, 0% contra quatro deles, 23% contra a Zuleica e 71% contra o Caetano.

**Captura.** Três centelhas no time, Pilha de Cobre, Lumbra +2, nível 14:

| | Aponta com 20% de vida | Tenta chegar a 5% | Com um golpe que deixa 1 de vida |
|---|---|---|---|
| Centelha | 87% | 26% | 98% |
| Lampejo | 71% | 23% | 80% |
| Brilho | 33% | 12% | 49% |
| Fulgor | 20% | 5% | 25% |

Quem busca o bônus de 5% ou 1% derruba a criatura em 73% a 78% das vezes. O bônus existe, mas esperar por ele hoje é mau negócio.

**Ritmo.** Nível 30 em 22 h e 60 em 99 h. Entre novidades: até 7 h na ilha 1; 15, 19, 23 e 20 h na ilha 2.

**Caminhada.** 24 a 33 s da cidade até cada mestre da ilha 1; 34, 53 e 74 s na ilha 2. Está bom. O problema é o que se vê no caminho.

**Desempenho.** Com o processador freado 4 vezes: 50 a 68 quadros por segundo; a primeira medida, na cidade à noite e logo ao abrir, deu 24.

## Ordem que eu seguiria

1. **Golpe de contenção.** Um botão na luta com selvagem que bate fraco e nunca derruba, deixando 1 de vida. Faz valer o bônus de 5% e 1%.
2. **Mestres com personalidade.** Cinco criaturas não bastam: testado, a Yara e a Zuleica continuam perdendo 98% das vezes para um golpe só. O caminho é cada um ter uma jogada própria e avisada, como o Guardião das Galerias, e uma criatura que cubra a fraqueza do time.
3. **Apoio e condição mais fortes**, para que pensar vença mais do que bater.
4. **Mapa mais vivo.** De 44 para uns 65 pontos por região, com pequenos grupos e pontos de interesse nas áreas vazias, medindo o ouro e a experiência por hora antes e depois.
5. **Meio do caminho na ilha 2.** Uma novidade a cada 5 a 8 horas: Torre Afundada, chefes de região, pedidos em sequência.
6. **Músicas por região e de batalha.** Os pedidos já estão em `docs/musicas-ace-step.md`.

O que já estava em `docs/sugestoes-de-equilibrio.md` continua valendo: fragmentos no fim do jogo, preço das pilhas e as criaturas Obrox, Othumare e Wezi.

## Não medido

Jogadores reais, celular de verdade, duelos entre pessoas, a ilha 2 jogada inteira.
