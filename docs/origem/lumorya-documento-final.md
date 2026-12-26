# Lumorya: documento final

Versão 1.0 para o piloto, 26 de dezembro de 2026. Este documento substitui os anteriores.

## Prompt para o Claude

Copie este texto e mande no chat do Box World, junto com este documento e o arquivo de dados.

```
Claude, este documento é a especificação de um jogo novo chamado LUMORYA. Leia tudo antes de começar.

Onde ler: se eu mandei o link da página, ela traz junto os arquivos lumorya-documento-final.md (o texto inteiro) e lumorya-dados.json (criaturas, golpes, tabelas e todos os prompts de imagem). Liste os arquivos do artefato e leia os dois. Se eu anexei os arquivos, use os anexos. Se não conseguir abrir algum, me avise antes de seguir; não invente o conteúdo.

O QUE É
Lumorya é um jogo à parte, criado a partir do Box World. Não é uma atualização do Box World nem uma troca de textos por cima dele. É um mundo novo, com história, criaturas, personagens, mapa e regras próprias, que reaproveita a base técnica que você já construiu e tudo o que você aprendeu fazendo o Box World neste chat.

COMO USAR O BOX WORLD
1. Parta da última versão do Box World, que está bem avançada. O código e os sistemas reais são a sua fonte de verdade, não a sua memória.
2. Reaproveite o que já funciona: mapa, movimento, multiplayer, contas, batalha por turnos, inventário, troca, duelo, casas, montarias, missões, menus e painel administrativo.
3. Traga também as lições: erros já corrigidos, ajustes de desempenho, controles no celular e proteções contra fraude. Não repita problema que já foi resolvido lá.
4. Onde este documento e o Box World forem diferentes, vale este documento. Onde este documento não disser nada, mantenha o comportamento do Box World com o visual e os nomes de Lumorya.

NÃO MEXA NO BOX WORLD
Ele continua no ar, com gente jogando. Crie Lumorya na mesma máquina virtual, mas separado: pasta própria, repositório próprio, banco de dados próprio, porta e endereço próprios, variáveis de ambiente próprias. Nada compartilhado. Antes de instalar, confira memória e disco livres e me avise se a máquina não aguentar os dois.

REGRAS DE IDENTIDADE
Nada de caixa, shiny, pergaminho, insígnia, treinador ou nome de criatura do Box World. Aqui é Lumbra, Prismático, Prisma, Fagulha e Lumeiro. Não imite Pokémon nem outro jogo em nome, silhueta, interface, som ou texto.

IMAGENS
Gere todas as imagens pelo Google Flow, com o modelo Nano Banana (uso o 2.1; se a tela mostrar outro nome, use o mais recente e me avise). Use os prompts deste documento. Se você tiver acesso ao navegador com a minha conta aberta, gere por lá. Se não tiver, me entregue os prompts prontos em lotes para eu gerar. Antes de cada lote, me diga quantas imagens são, porque elas gastam crédito.
Comece pela folha de estilo: Lumeiro, Anselma, Lelumo nas três fases e um pedaço dos Campos Dourados. Só siga para o resto depois que eu aprovar esse estilo.

ORDEM DE TRABALHO
Etapa 0. Leia o documento, olhe o Box World atual e me devolva: o que será reaproveitado, o que muda, o que é novo, riscos e dúvidas. Espere meu ok.
Etapa 1. Lumorya separado e no ar, com os sistemas do Box World funcionando e os nomes trocados.
Etapa 2. Piloto: Cidade do Farol e Campos Dourados, com o que está na seção Piloto.
Etapa 3. Resto da ilha 1.
Etapa 4. Ilha 2.
Etapa 5. Raids dos celestiais, assinatura e loja.
Ao fim de cada etapa, teste, me mostre e espere minha aprovação.

CUIDADOS
O servidor decide captura, batalha, ouro, aparição, troca e melhoria da Lumbra. O navegador só mostra.
Os números deste documento são valores de teste. Deixe todos em arquivos de configuração, fáceis de mudar.
Os dados das criaturas e dos golpes estão no arquivo lumorya-dados.json. Use esse arquivo em vez de redigitar.
Não apague nada, não gaste dinheiro e não publique em loja sem minha autorização.
```

## O jogo em uma página

Lumorya é um RPG online de aventura e coleção, em pixel art, para celular e computador, jogado deitado. O jogador é um **Lumeiro** e usa uma lanterna, a **Lumbra**, para capturar criaturas feitas de luz.

**História.** Havia uma luz no centro das ilhas, como um coração. Ela se quebrou, e cada pedaço virou uma criatura. Os antigos criaram a Lumbra para juntar essa luz. Capturar é dar um lar para a luz. Os lendários são os pedaços maiores. O objetivo final é reacender o coração de Lumorya.

**Mundo.** Cidade do interior com um pé na tecnologia: lanterna, pilha, bicicleta. Sem prédio e sem celular. O dia dura 24 minutos e muda só o visual; à noite tudo brilha.

**Objetivos.** Ilha 1: vencer o Guardião do Farol. Ilha 2: vencer a Guardiã do Vitral e chegar ao nível 60. Fim de jogo: caçar os sete lendários.

**Começo.** Anselma, a faroleira, entrega a Lumbra e explica como usar. Aparecem sete luzes com a criatura visível dentro: Quibo, Mulbi, Lelumo, Nubru, Fliku, Plibo e Ezuvi. O jogador aponta para uma. Essa captura não tem batalha e é garantida. Ele começa com 15 Pilhas de Cobre, 3 poções pequenas e 50 de ouro.

## Do Box World para Lumorya

| No Box World | Em Lumorya |
|---|---|
| Treinador | Lumeiro |
| Caixas | Lumbra e pilhas de Cobre, Prata e Ouro |
| Jogar a caixa | Apontar a luz: o feixe puxa, a luz pisca, a criatura resiste; se escapar, a lanterna apaga |
| Quatro elementos | Sete luzes em roda |
| Shiny | Prismático |
| Pergaminho | Prisma |
| Pedra de evolução | Sai. A evolução vem só com o nível |
| Desafiadores | Mestres Lumeiros, que dão Fagulhas |
| Comum, incomum, raro, épico, lendário, celestial | Centelha, Lampejo, Brilho, Fulgor, Esplendor, Astro |
| Caixotas ou Box Coins | Ouro |
| Selvagens trocam ao sair e voltar | Aparições fixas no servidor |
| Trava para a ilha 2 | Ilha 2 liberada desde o início |

Mapa, movimento, multiplayer, contas, inventário, troca, duelo, casas, montarias e missões continuam como na última versão do Box World, com o visual novo.

## Mapa e cidades

| Lugar | Níveis | Luz | Mestre |
|---|---|---|---|
| Campos Dourados | 1 a 8 | Dourada | Bento Sálvia, 8 |
| Floresta Verdante | 8 a 14 | Verdante | Yara Montal, 14 |
| Lago Anil | 14 a 20 | Anil | Caetano Maré, 20 |
| Vulcão Rubro | 20 a 30 | Rubra | Zuleica Brasa, 26 |
| Cidade do Farol | segura | todas | Heitor Vigia, 30 |
| Cânion Âmbar | 30 a 38 | Âmbar | Damião Cântaro, 38 |
| Pico Boreal | 38 a 46 | Boreal | Neusa Geada, 46 |
| Ruínas Violeta | 46 a 60 | Violeta | Ícaro Véu, 54 |
| Vitral | segura | todas | Selene Vidal, 60 |
| Fenda Sombria | 55 a 60 | mistura, todas mais fortes | fim de jogo |
| Altar Celestial | 60 | raids | etapa futura |

**Posição.** Na ilha 1, a cidade fica no centro: floresta ao norte, campos a leste, lago ao sul e vulcão a oeste. Na ilha 2, Vitral fica no centro: pico ao norte, cânion a oeste e ruínas a leste. Um barco liga as ilhas. Altar e Fenda são ilhotas entre as duas.

**Terreno.** O gramado é o mesmo em todo lugar. A cor de cada região vem das árvores, flores e cristais, misturada nas bordas.

**Cidade do Farol.** Em círculos: praça com o farol, comércio em volta, casas no anel de fora e um portão para cada região, com cristal da cor dela. O farol cura as criaturas, salva o jogo e é para onde o jogador volta quando perde. De qualquer ponto da cidade se vê o farol.

**Vitral.** Cidade antiga entre ruínas, em volta de um cristal gigante rachado que faz o papel do farol. Nenhum personagem se repete entre as cidades.

## Captura

Chance por tentativa, com a criatura em 20% de vida ou menos e a Lumbra em +0:

| Raridade | Cobre | Prata | Ouro |
|---|---|---|---|
| Centelha | 25% | 30% | 35% |
| Lampejo | 10% | 15% | 20% |
| Brilho | 4% | 7% | 10% |
| Fulgor | 2% | 3,5% | 5% |
| Esplendor | 0,5% | 1% | 1,5% |

- **Vida.** Com mais de 20% de vida, a chance cai em linha reta, até ficar em um quarto com a vida cheia.
- **Condição.** Criatura queimando, lenta, cega, travada ou confusa: chance multiplicada por 1,2.
- **Limite de nível.** A Lumbra só segura criatura até 5 níveis acima do Lumeiro.
- **Custo.** Cada tentativa gasta uma pilha e o turno.
- **Primeira captura do jogo:** sempre garantida.

A chance aparece na tela antes de o jogador apontar.

## Lumbra do +1 ao +20

Iolanda melhora a Lumbra na Cidade do Farol. Cada nível soma, com qualquer pilha: 0,25 ponto em Centelha e Lampejo, 0,15 em Brilho, 0,075 em Fulgor e 0,025 em Esplendor. No +20, a Pilha de Cobre rende como a de Prata em +0, e a de Prata como a de Ouro.

Até o +10, falhar só gasta o material. Do +11 em diante, falhar também derruba um nível. A Lumbra nunca quebra.

| Para chegar em | Sucesso | Ouro por tentativa | Fragmentos | Ouro médio somado |
|---|---|---|---|---|
| +1 | 100% | 40 | 1 | 40 |
| +2 | 100% | 55 | 1 | 100 |
| +3 | 100% | 70 | 2 | 160 |
| +4 | 100% | 95 | 3 | 260 |
| +5 | 100% | 125 | 4 | 380 |
| +6 | 90% | 165 | 6 | 570 |
| +7 | 85% | 220 | 7 | 830 |
| +8 | 80% | 295 | 8 | 1.200 |
| +9 | 75% | 390 | 10 | 1.720 |
| +10 | 70% | 520 | 11 | 2.460 |
| +11 | 62% | 690 | 13 | 4.030 |
| +12 | 58% | 920 | 14 | 6.750 |
| +13 | 54% | 1.220 | 16 | 11.330 |
| +14 | 50% | 1.625 | 18 | 19.150 |
| +15 | 46% | 2.160 | 19 | 33.040 |
| +16 | 42% | 2.875 | 21 | 59.060 |
| +17 | 39% | 3.825 | 23 | 109.560 |
| +18 | 36% | 5.085 | 25 | 213.480 |
| +19 | 33% | 6.765 | 27 | 444.950 |
| +20 | 30% | 9.000 | 29 | 1.015.050 |

O **Selo de Proteção** impede a queda de nível em uma falha. Vem de mestre, Guardião e evento. Se um dia for vendido, no máximo 3 por mês.

O visual muda no +5, +10, +15 e +20, e as Fagulhas acendem nos sete encaixes.

## Batalha

Um contra um, por turnos, com equipe de até seis. A criatura mais rápida age primeiro. O jogador escolhe um golpe, troca, usa item, aponta a Lumbra ou foge.

**Roda das luzes.** Cada uma vence a seguinte: Rubra, Âmbar, Dourada, Verdante, Boreal, Anil, Violeta e de volta à Rubra. Vantagem: dano × 1,5. Desvantagem: × 0,75.

**Energia.** Começa em 4, ganha 2 por turno, máximo 10.

| Golpe | Energia | Abre em | Nível mínimo |
|---|---|---|---|
| Básico | 0 | Primeira luz | 1 |
| Marca | 3 | Primeira luz | 4 |
| Segunda luz | 5 | Primeira evolução | 12 |
| Luz plena | 8 | Segunda evolução | 26 |
| Prisma lendário | 8 | No lugar do quarto golpe | 40 |

**Dano.** `força × (ataque ÷ defesa)^0,7 × (0,195 + nível × 0,03) × vantagem × sorteio de 0,85 a 1`. Crítico: 6% de chance, × 1,5. A partir do turno 13, o dano cresce 12% por turno, para nenhuma luta ficar eterna.

**Atributos.** Vida = `base × (1 + 0,08 × (nível − 1)) × fase + nível × 2`. Os outros três usam a mesma conta sem a última soma. A fase vale 0,52, 0,74 e 1.

| Condição | O que faz |
|---|---|
| Queimando | Perde 5% da vida por turno, por 3 turnos |
| Lento | Velocidade 40% menor por 3 turnos |
| Travado | Perde a próxima vez; depois fica imune por 2 turnos |
| Cego | 30% de errar por 2 turnos |
| Confuso | 33% de se ferir em vez de agir, por 2 turnos |
| Cura aos poucos | Recupera 6% da vida por turno, por 3 turnos |
| Bônus e quedas | 25% por nível, no máximo 2 níveis, por 3 turnos |
| Protegido | Recebe metade do dano |

**Equilíbrio testado.** Simulei batalhas entre todas as 77 criaturas, no nível 30, já na fase final. As sete luzes ficaram entre 49% e 51% de vitórias, e uma luta dura cerca de 10 turnos. Pela raridade, a Centelha vence em média 47% e o lendário 60%. É uma simulação com jogador automático; o teste com gente de verdade ainda precisa acontecer.

## Evolução, níveis e Fagulhas

Primeira evolução no nível 12, segunda no 26. Os lendários não evoluem.

O Lumeiro ganha em batalha a mesma experiência que a criatura, e a captura vale o dobro de uma vitória. Espécie nova vale o triplo. Da quinta captura da mesma espécie em diante, vale metade. Criatura recebida por troca não conta.

| Nível | Experiência para subir | Experiência por vitória | Ouro por vitória |
|---|---|---|---|
| 1 | 30 | 20 | 3 |
| 5 | 645 | 68 | 5 |
| 10 | 2.685 | 128 | 10 |
| 15 | 6.260 | 188 | 16 |
| 20 | 11.470 | 248 | 24 |
| 25 | 18.365 | 308 | 32 |
| 30 | 27.015 | 368 | 42 |
| 40 | 49.730 | 488 | 64 |
| 50 | 79.905 | 608 | 89 |
| 59 | 113.640 | 716 | 114 |

Contando 45 vitórias por hora, a ilha 1 leva cerca de 22 horas e o nível 60 cerca de 99 horas.

As Fagulhas liberam o próximo teto de nível, para o Lumeiro e para as criaturas dele: começa em 10 e vai para 16, 22, 28 e 30 com os mestres da ilha 1; 40 com o Guardião do Farol; 48, 56 e 60 com os mestres da ilha 2.

**Afinidade.** Depois de vencer os dois Guardiões, o Lumeiro escolhe uma luz. Criaturas dessa cor ganham 3% em todos os atributos, e a roupa e a Lumbra mudam de cor. Trocar custa 50.000 de ouro.

**Troca.** Criatura recebida só obedece até 5 níveis acima do Lumeiro.

## Economia

O ouro nasce de batalha e missão e morre em pilha, poção, oficina e taxa. O jogador gasta pouco no começo, médio no meio e muito no fim, porque também ganha assim.

| Momento | Ganho por hora | Gasto típico por hora | Em que gasta |
|---|---|---|---|
| Começo, nível 5 | 225 | cerca de 180 | Pilha de Cobre e poção pequena |
| Meio, nível 15 | 720 | cerca de 620 | Cobre, um pouco de Prata, Lumbra até +7 |
| Fim da ilha 1, nível 30 | 1.890 | cerca de 1.700 | Prata, poção média, Lumbra até +11 |
| Fim de jogo, nível 60 | 5.265 | cerca de 4.900 | Ouro, poção grande, Lumbra acima de +12, afinidade |

| Item | Preço | Observação |
|---|---|---|
| Pilha de Cobre | 8 |  |
| Pilha de Prata | 30 | ou 3 de Cobre mais 4 de ouro na refinaria, 90% de sucesso |
| Pilha de Ouro | 120 | ou 3 de Prata mais 15 de ouro na refinaria, 90% de sucesso |
| Poção pequena | 10 | cura 40 |
| Poção média | 35 | cura 150 |
| Poção grande | 110 | cura 500 |
| Tônico | 15 | limpa condições |
| Reanimador | 60 | volta com metade da vida |
| Prisma comum de uma luz | 2.500 | ensina um golpe de Marca daquela luz |
| Centelha com a Berga | 150 a 400 | só comuns, nível até 10 |
| Mochila maior | 500, 2.000 e 8.000 | de 30 para 40, 50 e 60 espaços |

**Quanto cada fonte paga**

- **Batalha:** ver a tabela de níveis. Capturar não dá ouro.
- **Mestres, uma vez:** 150, 300, 500, 800; Guardião do Farol 1.500; ilha 2: 2.500, 3.500, 4.500; Guardiã do Vitral 8.000.
- **Revanche:** uma por dia com cada um, 20% do prêmio.
- **Baús:** 3 por região, escondidos, abrem uma vez por conta. O conteúdo fica preso à conta.
- **Eventos:** até 5 presentes por dia, também presos à conta.
- **Queda em batalha:** Pilha de Cobre 12%, poção pequena 5%, Fragmento de Luz 20%. Prisma só em mestre, chefe e evento.
- **Fragmento de Luz:** também 1 em cada captura; 3 se for espécie nova.
- **Venda para loja:** 30% do preço.

**Mercado entre jogadores.** Taxa de 5% que some do jogo. Item preso à conta não entra. Para vender é preciso estar online; a loja offline fica para a assinatura.

**Inventário.** Por espaços, sem peso. Cada item empilha até 99.

**Loja paga.** Só visual: roupas, montarias com outra aparência, casa, emotes. Nada que aumente captura ou vitória. Fica fora do piloto.

## Aparições

Tudo é decidido no servidor e igual para todos. Sair, voltar ou reconectar não troca nada.

| Raridade | Parte das aparições | Volta depois de |
|---|---|---|
| Centelha | 60% | 1 a 3 minutos |
| Lampejo | 28% | 3 a 5 minutos |
| Brilho | 9% | 5 a 10 minutos |
| Fulgor | 3% | 20 a 30 minutos |

- Quem começa a batalha trava a criatura. Se ela escapar ou o jogador perder, fica livre.
- **Prismático:** 1 em cada 2.000 aparições. Muda as cores e tem uma aura. O que for transformado com dez Pedras Prismáticas muda as cores, mas não tem aura. Os atributos são iguais.
- **Lendários:** nível 60, um por luz. Cada hora real é a vez de um, em rodízio de sete; cada um aparece três vezes por dia e três horas ficam vazias. O minuto é sorteado e ele fica 5 minutos. Há três lugares possíveis por região, e um brilho no céu avisa. Só Lumeiro 55 ou mais pode enfrentar. Se o tempo acabar no meio da luta, ela vai até o fim.
- **Celestiais, etapa futura:** só em raid no Altar. Um único de cada no servidor, fica um mês com o dono e volta. Sem poder extra.
- **Montaria:** a partir da segunda fase. Voar só sobre região já visitada a pé.

## Piloto

**Entra**

- Cidade do Farol completa e Campos Dourados.
- As 11 criaturas Douradas, nas três fases, mais as outras seis iniciais nas três fases.
- Lumbra até +10, as três pilhas, oficina, loja, Berga e roupas básicas.
- Batalha, captura, evolução, troca com trava de 5 níveis e aparições fixas.
- Mestre Bento Sálvia e a primeira Fagulha. Teto no nível 16, para dar tempo de ver a primeira evolução.
- O lendário Sorvhael aparece no céu e no mapa, mas ainda é forte demais.

**Fica de fora:** ilha 2, celestiais, mercado, clãs, torneios, loja paga e afinidade.

**Está pronto quando**

1. Uma conta nova captura a primeira criatura em menos de 3 minutos, no celular.
2. Sair e voltar da região não muda as criaturas.
3. Em 1.000 capturas simuladas, as taxas batem com a tabela.
4. O ouro no nível 10 fica entre 300 e 1.500, sem sobrar demais.
5. Dois jogadores se veem, trocam e duelam.
6. O Box World continua funcionando igual.

## Como gerar as imagens

Tudo pelo **Google Flow**, com o Nano Banana. A ordem é: folha de estilo, piloto, ilha 1, ilha 2.

**Texto base, igual em todos os pedidos**

> Pixel art de jogo RPG, vista levemente de cima, contorno escuro fino em azul-noite (#1b1430), sombras em 3 tons, luz vindo de dentro da criatura, cores vivas, sem texto, sem marca. Fundo liso magenta (#ff00ff) para recorte. Personagem inteiro, centralizado, sem cortar. Design original, sem lembrar personagem de outro jogo.

**Para manter o estilo**

- Depois de aprovar a folha de estilo, anexe essas imagens como referência em todos os pedidos.
- Gere a segunda e a terceira fase anexando a imagem da fase anterior.
- A versão Prismática não precisa de imagem nova: troque a paleta por código.
- Imagem gerada não sai em pixel perfeito. Recorte o magenta, reduza sem suavizar para o tamanho do jogo e limite as cores à paleta.
- Tamanhos: criatura 64 × 64, lendário 96 × 96, personagem 32 × 48, chão 16 × 16, ícone 24 × 24. Se a última versão do Box World usar outros, siga os dela.

| Luz | Cor principal | Brilho | Sombra |
|---|---|---|---|
| Rubra | #e5383b | #ff8a4c | #4a1518 |
| Âmbar | #e8892b | #ffc46b | #5a3212 |
| Dourada | #f2c230 | #fff0a0 | #6b4e10 |
| Verdante | #3fa95b | #a9f0a0 | #16402a |
| Boreal | #7fd0ea | #eaffff | #27506b |
| Anil | #3a6be0 | #9cc4ff | #14265c |
| Violeta | #9a5be0 | #dcb8ff | #331a57 |

**Animações.** São 308 golpes. Monte por código com cerca de 30 peças que se combinam (onda, giro, chuva, feixe, explosão, anel, rachadura, névoa) e mude cor, forma e ritmo em cada golpe, seguindo a descrição.

O prompt completo de cada uma das 217 formas, dos personagens, cenários e itens está pronto no arquivo de dados.

## Personagens

O jogador pode mudar tom de pele, cabelo e roupa. As duas aparências abaixo são o ponto de partida. A mecha clara no cabelo é a marca de todo Lumeiro.

### Jogador

| Nome | Papel | Aparência |
|---|---|---|
| Lumeiro (masculino) | jogador | Jovem de 16 a 18 anos, cabelo castanho bagunçado com uma mecha clara que brilha perto da Lumbra. Jaqueta curta azul-petróleo de gola alta, forro mostarda, cachecol mostarda com a ponta queimada, calça marrom dobrada, botas de couro. Bandoleira com três pilhas e a Lumbra presa na cintura. |
| Lumeira (feminino) | jogador | Jovem de 16 a 18 anos, cabelo preto na altura do ombro preso de lado, com a mesma mecha clara. Mesma jaqueta azul-petróleo aberta sobre camisa mostarda, short marrom sobre meia grossa, botas altas, bandoleira com três pilhas e a Lumbra na cintura. |

### Cidade do Farol

| Nome | Papel | Aparência |
|---|---|---|
| Anselma | faroleira, recebe o jogador e entrega a Lumbra | Uns 70 anos, pequena e firme, trança branca até a cintura, capa de chuva amarela comprida, olhos cinza muito claros, lampião antigo na mão. |
| Nico Barral | vende pilhas, Prismas e poções | Uns 35 anos, magro e alto, bigode fino, avental verde cheio de bolsos com pilhas, óculos na testa, sorriso de vendedor. |
| Iolanda Cobre | oficina da Lumbra | Uns 45 anos, ombros largos, pele negra, cabelo raspado dos lados, macacão cobre manchado, óculos de solda no pescoço, luva grossa numa mão só. |
| Berga | vende Centelhas comuns, preço alto | Uns 50 anos, cabelo ruivo num coque enorme, vestido vinho, xale bordado, três criaturinhas dormindo no ombro. |
| Mirela | roupas | Uns 25 anos, cabelo curto rosa-queimado, colete de retalhos, fita métrica no pescoço, tesoura no cinto. |
| Seu Quirino | barqueiro | Uns 60 anos, pele queimada de sol, barba grisalha, boné azul, camisa listrada, pés descalços. |
| Duda e Téo | crianças, dão dicas | Irmãos de 9 e 7 anos, macacões iguais em cores trocadas, pote de vidro com vaga-lumes. |

### Mestres da ilha 1

| Nome | Papel | Aparência |
|---|---|---|
| Bento Sálvia | Mestre Dourado, nível 8 | Uns 40 anos, chapéu largo de palha, roupa clara de campo, barba curta loira, varinha de capim na boca, muito tranquilo. |
| Yara Montal | Mestra Verdante, nível 14 | Uns 30 anos, pele parda, cabelo cacheado com folhas presas, manto de fibras verdes, pés descalços, olhar atento. |
| Caetano Maré | Mestre Anil, nível 20 | Uns 50 anos, corpo forte de nadador, cabelo comprido molhado, casaco azul aberto, tatuagem de onda no braço. |
| Zuleica Brasa | Mestra Rubra, nível 26 | Uns 35 anos, pele negra, cabelo curto vermelho, jaqueta de couro escuro chamuscada, cicatriz na sobrancelha, sorriso desafiador. |
| Heitor Vigia | Guardião do Farol, nível 30 | Uns 55 anos, muito alto, casaco longo azul-noite com botões de latão, barba branca curta, Lumbra enorme de cabo longo. |

### Vitral

| Nome | Papel | Aparência |
|---|---|---|
| Odila | estudiosa das ruínas, recebe o jogador | Uns 80 anos, cabelo prateado curto, túnica violeta, lupa pendurada, bengala com cristal. |
| Péricles | vende pilhas e poções | Uns 65 anos, careca, barba longa em duas pontas, túnica cinza com bolsos cheios de pergaminhos, distraído. |
| Zoraide | refinaria de pilhas | Uns 40 anos, pele parda, cabelo branco apesar da idade, avental de couro com respingos de luz, óculos de lentes coloridas. |
| Lázaro | mercado | Uns 30 anos, elegante, casaco longo de vidro colorido, anéis em todos os dedos, olhar esperto. |
| Nara | roupas | Uns 28 anos, pele negra, tranças com contas de vidro, vestido de tecido que muda de cor. |
| Inês | barqueira | Uns 20 anos, cabelo curto preto, colete salva-vidas antigo, remo nas costas. |

### Mestres da ilha 2

| Nome | Papel | Aparência |
|---|---|---|
| Damião Cântaro | Mestre Âmbar, nível 38 | Uns 60 anos, pele curtida, poncho cor de terra, chapéu de aba curta, colar de âmbar, fala pouco. |
| Neusa Geada | Mestra Boreal, nível 46 | Uns 45 anos, casaco branco pesado, cabelo platinado em trança grossa, bochechas rosadas, luvas azuis. |
| Ícaro Véu | Mestre Violeta, nível 54 | Uns 25 anos, magro, roupa roxa em camadas, metade do rosto coberta por um véu, olhos de cor diferente. |
| Selene Vidal | Guardiã do Vitral, nível 60 | Uns 50 anos, postura de rainha, vestido com placas de vidro colorido, cabelo preto longo com mecha prateada, cetro de cristal. |

**Prompt de personagem.** Texto base, mais a aparência, mais: "Personagem de vila:  Folha com 4 direções (frente, costas, esquerda, direita) e 3 quadros de caminhada em cada, corpo com cabeça um pouco maior que o real. Mais um retrato de rosto para diálogos."

## Cenários e itens

| Lugar | Descrição para a imagem |
|---|---|
| Cidade do Farol (vista do jogo, tiles) | Cidade pequena do interior em círculos: praça redonda de pedra clara com um farol branco e vermelho no centro, ruas de paralelepípedo, casas de telhado colorido, postes de luz quente, bancos de madeira, quatro portões de pedra com cristal colorido |
| Vitral (vista do jogo, tiles) | Cidade antiga entre ruínas de pedra, praça com um cristal gigante rachado de várias cores no centro, casas com janelas de vidro colorido, musgo, escadas, luz violeta e dourada |
| Campos Dourados | Gramado verde com árvores de copa amarela, flores douradas, trigo solto em tufos, pedras claras, cristais amarelos pequenos |
| Floresta Verdante | Gramado verde com árvores altas de verde intenso, cipós, cogumelos acesos, riachos, cristais verdes |
| Lago Anil | Gramado verde em volta de um lago azul, árvores de copa azulada, juncos, pedras molhadas, cristais azuis, praia de areia clara |
| Vulcão Rubro | Gramado verde que chega em chão de pedra escura, vulcão com lava, árvores de copa vermelha, cristais vermelhos, fumaça leve |
| Cânion Âmbar | Gramado verde entre paredões de rocha alaranjada, árvores de copa laranja, cactos, cristais âmbar |
| Pico Boreal | Gramado verde que vira neve perto das montanhas, pinheiros azul-claros com neve, cristais azul-claros, aurora no céu à noite |
| Ruínas Violeta | Gramado verde com colunas de pedra quebradas, árvores de copa roxa, símbolos acesos no chão, cristais violeta |
| Fenda Sombria | Ilhota de pedra escura com uma fenda profunda, névoa roxa rente ao chão, poucos cristais quase apagados |
| Altar Celestial | Ilhota branca redonda com altar de pedra clara, cristal flutuando, raios de luz descendo do céu |

**Prompt de cenário.** "Pixel art de jogo RPG, vista de cima em leve perspectiva, cenário para montar mapa: [descrição]. Sem personagens, sem texto. Três imagens: cena completa de referência de dia, a mesma cena à noite com luzes acesas, e uma folha de peças separadas (chão, caminho, bordas, árvores, pedras, construções) em grade sobre fundo magenta (#ff00ff)."

| Item | Descrição para a imagem |
|---|---|
| Lumbra | Lanterna de mão de latão envelhecido, vidro redondo com uma luz viva dentro, alça de couro, sete pequenos encaixes redondos na lateral onde as Fagulhas acendem. Versões +0, +10 e +20, cada vez mais brilhante e trabalhada |
| Pilhas | Três pilhas cilíndricas curtas: Cobre (metal avermelhado), Prata (metal claro) e Ouro (metal dourado), com uma janelinha de luz no meio |
| Prismas | Cristal triangular pequeno que divide a luz. Um para cada uma das sete luzes, e a versão lendária maior e com brilho próprio |
| Pedra Prismática | Pedra lapidada que muda de cor, com todas as sete luzes |
| Poções | Frascos redondos de vidro com luz líquida: pequena verde, média azul, grande dourada; tônico de limpeza branco; reanimador vermelho |
| Fragmento de Luz | Lasca pequena de cristal transparente com brilho branco |
| Fagulhas | Sete pontos de luz em forma de estrela de quatro pontas, um de cada cor |
| Selos de raridade | Seis ícones de intensidade crescente: Centelha (ponto fraco), Lampejo (ponto com dois raios), Brilho (estrela de quatro pontas), Fulgor (estrela de oito pontas), Esplendor (sol com raios longos), Astro (astro com anel) |
| Ouro | Moeda de Lumorya: disco dourado com um farol em relevo |
| Interface | Painéis azul-noite com borda de latão, cantos arredondados, botões mostarda, barra de vida verde, barra de energia azul, barra de experiência violeta |

**Fundos de batalha.** Um por região, de dia e de noite, na mesma descrição, vista lateral, com espaço livre à esquerda e à direita para as criaturas.

## As 77 criaturas e os 308 golpes

Atributos na fase final, antes do nível. Cada criatura tem quatro golpes só dela.

### Luz Rubra, Vulcão Rubro

**Quibo, Quibara, Quibarun** · Centelha, equilibrado · vida 79, ataque 20,7, defesa 15,7, velocidade 19

- Primeira luz: redondo e orelhudo, pelo cor de carvão com rachaduras acesas nas costas
- Segunda luz: fica de pé em duas patas, orelhas em chama baixa, rachaduras até os braços
- Luz plena: corpo alto e largo, costas abertas em brasa viva, orelhas longas de fogo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Trombada Quente | 0 | Rola e bate com as costas acesas | Força 40 |
| Rachadura | 3 | As costas se abrem e cospem brasas | Força 45, queima |
| Orelha em Pé | 5 | As orelhas incendeiam e ele acelera | Sobe a própria velocidade, sobe o próprio ataque |
| Rolo Vivo | 8 | Vira uma roda de fogo e atravessa o rival | Força 105, queima |

**Fizco, Fizcaro, Fizcarune** · Centelha, ágil · vida 82, ataque 22,5, defesa 16,1, velocidade 22,4

- Primeira luz: saltador de pernas longas, pelo vermelho arrepiado que solta faíscas
- Segunda luz: pernas mais fortes, crina de faíscas do pescoço à cauda
- Luz plena: esguio e veloz, rastro de clarões, pés em brasa branca

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Salto Estalado | 0 | Pula e estala os pés no rival | Força 40 |
| Faísca nos Pés | 3 | Ricocheteia em ziguezague | 2 golpes de força 26 |
| Arrepio | 5 | O pelo arrepia e gruda estalos no rival | Força 55, queima |
| Mil Pulos | 8 | Deixa um rastro de clarões por toda a tela | 5 golpes de força 24 |

**Yurzo, Yurzade, Yurzadun** · Centelha, forte · vida 76, ataque 22,4, defesa 14,2, velocidade 18,1

- Primeira luz: comprido e rasteiro, escamas vinho e uma crista que acende
- Segunda luz: crista dupla, garras acesas, corpo mais grosso
- Luz plena: crista em lâmina de fogo da testa à cauda, olhos brancos de luz

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Rasteira | 0 | Desliza baixo e derruba | Força 40 |
| Crista Acesa | 3 | A crista risca o ar e deixa um corte de fogo | Força 48, queima |
| Fio de Fumaça | 5 | Some atrás da fumaça da crista | Desvia do próximo golpe |
| Risco no Céu | 8 | Uma linha vermelha corta a tela ao meio | Força 112, ignora defesa |

**Vimbo, Vimbunga, Vimbungash** · Centelha, ágil · vida 80, ataque 22,2, defesa 15,9, velocidade 22,4

- Primeira luz: fininho, cauda maior que o corpo com a ponta em brasa
- Segunda luz: duas caudas trançadas, manchas acesas nos flancos
- Luz plena: três caudas longas que desenham círculos de fogo no ar

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Chicote de Cauda | 0 | A cauda gira e estala | Força 40 |
| Ponta em Brasa | 3 | Encosta a ponta e deixa uma marca acesa | Força 34, queima |
| Volta Ligeira | 5 | Corre em círculo em torno do rival | Força 50, sobe a própria velocidade |
| Laço de Fogo | 8 | O círculo fecha e explode | Força 108, impede troca |

**Ozen, Ozemar, Ozemarun** · Lampejo, mágico, voa · vida 87, ataque 25,1, defesa 17,0, velocidade 19,2

- Primeira luz: pequeno voador de rosto escuro, asas cinzentas que soltam cinza
- Segunda luz: asas largas com brasas entre as penas, peito vermelho
- Luz plena: envergadura enorme, asas de cinza com veias de lava, só os olhos brilham no rosto

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Rajada de Cinza | 0 | Bate as asas no rosto do rival | Força 40 |
| Véu Cinzento | 3 | As cinzas escurecem o campo | Força 35, baixa o ataque do rival |
| Olhar em Brasa | 5 | Só os olhos aparecem no escuro | Sobe o próprio ataque, baixa a defesa do rival |
| Céu de Cinza | 8 | Cinza quente cai do alto e cobre o rival | Força 98, queima, baixa a defesa do rival |

**Druvo, Druvanka, Druvankor** · Lampejo, resistente, nada · vida 80, ataque 18,7, defesa 16,8, velocidade 16,5

- Primeira luz: seis patas curtas, casco rachado com lava entre as placas
- Segunda luz: casco em três camadas, chifre curto no nariz
- Luz plena: casco como montanha baixa, rios de lava escorrendo entre as placas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Casco Quente | 0 | Bate com o casco fumegante | Força 40 |
| Fresta de Lava | 3 | Lava espirra entre as placas | Força 46, queima |
| Recolher | 5 | Some dentro do casco em brasa | Protege por 2 turnos, sobe a própria defesa |
| Rio Vermelho | 8 | A lava escorre e toma o chão | Força 100, queima |

**Gombu, Gombaru, Gombaruk** · Lampejo, forte · vida 85, ataque 24,9, defesa 15,7, velocidade 18,2

- Primeira luz: gorducho de chifres curvos, barriga que acende quando respira
- Segunda luz: chifres maiores, barriga com luz em espiral
- Luz plena: imponente, chifres em arco, barriga como um sol vermelho

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Chifrada | 0 | Abaixa a cabeça e avança | Força 40 |
| Barriga Acesa | 3 | Respira fundo e a barriga brilha | Próximo golpe 50% mais forte |
| Bafo Comprido | 5 | Solta um sopro quente sem parar | Força 66, queima |
| Fôlego Final | 8 | Cospe todo o calor de uma vez | Força 120, fere a si mesmo em 15% do dano |

**Kezun, Kezunar, Kezunaro** · Brilho, forte · vida 84, ataque 24,8, defesa 15,7, velocidade 18,6

- Primeira luz: quadrúpede forte, juba de pedrinhas que flutuam
- Segunda luz: juba dupla de pedras em órbita, garras em brasa
- Luz plena: gigante de quatro patas, anéis de rochas acesas em volta do pescoço

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Patada | 0 | Golpe pesado com faíscas nas garras | Força 42 |
| Juba em Órbita | 3 | As pedras da juba giram em volta dele | Protege por 1 turno, sobe a própria defesa |
| Pedra por Pedra | 5 | As pedras voam uma a uma | 3 golpes de força 28 |
| Queda da Juba | 8 | Todas as pedras despencam juntas | Força 118 |

**Suvra, Suvrane, Suvranesh** · Brilho, ágil, voa · vida 80, ataque 22,1, defesa 15,8, velocidade 23,1

- Primeira luz: corpo largo e achatado que plana, bordas em brasa
- Segunda luz: asas maiores com desenhos acesos, cauda dividida
- Luz plena: manto vivo de brasas que cobre o céu, dois olhos longos

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Rasante | 0 | Passa raspando com a asa em brasa | Força 40 |
| Abraço de Brasa | 3 | Envolve o rival com as asas | Força 44, recupera 40% do dano |
| Planar Alto | 5 | Sobe e some no calor | Desvia do próximo golpe, sobe a própria velocidade |
| Asa Inteira | 8 | As asas cobrem a tela e se fecham | Força 102, queima, apaga os bônus do rival |

**Obrox, Obroxun, Obroxundar** · Fulgor, forte · vida 73, ataque 21,5, defesa 13,6, velocidade 19,0

- Primeira luz: quatro braços, pele negra lisa, coração aceso no peito
- Segunda luz: ombros com pontas de vidro negro, veias vermelhas pelos braços
- Luz plena: colosso de quatro braços, peito aberto em luz, coroa de pontas negras

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Quatro Punhos | 0 | Soca com os quatro braços | 4 golpes de força 11 |
| Peito Aceso | 3 | O coração acelera e ilumina tudo | Sobe muito o próprio ataque, baixa a própria defesa |
| Palma de Fogo | 5 | As quatro mãos batem juntas | Força 74, queima |
| Batida do Peito | 8 | Uma onda vermelha sai do coração | Força 135, fere a si mesmo em 20% do dano |

**Varkhendu** · Esplendor, equilibrado, voa · vida 76, ataque 20,1, defesa 15,3, velocidade 20,3

- Visual: serpente alada enorme, escamas rubras, anéis de fogo girando em volta do corpo e um pedaço de cristal pulsando no peito

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Anel Solto | 0 | Lança um anel de fogo | Força 42 |
| Pulso Rubro | 3 | O coração pulsa e queima tudo em volta | Força 50, queima |
| Espiral Alada | 5 | Os anéis giram e fecham a guarda | Queima, protege por 1 turno |
| Sol de Varkhendu | 8 | Os anéis se alinham e viram um sol | Força 118, 35% mais forte em rival queimando |

### Luz Âmbar, Cânion Âmbar

**Mulbi, Mulbano, Mulbanoe** · Centelha, resistente · vida 87, ataque 17,3, defesa 21,4, velocidade 12,0

- Primeira luz: gelatinoso cor de mel, olhos grandes, uma luz no meio do corpo
- Segunda luz: ganha braços moles e duas luzes internas
- Luz plena: alto e translúcido, cinco luzes giram por dentro

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Tapa Mole | 0 | Estica o corpo e bate | Força 40 |
| Grude | 3 | Deixa um pedaço preso no rival | Força 34, deixa lento |
| Engolir Luz | 5 | A luz do meio do corpo cresce | Cura 25% da vida, sobe a própria defesa |
| Abraço Lento | 8 | Cobre o rival inteiro e endurece | Força 92, 60% de travar |

**Duxi, Duxano, Duxanoth** · Centelha, equilibrado · vida 88, ataque 19,4, defesa 20,4, velocidade 14

- Primeira luz: corcunda, pelo de areia que escorre e volta
- Segunda luz: duas corcovas, areia flutua em volta das patas
- Luz plena: corpo de duna viva, olhos âmbar no meio da areia

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Corcovada | 0 | Joga a corcova para a frente | Força 40 |
| Areia Solta | 3 | O pelo escorre até os pés do rival | Força 30, deixa lento |
| Troca de Pelo | 5 | A areia cai e nasce outra | Cura 25% da vida, limpa as próprias condições |
| Enxurrada de Areia | 8 | O pelo vira uma onda | Força 104, deixa lento |

**Tobrun, Tobrugal, Tobrugalto** · Centelha, resistente · vida 93, ataque 18,4, defesa 22,8, velocidade 12,0

- Primeira luz: atarracado, pele de terra seca que descasca
- Segunda luz: placas de terra nos ombros, luz nas frestas
- Luz plena: gigante de placas grossas, fendas âmbar pelo corpo todo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Ombrada | 0 | Avança com o ombro | Força 40 |
| Casca Caindo | 3 | Cascas de terra voam | 2 golpes de força 26 |
| Pele Nova | 5 | A casca cai e surge outra mais dura | Sobe muito a própria defesa |
| Peso da Terra | 8 | Cresce e despenca sobre o rival | Força 108, usa a defesa |

**Nhoko, Nhokara, Nhokarum** · Centelha, ágil · vida 91, ataque 21,2, defesa 21,0, velocidade 16,5

- Primeira luz: dedos enormes e acesos, corpo pequeno, olhos laterais
- Segunda luz: braços longos, ventosas de luz nas mãos
- Luz plena: corpo ágil de quatro braços, vinte pontos de luz nos dedos

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Dedada | 0 | Toca com o dedo aceso | Força 40 |
| Subir na Parede | 3 | Anda pela borda da tela e ataca por trás | Força 42, deixa lento |
| Mão Grudada | 5 | Prende a mão no rival | Força 50, impede troca |
| Dez Dedos | 8 | Dez pontos de luz acendem no rival | 10 golpes de força 11 |

**Hargo, Hargoven, Hargovendo** · Lampejo, resistente · vida 110, ataque 21,7, defesa 26,9, velocidade 12,2

- Primeira luz: pele marrom grossa com veias de luz, testa larga
- Segunda luz: crista óssea na testa, veias mais fortes
- Luz plena: couraça natural dourada, veias que piscam como raios

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Cabeça Dura | 0 | Bate de testa | Força 40 |
| Veias de Luz | 3 | As veias acendem e a pele endurece | Sobe muito a própria defesa |
| Devolver | 5 | A luz guardada volta no golpe | Devolve metade do próximo golpe |
| Estouro das Veias | 8 | A luz rompe a pele em raios | Força 104, usa a defesa |

**Ivivi, Ivivane, Ivivanesh** · Lampejo, equilibrado · vida 96, ataque 21,3, defesa 22,4, velocidade 14,1

- Primeira luz: um rosto alegre e outro bravo, um em cada ponta do corpo
- Segunda luz: rostos com chifres diferentes, corpo em arco
- Luz plena: corpo quase em círculo, os dois rostos se encaram, luz no centro

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Duas Caras | 0 | Cada rosto morde uma vez | 2 golpes de força 21 |
| Virada | 3 | Troca de lado e de humor | Sobe o próprio ataque, sobe a própria velocidade |
| Discórdia | 5 | Um rosto distrai e o outro ataca | Força 60, deixa lento |
| Corpo Girando | 8 | Gira até virar um círculo de luz | Força 100, 40% de travar |

**Pazelo, Pazeluno, Pazelundra** · Lampejo, mágico · vida 88, ataque 21,4, defesa 20,1, velocidade 14,1

- Primeira luz: escamas de cores quentes que trocam de lugar
- Segunda luz: crista de escamas, desenhos que mudam no peito
- Luz plena: grande e elegante, escamas soltas orbitam o corpo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Escama Voadora | 0 | Atira uma escama colorida | Força 40 |
| Trocar Escamas | 3 | As cores mudam de lugar | Sobe a própria defesa, limpa as próprias condições |
| Mosaico | 5 | As escamas formam um desenho que hipnotiza | Força 50, 35% de travar |
| Todas as Cores | 8 | As escamas cercam o rival | 4 golpes de força 27 |

**Uzhelo, Uzhelune, Uzhelundo** · Brilho, equilibrado, nada · vida 91, ataque 20,1, defesa 21,1, velocidade 14,4

- Primeira luz: corpo em camadas e nadadeiras largas, nada na areia
- Segunda luz: nadadeiras com listras acesas, cauda em leque
- Luz plena: enorme, sete camadas com luz entre elas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Barbatana | 0 | Golpe largo de nadadeira | Força 40 |
| Mergulho na Areia | 3 | Afunda e só a nadadeira aparece | Desvia do próximo golpe |
| Puxar para Baixo | 5 | O chão afunda sob o rival | Força 56, deixa lento, impede troca |
| Camada por Camada | 8 | Cada camada do corpo bate uma vez | 3 golpes de força 36 |

**Wezi, Wezira, Weziranth** · Brilho, ágil, voa · vida 87, ataque 20,3, defesa 20,1, velocidade 17,0

- Primeira luz: asas transparentes que tremem, corpo fino dourado
- Segunda luz: quatro asas, contorno duplicado no ar
- Luz plena: oito asas de luz, três silhuetas sobrepostas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Ar Quente | 0 | Um sopro que ondula | Força 40 |
| Dois Lugares | 3 | Surge uma cópia tremida | Desvia do próximo golpe |
| Tremor do Ar | 5 | A tela inteira ondula | Deixa lento, sobe a própria velocidade |
| Miragem Final | 8 | A cópia e o original atacam juntos | 2 golpes de força 53 |

**Ubrak, Ubrakel, Ubrakum** · Fulgor, resistente · vida 84, ataque 16,7, defesa 20,6, velocidade 12,6

- Primeira luz: grande, carapaça cor de mel que brilha por dentro
- Segunda luz: carapaça com pontas, ombros largos
- Luz plena: titã com carapaça translúcida e um núcleo de luz enorme

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Investida Pesada | 0 | Corre e o chão treme | Força 42 |
| Brilho de Mel | 3 | A carapaça acende por dentro | Cura 12% da vida, protege por 1 turno |
| Passo que Prende | 5 | O chão gruda a cada passo | Força 64, deixa lento |
| Era Parada | 8 | A luz da carapaça paralisa o campo | Força 112, 50% de travar |

**Othumare** · Esplendor, mágico · vida 77, ataque 18,9, defesa 17,6, velocidade 15,0

- Visual: quatro patas altas, galhada em círculo perfeito com luz parada dentro, partículas congeladas no ar em volta, pedaço de cristal na testa

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Galhada | 0 | Investe com a galhada em círculo | Força 42 |
| Tempo Curto | 3 | Um anel de luz gira ao contrário | Deixa lento, sobe a própria velocidade |
| Passo Atrás | 5 | A cena volta alguns segundos | Cura 35% da vida, limpa as próprias condições |
| O Instante | 8 | Tudo para, menos ele | Força 108, 60% de travar |

### Luz Dourada, Campos Dourados

**Lelumo, Lelumare, Lelumarek** · Centelha, equilibrado · vida 74, ataque 19,0, defesa 15,2, velocidade 23

- Primeira luz: bolinha fofa de cara sonolenta, juba em raios de sol
- Segunda luz: quadrúpede médio, juba maior, ainda com um olho fechado
- Luz plena: majestoso, juba enorme de luz, olhos enfim abertos

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Cabeçada Sonolenta | 0 | Tropeça e bate sem querer | Força 40 |
| Bocejo Claro | 3 | Solta um clarão ao bocejar | Força 32, cega |
| Cochilo | 5 | Dorme brilhando por um instante | Cura 40% da vida |
| Hora de Acordar | 8 | A juba cresce até virar um sol | Força 110, cega |

**Zefiko, Zefikar, Zefikarun** · Centelha, ágil · vida 80, ataque 21,6, defesa 16,2, velocidade 27,1

- Primeira luz: topete alto, rabo comprido com a ponta acesa
- Segunda luz: corpo esguio, topete duplo, rabo com três luzes
- Luz plena: veloz e longo, cauda de cometa que deixa rastro

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Topetada | 0 | Bate com o topete | Força 40 |
| Ponta Acesa | 3 | A cauda pisca no rosto do rival | Força 36, cega |
| Correr em Linha | 5 | Vira um risco dourado | Força 52, sobe a própria velocidade |
| Cauda Cometa | 8 | A cauda estica e cruza o céu | Força 112, nunca erra |

**Mofru, Mofrundo, Mofrundare** · Centelha, resistente · vida 89, ataque 20,5, defesa 19,3, velocidade 19,8

- Primeira luz: pelo dourado tão cheio que esconde as patas
- Segunda luz: o dobro do tamanho, focinho aparece, brilho entre os pelos
- Luz plena: montanha de pelo luminoso, chifres curtos, olhar calmo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Fofura Pesada | 0 | Cai por cima do rival | Força 40 |
| Pelo no Rosto | 3 | Solta uma nuvem de pelo claro | Força 30, cega |
| Crescer o Pelo | 5 | Fica com o dobro do tamanho | Cura 15% da vida, sobe a própria defesa |
| Bola Dourada | 8 | Rola cada vez maior | Força 108 |

**Trizo, Trizane, Trizanel** · Centelha, ágil · vida 75, ataque 20,1, defesa 15,1, velocidade 27,1

- Primeira luz: escamas redondas douradas que tilintam
- Segunda luz: crista de escamas soltas, cauda enrolada
- Luz plena: dançarino de corpo longo, véu de escamas acesas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Escama Cortante | 0 | Raspa com a borda das escamas | Força 40 |
| Tilinto | 3 | As escamas tocam e dão ritmo | Ganha 4 de energia |
| Reflexo Rápido | 5 | Dois clarões seguidos | 2 golpes de força 30, cega |
| Dança das Escamas | 8 | Gira soltando brilho | 5 golpes de força 22 |

**Ogalu, Ogaluno, Ogalundo** · Lampejo, mágico · vida 84, ataque 23,6, defesa 16,8, velocidade 23,2

- Primeira luz: papo enorme que acende e ressoa
- Segunda luz: papo com anéis de luz, crista na cabeça
- Luz plena: grande e solene, três papos luminosos

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Papada | 0 | Bate com o papo cheio | Força 40 |
| Grito de Luz | 3 | Um grito que acende o campo | Força 36, cega |
| Eco do Papo | 5 | Cada eco deixa o corpo mais claro | Sobe muito o próprio ataque |
| Canto Enorme | 8 | Círculos dourados enchem a tela | Força 108, apaga os bônus do rival |

**Vizu, Vizural, Vizuralis** · Lampejo, mágico, nada · vida 84, ataque 23,8, defesa 16,9, velocidade 23,2

- Primeira luz: pele espelhada, barbatanas claras, olhos dourados
- Segunda luz: barbatanas em leque, reflexos coloridos
- Luz plena: corpo como espelho d'água ao sol, coroa de barbatanas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Barbatana de Luz | 0 | Corta com um brilho na água | Força 40 |
| Copiar Cor | 3 | Fica da cor do rival | Sobe o próprio ataque, apaga os bônus do rival |
| Pele de Espelho | 5 | O corpo reflete tudo | Devolve metade do próximo golpe |
| Clarão Total | 8 | Some dentro da própria luz | Força 100, cega |

**Orek, Orekan, Orekanoth** · Lampejo, equilibrado · vida 84, ataque 21,6, defesa 17,3, velocidade 23,2

- Primeira luz: bem pequeno, chifres erguidos em volta da cabeça, pose de rei
- Segunda luz: chifres com pontas acesas, peito estufado, capa natural de pelo
- Luz plena: alto e altivo, anel de chifres brilhando, sombra dourada

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Chifrinho | 0 | Fura com os chifres pequenos | Força 40 |
| Pose de Rei | 3 | Ergue a cabeça e brilha | Sobe o próprio ataque, sobe a própria defesa |
| Ordem | 5 | Aponta e o rival hesita | Força 48, cega, baixa o ataque do rival |
| Cortejo de Luz | 8 | Vultos dourados avançam em fila | 3 golpes de força 36 |

**Hesvi, Hesvione, Hesvionar** · Brilho, ágil · vida 84, ataque 22,8, defesa 17,1, velocidade 28,0

- Primeira luz: crina de luz, corpo claro e uma sombra com olhos próprios
- Segunda luz: crina longa, a sombra ganha chifres
- Luz plena: corredor radiante, a sombra dourada corre ao lado dele

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Coice de Luz | 0 | Gira e bate com as patas de trás | Força 41 |
| Sombra Viva | 3 | A sombra ataca sozinha | Força 46, ignora defesa |
| Troca com a Sombra | 5 | Ele e a sombra mudam de lugar | Desvia do próximo golpe, sobe a própria velocidade |
| Galope do Meio-Dia | 8 | Corre com o sol nas costas | Força 116, cega |

**Dalquo, Dalquora, Dalquorim** · Brilho, ágil, voa · vida 81, ataque 21,9, defesa 16,5, velocidade 28,0

- Primeira luz: bico longo, asas retas, penas amarelas e brancas
- Segunda luz: asas com bordas acesas, cauda em ponta
- Luz plena: asas enormes em forma de raio, corpo quase branco

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Bicada Reta | 0 | Voa em linha e bica | Força 40 |
| Raio Baixo | 3 | Passa rente ao chão como um raio | Força 50, nunca erra |
| Subida | 5 | Some na luz do sol | Próximo golpe 50% mais forte |
| Queda do Sol | 8 | Desce do alto como um raio | Força 122, nunca erra, fere a si mesmo em 10% do dano |

**Auken, Aukendar, Aukendaru** · Fulgor, resistente · vida 83, ataque 19,1, defesa 18,0, velocidade 20,8

- Primeira luz: placas douradas nos ombros, garganta que brilha
- Segunda luz: placas no corpo inteiro, chifre no queixo
- Luz plena: gigante dourado, um sol girando dentro da boca aberta

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Placa Forte | 0 | Bate com as placas do ombro | Força 42 |
| Garganta Acesa | 3 | Um sol aparece dentro da boca | Força 44, cega |
| Fechar Placas | 5 | As placas travam uma na outra | Protege por 2 turnos |
| Sol na Garganta | 8 | Solta um feixe grosso de luz | Força 124 |

**Sorvhael** · Esplendor, mágico, voa · vida 77, ataque 21,8, defesa 15,5, velocidade 24,6

- Visual: ave fantástica de seis asas de luz, coroa de raios em volta da cabeça, corpo branco e dourado, pedaço de cristal no peito

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Pena de Luz | 0 | Lança uma pena acesa | Força 42 |
| Coroa Clara | 3 | A coroa de raios se abre | Força 44, cega |
| Seis Asas | 5 | As seis asas batem juntas | Força 50, apaga os bônus do rival, limpa as próprias condições |
| Primeiro Amanhecer | 8 | A tela clareia do chão ao céu | Força 112, nunca erra, 35% mais forte em rival cego |

### Luz Verdante, Floresta Verdante

**Nubru, Nubrugo, Nubrugosh** · Centelha, resistente · vida 90, ataque 15,7, defesa 19,6, velocidade 11,2

- Primeira luz: bolota de musgo com perninhas e um brilho no meio
- Segunda luz: braços de musgo, broto na cabeça
- Luz plena: grandão coberto de musgo, árvore pequena nas costas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Encontrão Fofo | 0 | Pula e quica no rival | Força 40 |
| Musgo Macio | 3 | O musgo se espalha pelo corpo | Cura aos poucos |
| Brilho do Meio | 5 | A luz do peito cresce | Cura 28% da vida |
| Campo de Musgo | 8 | O verde sobe pelo rival | Força 84, recupera 50% do dano |

**Lhumbe, Lhumbera, Lhumberac** · Centelha, equilibrado · vida 94, ataque 18,4, defesa 19,4, velocidade 13

- Primeira luz: braços de cipó mais longos que o corpo, rosto redondo
- Segunda luz: quatro braços de cipó, folhas nos ombros
- Luz plena: alto, dezenas de cipós acesos nas pontas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Braçada | 0 | Bate com o braço comprido | Força 40 |
| Amarrar | 3 | Os braços dão a volta no rival | Força 34, impede troca |
| Puxão | 5 | Puxa o rival e absorve a luz dele | Força 52, recupera 50% do dano |
| Abraço de Cipó | 8 | Enrola até sumir | Força 96, recupera 40% do dano, impede troca |

**Fopi, Fopinelo, Fopinelune** · Centelha, ágil · vida 97, ataque 20,1, defesa 19,9, velocidade 15,3

- Primeira luz: orelhas de folha que cobrem o rosto quando tem medo
- Segunda luz: orelhas em quatro folhas, corpo ágil
- Luz plena: crina de folhas de luz, orelhas como asas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Folhada | 0 | Gira as orelhas como lâminas | Força 40 |
| Fechar Orelhas | 3 | Se esconde nas próprias orelhas | Protege por 1 turno |
| Folhas Novas | 5 | As folhas velhas caem e nascem outras | Cura 20% da vida, limpa as próprias condições |
| Ventania Verde | 8 | Folhas de luz em redemoinho | 5 golpes de força 21 |

**Glyvu, Glyvura, Glyvuris** · Centelha, mágico · vida 89, ataque 19,1, defesa 18,0, velocidade 13

- Primeira luz: quase transparente, gota acesa na ponta da antena
- Segunda luz: duas antenas, folhas dentro do corpo
- Luz plena: corpo de cristal verde, coroa de gotas acesas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Toque da Gota | 0 | Encosta a antena | Força 40 |
| Gota Acesa | 3 | A gota pinga e limpa o corpo | Cura 18% da vida, limpa as próprias condições |
| Quase Sumir | 5 | Fica totalmente transparente | Desvia do próximo golpe |
| Chuva de Gotas | 8 | Gotas de luz caem no campo | Força 82, cura 25% da vida |

**Yulmi, Yulmira, Yulmirae** · Lampejo, mágico · vida 87, ataque 18,7, defesa 17,5, velocidade 13,1

- Primeira luz: olhos doces, uma flor de luz na testa
- Segunda luz: flor maior, pétalas no pescoço
- Luz plena: elegante, jardim de flores de luz em volta dos ombros

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Pétala | 0 | Atira uma pétala de luz | Força 40 |
| Perfume | 3 | Uma névoa doce envolve o rival | Baixa o ataque do rival, baixa a velocidade do rival |
| Flor Aberta | 5 | A flor da testa se abre | Ganha 2 de energia, cura 25% da vida |
| Florada | 8 | Flores acendem por toda parte | Força 98, cura aos poucos |

**Karkub, Karkubal, Karkubash** · Lampejo, resistente · vida 104, ataque 18,2, defesa 22,7, velocidade 11,3

- Primeira luz: costas de casca de árvore, olhos que brilham no escuro
- Segunda luz: casca nos braços, galhos curtos
- Luz plena: ancião enorme de casca, cogumelos acesos, olhos profundos

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Costas de Casca | 0 | Bate de costas | Força 40 |
| Dois Olhos | 3 | Só os olhos acendem no escuro | Baixa o ataque do rival, baixa a defesa do rival |
| Fechar a Casca | 5 | Vira um tronco fechado | Protege por 2 turnos |
| Noite na Mata | 8 | Tudo escurece e os golpes vêm de todo lado | 3 golpes de força 35 |

**Dhoskel, Dhoskelin, Dhoskelund** · Lampejo, equilibrado · vida 94, ataque 18,4, defesa 19,4, velocidade 13,1

- Primeira luz: plantas e flores vivas nas costas, quatro patas
- Segunda luz: arbustos floridos, espinhos nos ombros
- Luz plena: primavera inteira nas costas, borboletas de luz

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Espinho | 0 | Dispara um espinho | Força 40 |
| Seiva Doce | 3 | Uma luz verde escorre pelas costas | Ganha 1 de energia, cura aos poucos |
| Espinhos Erguidos | 5 | As plantas ficam de pé | Devolve metade do próximo golpe |
| Primavera | 8 | Flores tomam o campo inteiro | Força 84, cura 28% da vida |

**Trundi, Trundiko, Trundikath** · Brilho, equilibrado, nada · vida 88, ataque 17,1, defesa 18,1, velocidade 13,4

- Primeira luz: corpo comprido de raízes trançadas
- Segunda luz: raízes com luz por dentro, crista de folhas
- Luz plena: serpente de raízes gigantes, musgo e água escorrendo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Laçada | 0 | Bate com o corpo comprido | Força 41 |
| Raiz na Água | 3 | Finca as raízes e se firma | Cura aos poucos, sobe a própria defesa |
| Beber do Chão | 5 | As raízes puxam luz do rival | Força 58, recupera 60% do dano |
| Rio de Raízes | 8 | Raízes correm como um rio | Força 112, impede troca |

**Ulvane, Ulvanis, Ulvanisko** · Brilho, ágil, voa · vida 80, ataque 16,5, defesa 16,4, velocidade 15,8

- Primeira luz: asas largas de folha, corpo fino
- Segunda luz: quatro asas, nervuras acesas
- Luz plena: asas como copa de árvore, luz filtrando por elas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Asa de Folha | 0 | Corta com a asa | Força 40 |
| Luz Coada | 3 | Raios passam pelas asas e curam | Cura 22% da vida, limpa as próprias condições |
| Voo Calmo | 5 | Sobe devagar entre folhas | Cura aos poucos, desvia do próximo golpe |
| Teto da Floresta | 8 | As asas viram uma copa que cai | Força 94, protege por 1 turno |

**Bhorum, Bhorumak, Bhorumakto** · Fulgor, forte · vida 100, ataque 22,0, defesa 19,3, velocidade 13,0

- Primeira luz: quatro patas grossas, mata pequena nas costas
- Segunda luz: árvores maiores, chifres de galho
- Luz plena: gigante com uma floresta nas costas e vaga-lumes

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Pisada | 0 | Uma pata enorme desce | Força 42 |
| Mata Fechada | 3 | As árvores das costas se juntam | Protege por 1 turno, sobe a própria defesa |
| Despertar Verde | 5 | A mata inteira acende | Sobe o próprio ataque, sobe a própria defesa |
| Floresta Andando | 8 | Avança e tudo treme | Força 122 |

**Ioruamel** · Esplendor, resistente · vida 88, ataque 15,4, defesa 19,2, velocidade 12,0

- Visual: criatura alta de galhada em forma de árvore, corpo coberto de folhas de luz, semente enorme batendo no peito como coração

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Galho Vivo | 0 | A galhada cresce e bate | Força 42 |
| Batida da Semente | 3 | O peito pulsa em verde | Cura aos poucos, sobe a própria defesa |
| Voltar a Brotar | 5 | Folhas nascem sobre as feridas | Cura 42% da vida |
| Árvore do Coração | 8 | Uma árvore de luz nasce do peito | Força 105, cura 28% da vida |

### Luz Boreal, Pico Boreal

**Fliku, Flikune, Flikunesh** · Centelha, equilibrado · vida 90, ataque 19,0, defesa 22,0, velocidade 11

- Primeira luz: fofo, pelo branco em seis pontas
- Segunda luz: pontas de cristal, cauda em floco
- Luz plena: grande, corpo em estrela de gelo, nevando em volta

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Ponta de Gelo | 0 | Bate com uma das seis pontas | Força 40 |
| Girar Floco | 3 | Gira duas vezes no ar | 2 golpes de força 26 |
| Pelo de Gelo | 5 | O pelo endurece e brilha | Sobe muito a própria defesa |
| Tempestade Miúda | 8 | Pequenos flocos cortam a tela | 5 golpes de força 22 |

**Nipro, Nipraru, Nipranoe** · Centelha, forte · vida 100, ataque 23,6, defesa 22,7, velocidade 10,4

- Primeira luz: patas finas, focinho pontudo de gelo
- Segunda luz: focinho em lança, crista azul
- Luz plena: caçador elegante, lança de gelo longa, pernas de cristal

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Focinhada | 0 | Espeta com o focinho | Força 40 |
| Chão Liso | 3 | Congela o chão do rival | Força 30, 35% de travar |
| Ponta Afiada | 5 | O focinho cresce e afia | Sobe muito o próprio ataque |
| Lança Fria | 8 | Desce do alto em linha reta | Força 114 |

**Qizu, Qizuna, Qizunoe** · Centelha, resistente · vida 100, ataque 18,9, defesa 25,7, velocidade 9,5

- Primeira luz: espinhos de cristal que tilintam
- Segunda luz: espinhos maiores em fileiras, luz entre eles
- Luz plena: fortaleza de cristais azuis, ondas de som visíveis

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Espinho Frio | 0 | Solta um cristal | Força 40 |
| Som Fino | 3 | Os cristais vibram no ouvido do rival | Força 32, 30% de travar |
| Espinhos em Pé | 5 | Os cristais se levantam | Devolve metade do próximo golpe |
| Nota que Quebra | 8 | Um som trinca a tela | Força 106, ignora defesa |

**Huomi, Huomira, Huomirath** · Centelha, mágico · vida 87, ataque 20,2, defesa 20,8, velocidade 11

- Primeira luz: corpo de névoa, dois olhos claros
- Segunda luz: quatro olhos, mãos de névoa
- Luz plena: nuvem enorme com dezenas de olhos suaves

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Sopro Baixo | 0 | Um bafo gelado | Força 40 |
| Sumir na Névoa | 3 | Só os olhos ficam | Desvia do próximo golpe |
| Olhos na Névoa | 5 | Os olhos surgem por todo lado | Força 52, 35% de travar |
| Névoa Fechada | 8 | Tudo fica branco | Força 98, 45% de travar |

**Pufru, Pufrugal, Pufrugalen** · Lampejo, forte · vida 94, ataque 22,3, defesa 21,5, velocidade 10,6

- Primeira luz: bochechas enormes que guardam vento
- Segunda luz: asas curtas, bochechas com espirais
- Luz plena: gigante redondo, redemoinhos de neve na boca

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Cuspe Gelado | 0 | Uma bolinha de gelo | Força 40 |
| Encher Bochecha | 3 | As bochechas dobram de tamanho | Próximo golpe 50% mais forte |
| Vento Preso | 5 | Solta o ar aos poucos | Força 66, baixa a velocidade do rival |
| Soprão | 8 | Um vento enorme varre a tela | Força 116 |

**Umolo, Umolane, Umolast** · Lampejo, resistente · vida 91, ataque 17,2, defesa 23,5, velocidade 9,6

- Primeira luz: barriga transparente com neve girando
- Segunda luz: barriga com pequena tempestade, braços fortes
- Luz plena: enorme, nevasca completa dentro do corpo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Barrigada | 0 | Pula de barriga | Força 40 |
| Neve Girando | 3 | A neve de dentro acelera | Cura 10% da vida, sobe a própria defesa |
| Nevasca de Dentro | 5 | A neve sai pela boca | Força 58, 35% de travar |
| Barriga Cheia | 8 | A luz explode em neve | Força 106, 35% de travar |

**Zuivo, Zuivane, Zuivanoe** · Lampejo, ágil, nada · vida 100, ataque 22,1, defesa 24,1, velocidade 13,1

- Primeira luz: barriga lisa, corpo alongado azul-claro
- Segunda luz: nadadeiras afiadas, faixa de luz no dorso
- Luz plena: longo e veloz, rastro de gelo brilhante

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Escorregão | 0 | Desliza e derruba | Força 40 |
| Embalo | 3 | Pega distância no gelo | Sobe muito a própria velocidade |
| Passar Direto | 5 | Atravessa o rival deslizando | Força 64 |
| Descida Longa | 8 | Desce uma encosta de luz | Força 106, usa a velocidade |

**Eilhume, Eilhumane, Eilhumar** · Brilho, mágico, voa · vida 91, ataque 21,1, defesa 21,8, velocidade 11,3

- Primeira luz: cauda longa em fitas coloridas, corpo pequeno
- Segunda luz: fitas nas asas, chifres finos
- Luz plena: dançarino do céu, dezenas de fitas de aurora

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Fita Fria | 0 | Chicoteia com a cauda | Força 40 |
| Cortina de Cor | 3 | As fitas se cruzam na frente | Protege por 1 turno, limpa as próprias condições |
| Dança no Céu | 5 | Ondula sem parar | Força 56, 40% de travar |
| Noite Acesa | 8 | O céu inteiro vira aurora | Força 102, sobe a própria defesa |

**Zondru, Zondruka, Zondrukash** · Brilho, equilibrado · vida 95, ataque 20,1, defesa 23,3, velocidade 11,3

- Primeira luz: pontas de gelo nas costas que fazem música
- Segunda luz: pontas em ordem de tamanho, tambor de luz no peito
- Luz plena: gigante com colunas naturais de gelo nas costas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Batida das Costas | 0 | Bate com as pontas de gelo | Força 40 |
| Ritmo | 3 | As pontas marcam o tempo | Sobe o próprio ataque, sobe a própria defesa |
| Nota Longa | 5 | Um som grave faz o chão vibrar | Força 60, 35% de travar |
| Música do Gelo | 8 | Cada nota é um golpe | 4 golpes de força 27 |

**Gromval, Gromvalde, Gromvaldur** · Fulgor, resistente, nada · vida 99, ataque 18,7, defesa 25,5, velocidade 9,9

- Primeira luz: lento, carapaça de gelo, olhos bondosos
- Segunda luz: carapaça alta, presas de gelo
- Luz plena: montanha de gelo que anda e nada, luz azul por dentro

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Encostão | 0 | Apoia o peso todo | Força 42 |
| Gelo Grosso | 3 | Uma camada nova se forma | Sobe muito a própria defesa |
| Onda Fria | 5 | O gelo se espalha pelo chão | Força 64, baixa a velocidade do rival |
| Montanha que Anda | 8 | Cresce e avança devagar | Força 114, usa a defesa |

**Yelune** · Esplendor, mágico, voa · vida 90, ataque 20,9, defesa 21,4, velocidade 11,8

- Visual: criatura de manto feito de auroras, chifres longos de gelo, rosto sereno, coração de cristal congelado visível no peito

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Chifre Gelado | 0 | Investe com os chifres | Força 42 |
| Parar o Ar | 3 | Tudo fica imóvel | Força 30, 60% de travar |
| Manto | 5 | As auroras descem e cobrem o corpo | Protege por 2 turnos, limpa as próprias condições |
| Céu Partido | 8 | A aurora vira cristal e cai | Força 114, 35% mais forte em rival que travou há pouco |

### Luz Anil, Lago Anil

**Plibo, Plibara, Plibarun** · Centelha, ágil · vida 86, ataque 22,6, defesa 18,0, velocidade 23,6

- Primeira luz: pequeno, crista em forma de respingo
- Segunda luz: crista dupla, cauda de água
- Luz plena: ágil, coroa de água girando sempre

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Respingo | 0 | Pula e molha o rival | Força 40 |
| Crista Molhada | 3 | A crista estoura em gotas | Força 34, tira 1 de energia |
| Beber o Chão | 5 | Puxa a água em volta | Ganha 4 de energia |
| Grande Queda | 8 | Cai do alto e a água sobe | Força 102, tira 2 de energia |

**Gludo, Gludora, Gludorim** · Centelha, equilibrado · vida 87, ataque 21,8, defesa 18,5, velocidade 20

- Primeira luz: três cabecinhas redondas num corpo só
- Segunda luz: pescoços maiores, cada cabeça com uma cor de azul
- Luz plena: três cabeças fortes, bigodes de luz, enfim unidas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Três Cabeçadas | 0 | Cada cabeça bate uma vez | 3 golpes de força 14 |
| Briga | 3 | As três discutem e algo acontece | Efeito sorteado: ataque, defesa, velocidade, cura ou confusão |
| Acordo | 5 | As três concordam | Sobe o próprio ataque, sobe a própria defesa |
| Uma Só Voz | 8 | As três atacam juntas | 3 golpes de força 36 |

**Xufi, Xufino, Xufinel** · Centelha, resistente · vida 83, ataque 18,6, defesa 18,6, velocidade 17,2

- Primeira luz: pelo de espuma, sempre rindo
- Segunda luz: nuvem de espuma, braços fofos
- Luz plena: enorme e risonho, montanha de espuma brilhante

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Cócega | 0 | A espuma sobe pelo rival | Força 40 |
| Riso | 3 | O pelo cresce de tanto rir | Tira 1 de energia, baixa o ataque do rival |
| Banho | 5 | Fica todo coberto de espuma | Cura 22% da vida, limpa as próprias condições |
| Espuma Alta | 8 | A espuma enche a tela | Força 94, tira 3 de energia |

**Lhozi, Lhozira, Lhozirane** · Centelha, resistente · vida 101, ataque 22,7, defesa 22,7, velocidade 17,2

- Primeira luz: achatado, costas que refletem o céu
- Segunda luz: nadadeiras largas, estrelas no reflexo
- Luz plena: imenso espelho vivo, o céu noturno inteiro nas costas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Batida Chata | 0 | Cai de corpo inteiro | Força 40 |
| Céu nas Costas | 3 | As costas refletem o golpe | Devolve metade do próximo golpe |
| Escorrer | 5 | Vira uma lâmina fina e desliza | Ganha 2 de energia, desvia do próximo golpe |
| Fundo Falso | 8 | O rival cai dentro do reflexo | Força 98, tira 3 de energia |

**Barug, Barugal, Barugalem** · Lampejo, mágico · vida 81, ataque 22,2, defesa 16,8, velocidade 20,2

- Primeira luz: papo transparente com água brilhante
- Segunda luz: papo maior com peixinhos de luz, crista
- Luz plena: gigante com um mar em movimento no peito

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Empurrão de Água | 0 | Uma onda curta | Força 40 |
| Beber Luz | 3 | O papo se enche e brilha | Ganha 4 de energia |
| Jato do Papo | 5 | Um jato forte e reto | Força 66, tira 1 de energia |
| Papo Vazio | 8 | Solta toda a água de uma vez | Força 120 |

**Ghunko, Ghunkara, Ghunkaroth** · Lampejo, resistente, nada · vida 95, ataque 21,3, defesa 21,3, velocidade 17,4

- Primeira luz: pesado, garras em gancho, pele azul-escura
- Segunda luz: ombreiras de coral, garras duplas
- Luz plena: monstro do fundo, ganchos enormes, manchas de luz

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Gancho | 0 | Crava a garra e puxa | Força 41 |
| Prender no Fundo | 3 | As garras seguram o rival | Força 32, tira 1 de energia, impede troca |
| Peso | 5 | O corpo afunda e endurece | Sobe a própria defesa, baixa a velocidade do rival |
| Arrastar | 8 | Leva o rival para o escuro | Força 112, impede troca |

**Bipru, Biprule, Biprulene** · Lampejo, mágico, nada · vida 85, ataque 23,5, defesa 17,8, velocidade 20,2

- Primeira luz: corpo redondo que flutua, antena que pisca
- Segunda luz: duas antenas, listras acesas
- Luz plena: grande, floresta de antenas piscando em ritmo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Pisco | 0 | Uma piscada forte | Força 40 |
| Sinal | 3 | Piscadas que cansam | Força 28, tira 2 de energia |
| Flutuar | 5 | Balança e sai do caminho | Cura 10% da vida, desvia do próximo golpe |
| Luz na Tempestade | 8 | Ondas batem no ritmo da antena | 3 golpes de força 34, tira 1 de energia |

**Uivro, Uivrane, Uivranto** · Brilho, ágil, nada · vida 90, ataque 23,6, defesa 18,9, velocidade 24,3

- Primeira luz: patas leves, crina em forma de onda
- Segunda luz: crina maior, espuma nas patas
- Luz plena: galopa sobre a água, corpo quase todo onda

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Crinada | 0 | Bate com a crina de água | Força 41 |
| Correr na Onda | 3 | Uma onda nasce sob as patas | Sobe a própria velocidade, sobe a própria defesa |
| Puxar a Maré | 5 | A água recua e leva a força do rival | Força 54, tira 3 de energia |
| Onda Inteira | 8 | Ele vira a própria onda | Força 114 |

**Caziro, Cazirane, Caziravel** · Brilho, equilibrado, voa · vida 99, ataque 24,7, defesa 20,9, velocidade 20,6

- Primeira luz: asas de água que pingam
- Segunda luz: asas mais longas, corpo azul com escamas
- Luz plena: asas como cachoeira, névoa em volta

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Asa de Água | 0 | A asa passa e deixa uma lâmina de água | Força 40 |
| Cair de Leve | 3 | Uma garoa cobre o corpo | Ganha 2 de energia, cura 15% da vida |
| Cortina de Água | 5 | As asas descem na frente | Protege por 1 turno, sobe a própria defesa |
| Cachoeira Viva | 8 | As asas despencam sobre o rival | Força 104, baixa a defesa do rival |

**Vorgu, Vorguna, Vorgunash** · Fulgor, mágico · vida 77, ataque 21,1, defesa 15,9, velocidade 21,0

- Primeira luz: um olho só, boca em espiral
- Segunda luz: tentáculos curtos, anéis no corpo
- Luz plena: colosso escuro, espiral de luz no lugar da boca

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Sucção | 0 | A boca em espiral puxa | Força 42 |
| Olho Aberto | 3 | O olho encara sem piscar | Tira 2 de energia, baixa o ataque do rival |
| Espiral | 5 | Gira e engole a luz do rival | Força 60, recupera 40% do dano |
| Boca do Fundo | 8 | A tela escurece e afunda | Força 112, tira 5 de energia |

**Naluve** · Esplendor, mágico, nada · vida 70, ataque 19,4, defesa 14,7, velocidade 21,4

- Visual: criatura marinha longa e luminosa, chifres curvos com uma esfera de água brilhante como lua entre eles, cristal no peito

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Gota de Lua | 0 | Uma gota clara cai | Força 42 |
| Maré Cheia | 3 | A água sobe em volta dela | Ganha 4 de energia |
| Luar | 5 | A lua entre os chifres se completa | Ganha 2 de energia, cura 35% da vida |
| Lua Caída | 8 | A lua desce sobre o rival | Força 116, tira 4 de energia |

### Luz Violeta, Ruínas Violeta

**Ezuvi, Ezuviko, Ezuvikoth** · Centelha, mágico · vida 90, ataque 24,1, defesa 17,2, velocidade 20

- Primeira luz: pequeno, capuz natural de pele, chama roxa na testa
- Segunda luz: capuz longo, duas chamas nas mãos
- Luz plena: alto e misterioso, capuz aberto, cem chamas pequenas em volta

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Chaminha | 0 | Sopra a chama da testa | Força 40 |
| Sussurro | 3 | A chama fala baixinho | Força 30, 50% de confundir |
| Baixar o Capuz | 5 | O capuz cai e ele some | Desvia do próximo golpe |
| Cem Chamas | 8 | Chamas roxas cercam o rival | Força 96, 50% de confundir |

**Razhi, Razhiko, Razhikun** · Centelha, equilibrado · vida 89, ataque 21,7, defesa 17,4, velocidade 20

- Primeira luz: marcas acesas na pele que mudam
- Segunda luz: marcas até as mãos, cauda dupla
- Luz plena: marcas flutuam fora do corpo em círculos

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Marca Acesa | 0 | Uma marca salta da pele | Força 40 |
| Marca Trocada | 3 | As marcas mudam sozinhas | Efeito sorteado: ataque, defesa, velocidade, cura ou confusão |
| Marca no Rival | 5 | Uma marca gruda no rival | Força 50, 40% de confundir |
| Todas as Marcas | 8 | As marcas voam uma atrás da outra | 4 golpes de força 26 |

**Pimfu, Pimfuno, Pimfunela** · Centelha, ágil · vida 89, ataque 22,8, defesa 17,1, velocidade 23,6

- Primeira luz: corpo de pó brilhante com patinhas
- Segunda luz: forma mais definida, asas de pó
- Luz plena: nuvem viva com vários rostos sorridentes

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Espirro de Pó | 0 | Uma nuvem brilhante | Força 40 |
| Careta | 3 | O pó forma um rosto | 35% de confundir, baixa o ataque do rival |
| Espalhar | 5 | Vira pó e se junta longe | Desvia do próximo golpe, sobe a própria velocidade |
| Nuvem Viva | 8 | O pó ataca de três lados | 3 golpes de força 32, 40% de confundir |

**Dobrak, Dobrakel, Dobrakeno** · Centelha, resistente · vida 94, ataque 20,5, defesa 19,3, velocidade 17,2

- Primeira luz: baixinho, casco de pedra antiga com fendas acesas
- Segunda luz: casco com musgo roxo, braços fortes
- Luz plena: gigante de pedra antiga, luz violeta nas fendas

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Encontrão | 0 | Bate com o casco | Força 40 |
| Casco Antigo | 3 | As fendas se fecham | Protege por 1 turno, sobe a própria defesa |
| Luz das Fendas | 5 | A luz escapa e atordoa | Força 58, 40% de confundir |
| Ruína | 8 | O casco cresce e desaba | Força 108, baixa a defesa do rival |

**Unkelo, Unkelira, Unkelirat** · Lampejo, mágico · vida 82, ataque 22,1, defesa 15,7, velocidade 20,2

- Primeira luz: rosto liso que muda de expressão
- Segunda luz: três rostos na mesma cabeça, manto de pele
- Luz plena: alto, rostos de luz girando em volta da cabeça

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Rosto Liso | 0 | Encosta o rosto no rival | Força 40 |
| Girar a Cabeça | 3 | Muda de rosto e se limpa | 40% de confundir, limpa as próprias condições |
| Rosto Errado | 5 | Mostra o rosto do próprio rival | Baixa o ataque do rival, baixa a defesa do rival |
| Todos os Rostos | 8 | Os rostos giram pela tela | Força 100, 60% de confundir |

**Okhu, Okhuran, Okhurandel** · Lampejo, mágico · vida 87, ataque 23,4, defesa 16,6, velocidade 20,2

- Primeira luz: corpo escuro como a noite, estrelas por dentro
- Segunda luz: mais longo, constelação no peito
- Luz plena: céu noturno em forma de criatura, cometa dentro do corpo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Estrela Solta | 0 | Uma estrela sai do peito | Força 40 |
| Olhar a Noite | 3 | O rival se perde nas estrelas | Força 34, 45% de confundir |
| Vazio Calmo | 5 | As estrelas de dentro se acendem | Cura 28% da vida |
| Céu por Dentro | 8 | O rival cai entre as estrelas | Força 104, 40% de confundir |

**Trive, Trivolo, Trivolune** · Lampejo, ágil · vida 84, ataque 21,6, defesa 16,2, velocidade 23,8

- Primeira luz: três caudas, cada uma com chama roxa
- Segunda luz: caudas longas, patas acesas
- Luz plena: corpo elegante, caudas em leque de fogo violeta

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Três Caudas | 0 | Cada cauda bate uma vez | 3 golpes de força 14 |
| Chama Dupla | 3 | Duas caudas disparam | 2 golpes de força 27 |
| Cauda que Engana | 5 | A terceira cauda vem por trás | Força 52, 50% de confundir |
| Roda Roxa | 8 | As caudas giram em roda | 3 golpes de força 36 |

**Zhuma, Zhumara, Zhumarak** · Brilho, ágil, voa · vida 74, ataque 19,1, defesa 14,4, velocidade 24,3

- Primeira luz: feito de sombra, asas largas, sem pés
- Segunda luz: asas com bordas violeta, chifres finos
- Luz plena: sombra imensa, asas que cobrem a tela

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Toque Frio | 0 | A sombra passa pelo rival | Força 41 |
| Entrar na Sombra | 3 | Derrete na própria sombra | Desvia do próximo golpe, sobe o próprio ataque |
| Medo | 5 | A tela escurece devagar | 50% de confundir, baixa o ataque do rival |
| Asa da Noite | 8 | As asas cobrem tudo | Força 110, recupera 25% do dano |

**Loyru, Loyrune, Loyrunath** · Brilho, mágico, nada · vida 86, ataque 23,1, defesa 16,4, velocidade 20,6

- Primeira luz: orelhas em espiral, corpo azul-violeta que nada
- Segunda luz: anéis de som visíveis, nadadeiras longas
- Luz plena: grande e sábio, espirais de luz no corpo todo

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Eco | 0 | Um anel de som | Força 41 |
| Repetir | 3 | O som volta mais forte | Força 44, 35% de confundir |
| Voz Antiga | 5 | Uma voz chama de longe | 70% de confundir, tira 1 de energia |
| Coro do Lago | 8 | Muitas vozes ao mesmo tempo | Força 104, 40% de confundir |

**Zeptu, Zeptuma, Zeptumar** · Fulgor, forte · vida 80, ataque 21,9, defesa 14,5, velocidade 19,9

- Primeira luz: partes do corpo separadas, ligadas por luz
- Segunda luz: mais partes, núcleo visível
- Luz plena: gigante de pedaços flutuantes em volta de um núcleo violeta

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Mão Solta | 0 | A mão voa e volta | Força 42 |
| Separar | 3 | As partes se afastam | Desvia do próximo golpe, sobe a própria defesa |
| Rodear | 5 | As partes atacam em volta | 3 golpes de força 27 |
| Voltar a Ser Um | 8 | Tudo se junta em um golpe | Força 122 |

**Kuzael** · Esplendor, mágico · vida 87, ataque 23,4, defesa 16,6, velocidade 21,4

- Visual: três olhos, corpo longo dobrado em arco, pele violeta-escura coberta de marcas de luz, cristal no centro do arco

| Golpe | Energia | Na tela | Efeito |
|---|---|---|---|
| Terceiro Olho | 0 | Um raio sai do olho do meio | Força 42 |
| Pergunta | 3 | Marcas giram na cabeça do rival | Força 36, 60% de confundir |
| Inverter | 5 | O campo vira de ponta-cabeça | 50% de confundir, apaga os bônus do rival |
| Arco de Kuzael | 8 | O corpo vira um arco e tudo passa por ele | Força 112, 40% de confundir |

## Ainda precisa conferir

- **Marca.** "Lumora." é registrada na União Europeia em produtos de computador, e soa quase igual a Lumorya. Consultar o INPI e um advogado antes de lançar.
- **Domínio.** Confirmar lumorya.com.br no registro.br.
- **Nomes das criaturas.** Comparados só com os de Pokémon.
- **Números.** Valores de teste, simulados por código. Ajustar com gente jogando.
- **Diferença de versão.** Parte dos cálculos partiu de uma versão do Box World anterior à 2.0. Se a última versão usar outra fórmula, compare antes de trocar.
