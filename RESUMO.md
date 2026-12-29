# Lumorya: resumo do jogo

Versão 0.33.0, de 29/12/2026. Atualizar a cada versão nova.
Endereço: https://lumorya.62-238-100-134.sslip.io

RPG em 2.5D com pixel art, online, jogado no navegador e feito para o celular em pé. Você é um **Lumeiro**: explora ilhas, enfrenta criaturas feitas de luz e as captura apontando a **Lumbra**, a sua lanterna.

## Mundo

| Ilha do Farol | Níveis | Ilha do Vitral | Níveis |
|---|---|---|---|
| Cidade do Farol | cidade | Vitral | cidade |
| Campos Dourados | 1 a 8 | Cânion Âmbar | 30 a 38 |
| Floresta Verdante | 8 a 14 | Pico Boreal | 38 a 46 |
| Lago Anil | 14 a 20 | Ruínas Altas | 46 a 53 |
| Vulcão Rubro | 20 a 30 | Ruínas Fundas | 53 a 60 |
| | | Enseada do Cais | sem nível |

Duas ilhas à parte, cada uma com o seu mapa: a **Fenda Sombria** (níveis 55 a 60, a maior região do jogo, com sete lugares e um porto seguro) e o **Altar dos Celestiais** (calmo, aberto para visita). O Seu Quirino leva de barco a qualquer uma das quatro terras.

No Altar, um arco de pedra guarda as sete gemas, que acendem em sequência; o celestial desce dentro dele. A **Dona Benedita** cuida das luzes e diz os horários. Na Fenda, o **Seu Amaro** vigia o porto com a lanterna, um gigante dorme no Vale das Costelas e o Trono Partido fica no alto, a nordeste.

O dia do jogo dura 12 minutos: 6 de dia (6h às 18h) e 6 de noite (18h às 6h). São 33 criaturas de dia e 30 de noite; as 7 da raridade Fulgor andam a qualquer hora. A noite é clara, com um luar azulado, e os menus ficam roxos com borda prateada. Cristais, cogumelos, brasas e flores ficam acesos com um halo suave, e as luzes da margem ondulam na água. Os níveis são misturados dentro de cada região, os moradores têm o nome em cima da cabeça e dá para sentar nos bancos. No chat, `/:nick` manda mensagem só para a pessoa, `/todos` fala com o servidor, `/grupo` com o grupo e `//grupo nick` convida. Há clãs de até 20 pessoas: a Magna, na praça, funda por 1000 de ouro e cuida de vice-líderes e membros; o Cássio mostra o ranking (duelos, Vigília, caçada em grupo e Disputa do Farol); `/clan` fala só com o clã.

As cidades têm ruas com calçada, um caminho até cada porta e a praça das sete luzes. As portas se abrem quando alguém entra. O farol, as casas, a muralha e os bancos seguem a mesma paleta: índigo, creme, latão e vitral. Para ir à outra ilha, fale com o Seu Quirino, ao sul da praça do farol; ele também traz de volta, no cais da Enseada. Vitral tem casas de frente para a rua, cada uma com o seu vitral, e um canal em volta. O Bonde de Luz leva das duas cidades até a rua das casas.

Cada região tem a cor do que se sente ali: dourado é esperança e casa, verde é cuidado, azul é memória, vermelho é coragem, rosa é vínculo e violeta é perda. Longe do jogador a cor fica adormecida; quando a Fagulha da região volta, ela desperta.

## Vida no mundo

- **Começo:** um fio de luz no chão leva à Anselma, depois aos Campos Dourados. Os botões da tela aparecem conforme passam a fazer sentido. A primeira captura segue a tabela normal, sem certeza.
- **Companheiro:** parado ao seu lado, ele bebe na beira da água, treme na neve, se alegra na região da cor dele, cochila à noite e brinca com a criatura de outra pessoa. Só visual.
- **Histórias:** Dona Alzira, Flora, Abel, Raul, Celina, Dona Benedita e Seu Amaro contam uma história em três partes, uma por dia. Ficam no Diário. Sem prêmio.
- **Quem voltou** (0.32.0): depois de cada Fagulha a região floresce e, no lugar que estava fechado (forno, árvore das flautas, redes, tina, tear, trenó, escola), alguém volta e reencontra a criatura que ficou esperando. Cada pessoa vê a sua própria história; não dá prêmio (`content/voltas.js`, `client/mundo/voltas.js`, `verVolta`).
- **Mirante do Farol** (0.32.0): pelo arco da sala do Farol. A pessoa sobe a torre em 3D, em volta da coluna, com a criatura atrás, e desce o mesmo caminho; um toque pula e "menos movimento" só escurece (`client/subida.js`, `client/tres/farol3.js`, números em `TORRE3`). As duas ilhas vistas de cima, com sete vidros que acendem conforme as Fagulhas (`client/mirante.js`).
- **Segredos da lanterna** (0.31.0): onze peças com um vidro apagado, uma em cada região e duas que pedem duas pessoas. Apontar a luz certa (a de uma criatura acordada do time) acorda uma lembrança; não gasta nada e não dá prêmio. As nove primeiras contam a viagem do Miúdo até o Seu Amaro; o que foi achado fica no Diário. Regras em `content/lembrancas.js` e `engine/lembrancas.js`; cenas em `client/mundo/lembrancas.js`.
- **Acontecimentos:** uma noite de cada cinco tem chuva de luz (Lago Anil e Ruínas Altas) e outra tem o canto das criaturas (Floresta Verdante e Pico Boreal), na mesma hora para todos. Sem prêmio.
- **Conta:** a pessoa apaga a própria conta em Opções, Conta, com a senha. Nada dela fica no banco.

## Criaturas

- 77 criaturas, mais 3 celestiais, únicos no servidor. Cada celestial fica 30 dias com quem o capturou.
- Sete luzes, cada uma forte contra a próxima: Rubra, Âmbar, Dourada, Verdante, Boreal, Anil e Violeta.
- Cinco raridades: Centelha, Lampejo, Brilho, Fulgor e Esplendor.
- Prismático: a versão rara, com corpo de luz branca e as sete cores.
- As que evoluem mudam nos níveis 12 e 26. Golpes por forma: 2, 3 e 4.

## Batalha e captura

- Por turnos, num ritmo só, com energia e 21 misturas de luz. O cenário tem relevo e a luz dos golpes cai nele. Os mestres avisam a grande jogada um turno antes.
- Criatura de nível maior que a sua mais forte corre atrás e não deixa fugir; na Fenda, todas. As cidades e os Campos Dourados são seguros. Os números ficam em `FEROZ`, em `content/regras.js`.
- Prismas não se compram: 1 em 250 nas selvagens da mesma luz (nível 14 ou mais) e 1 em 25 nos chefes. Os lendários, 1 em 8, só dos lendários.
- Conter: golpe que nunca derruba a criatura solta.
- Formas da Luz: com energia guardada, a criatura acende por 3 turnos e cresce. Brasa (nível 6, +12%), Chama (18, +18%) e Clarão (36, +25%). Não vale em duelo.
- Captura mais fácil com pouca vida: com 5% ou menos, chance 25% maior; com 1% ou menos, 50% maior.
- Pilhas de Cobre, Prata e Ouro alimentam a Lumbra.

## Progresso

- 21 missões principais, 15 de moradores e 3 tarefas por dia.
- As Fagulhas dos mestres aumentam o nível máximo, de 10 até 60.
- A Lumbra melhora até +20, com ouro e Fragmentos de Luz.

## Desafios

- Galerias do Farol: cinco salas e um Guardião em três partes.
- Torre Afundada: 20 andares, do nível 30 ao 60, cada um com uma regra.
- Celestiais no Altar: 12h, 18h e 21h.

## Com outras pessoas

- Loja de rua: até nove criaturas à venda, numa das vagas marcadas ao redor da rua (24 na Cidade do Farol, 18 em Vitral). Quem compra vê força, golpes, jeito e se é Prismático antes de confirmar. Ofertas e recados ficam guardados para quem está fora.
- Quem fica parado mais de 75 segundos aparece cochilando, com três Zs.
- Até 100 pessoas ao mesmo tempo e grupos de até quatro.
- Caçada em grupo, Vigília (13h, 16h e 20h) e Disputa do Farol (19h e 22h).
- Chat, amigos, trocas, mercado entre jogadores e casa própria. Visita só se o dono abrir.
- Conversa segura: palavrão, telefone, e-mail e site viram "•••", também nos recados de loja; apelido ofensivo não passa. No chat, tocar no nome mostra Bloquear e Denunciar. As denúncias ficam no banco com as últimas falas da pessoa e são lidas com `node tools/denuncias.mjs <banco>`. Regras e privacidade em `/regras`.

## Por dentro

- Motor próprio em JavaScript. O mundo e as batalhas são desenhados em 2.5D com three.js 0.188 (licença MIT); a casa em edição e os aparelhos sem WebGL usam Canvas 2D. Servidor em Node.js, com SQLite e WebSocket.
- O servidor decide captura, batalha, ouro e prêmios. O navegador só mostra.
- Modo foto (`client/foto.js`): só desenho no aparelho, nada vai ao servidor. O jogo pode ficar como ícone na tela, em tela cheia, sem guardar página velha (não há service worker).
- A página sai em partes: a arte e o código ficam guardados no navegador, e uma versão nova só baixa o que mudou.
- Projeto separado do Box World.
- Sons feitos na hora, sem arquivo: uma melodia curta por criatura, um golpe por luz e um som de fundo por região, de dia e de noite. Só a música é gravada.

## Ainda falta

- Músicas novas.
- Abrir a venda da loja (só aparência; a vitrine existe, mas está fechada).
- Endereço .com.br.
- Teste com várias pessoas em celulares de verdade.

## Regras que mudaram na 0.21.0

- Lumbra: até o +5 sobe sempre; depois a chance cai aos poucos, de 95% até 40% no +20. Se não der, volta de 1 a 5 níveis, nunca abaixo do +5. O Selo segura o nível. A tela mostra a chance e quantos níveis volta.
- A aparência do lumeiro é escolhida uma vez, no começo. Depois só mudam peças ganhas ou compradas.
- Loja de rua: as setas das vagas só aparecem depois de tocar em Loja.
