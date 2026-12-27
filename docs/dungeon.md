# Galerias do Farol

No jogo desde a 0.9.0 (aprovada em 27/12/2026). Os números são valores de teste e ficam em `content/galeria.js`; as regras, em `engine/galeria.js`. As condições abaixo são provadas em `tests/v090.test.js`, e `tools/galerias.mjs` (sala por sala) e `tools/galerias2.mjs` (em dupla) jogam tudo no navegador.

**Ideia:** embaixo do Farol há galerias antigas e sem luz. O jogador entra com a Lumbra e reacende sala por sala. É o único lugar onde a lanterna resolve caminho, não só captura.

- **Onde:** Ilha 1, porta dentro do Farol. Abre com a Fagulha do Heitor (nível 30).
- **Tempo:** 12 a 15 minutos. Sozinho ou em até 4.
- **Tamanho:** cinco salas, sempre de baixo para cima na tela em pé.

| Sala | O que acontece | Papel | Tempo |
|---|---|---|---|
| 1. Porta Apagada | Um cristal na frente da porta. Apontar a Lumbra acende e abre. Sem inimigo. | ensina | 1 min |
| 2. Corredor dos Espelhos | Dois espelhos levam a luz até o cristal. Uma luta, nível 30. | testa | 3 min |
| 3. Sala das Sombras | O cristal apaga depois de alguns segundos: é preciso escolher a ordem. Duas lutas, nível 31 e 32. | vira o jogo | 4 min |
| 4. Fogueira | Cura o time, guarda o ponto e mostra o chefe dormindo atrás da grade. | descanso | 1 min |
| 5. Guardião do Farol | Chefe de nível 34, de 10 a 14 turnos. | auge | 4 min |

**Chefe em três partes**
1. Lanterna acesa: ataca normal.
2. Com 60% de vida, a lanterna apaga e a defesa sobe. O texto avisa um turno antes.
3. Com 25%, junta força por um turno inteiro e solta o golpe mais forte. Dá para proteger, curar ou trocar.

**Se perder:** volta para a fogueira, não para a entrada. A sala já resolvida continua resolvida até o dia virar.

**Prêmio:** 12 fragmentos na primeira vitória do dia. Depois, só o prêmio comum das lutas.
- Hoje a Lumbra +15 pede uns 445 fragmentos, ou 2.225 vitórias comuns. Com a dungeon, seriam 37 dias entrando uma vez por dia, sem contar as lutas normais.
- O servidor decide o prêmio e guarda o dia, como nas missões diárias.
- O Guardião não pode ser capturado e não dá poder extra.

**Depois, se der certo:** Torre Afundada, na Ilha 2, nível 45 a 60, com o mesmo esqueleto e a maré no lugar dos espelhos.

**Custo de arte:** cerca de 8 imagens: 2 do Guardião, 2 de chão e parede, 1 de cristal e espelho, 1 da porta e da fogueira, 2 fundos de batalha.

**O que conferir antes de publicar:** um jogador automático termina as cinco salas; o chefe fica entre 10 e 14 turnos com time de nível 30 a 34; toda porta tem solução; entrar duas vezes no mesmo dia não paga duas vezes; quem cai no meio volta para a fogueira.
