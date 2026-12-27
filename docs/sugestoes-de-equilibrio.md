# Lumorya: economia e equilíbrio

Só sugestões. Nenhuma regra do documento foi mudada.

Os números vêm de contas exatas sobre as tabelas do jogo e de lutas simuladas entre todas as criaturas, com jogador automático (`node tools/equilibrio.mjs`). Gente de verdade joga diferente: antes de mexer nas criaturas, vale confirmar com partidas reais.

## O que está bom

- **Ritmo de nível.** São 992 vitórias até o nível 30 e 4.455 até o 60. A 45 por hora, dá 22 e 99 horas, igual ao documento.
- **Ouro no nível 10.** Fica em cerca de 590 só com batalhas, dentro da faixa de 300 a 1.500.
- **Lutas.** Duram de 6 a 8 turnos entre jogadores automáticos, e nenhuma fica eterna.
- **Refinaria.** Não há como ganhar ouro comprando, refinando e vendendo.

## O que eu mudaria, por ordem de importância

### 1. Faltam fragmentos, não ouro

| Lumbra | Ouro médio | Fragmentos médios | Vitórias só para os fragmentos |
|---|---|---|---|
| +10 | 2.459 | 65 | 325 |
| +15 | 31.363 | 445 | 2.225 |
| +18 | 209.365 | 2.109 | 10.545 |
| +20 | 1.002.371 | 8.697 | 43.485 |

Quem chega ao 60 juntou uns 304 mil de ouro e uns 890 fragmentos só com vitórias. Os fragmentos param perto do +16 e sobram mais de 200 mil de ouro sem uso. O +20 pediria perto de mil horas.

**Sugestão:** a queda de fragmento crescer com o nível da criatura vencida: 1 até o nível 29, 2 do 30 ao 44, 3 do 45 em diante. Ou a Iolanda trocar ouro por fragmentos, com limite por dia.

### 2. As pilhas caras quase nunca compensam

Gasto médio em pilhas por captura, com a Lumbra em +0:

| Raridade | Cobre | Prata | Ouro |
|---|---|---|---|
| Centelha | 32 | 100 | 343 |
| Lampejo | 80 | 200 | 600 |
| Brilho | 200 | 429 | 1.200 |
| Fulgor | 400 | 857 | 2.400 |
| Esplendor | 1.600 | 3.000 | 8.000 |

A Prata custa quase 4 vezes o Cobre e a de Ouro 15 vezes, mas a chance no máximo dobra ou triplica. Elas só valem quando o tempo aperta, como no lendário.

**Sugestão:** baixar a Prata de 30 para perto de 18 e a de Ouro de 120 para perto de 45, ajustando a refinaria junto. As chances ficam como estão.

### 3. Raro nem sempre é mais forte

No nível 60, o Lampejo vence 57% das lutas, o Brilho 50%, a Centelha 48%, o Esplendor 49% e o Fulgor só 43%. O documento esperava 47% para a Centelha e 60% para o lendário.

- **Fortes demais:** Hargo, Nipro, Qizu, Lhozi e Hesvi, com 79% a 83%.
- **Fracos demais:** Obrox (Fulgor) e Othumare (lendário), com 15%; Wezi, com 17%.

**Sugestão:** olhar primeiro os golpes de Obrox, Othumare e Wezi. Resultado tão baixo pode ser golpe que o jogador automático não sabe usar, e não atributo ruim.

### 4. As luzes estão mais desiguais do que o documento diz

No nível 30, a Anil vence 60%, a Boreal 57%, a Rubra 42% e a Âmbar 39%. O documento falava em 49% a 51%. No nível 8, a Verdante vence só 32%, e ela é uma das iniciais.

**Sugestão:** conferir os golpes que chegam nas evoluções da Âmbar e da Rubra, e o golpe básico da Verdante. Meta: todas entre 45% e 55%.

### 5. Três níveis a mais é uma parede no começo

Com uma criatura só, contra um selvagem do mesmo nível, a vitória é de 57% e sobra um quarto da vida. Contra um com 3 níveis a mais, cai para 2% no nível 3 e 32% no nível 60.

**Sugestão:** mostrar no mapa o nível do selvagem em outra cor quando ele estiver 2 ou mais acima. É só aviso, sem mexer na conta.

### 6. As tarefas do dia perdem valor

No nível 5 pagam o mesmo que 18 vitórias. No 60, o mesmo que 5.

**Sugestão:** pagar sempre perto de 10 vitórias do nível da pessoa e trocar parte do prêmio por fragmentos, o que também ajuda no item 1.

### 7. O trecho do 30 ao 60 é longo e repetido

São cerca de 3.460 vitórias, umas 77 horas, com poucos mestres no caminho. É o melhor lugar para as **dungeons** que você pediu: salas em sequência, com experiência e fragmentos melhores que os da caça comum.

## Se for escolher só três

1. Mais fragmentos no fim do jogo.
2. Prata e Ouro mais baratas.
3. Revisar Obrox, Othumare e Wezi.
