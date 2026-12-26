// Missões simples dos moradores da Cidade (fase 8). Cada uma paga uma vez, em ouro. Quem aceita, conta e paga é a Sessao (engine/sessao.js).
// tipo: 'trazer' (ter no time uma criatura da espécie `sp`, em qualquer forma; ele continua seu)
//       'vencer' (vencer `n` batalhas contra criaturas do elemento `el`, contadas depois de aceitar)
//       'capturar' (capturar `n` criaturas, contados depois de aceitar)
// de: morador (content/moradores.js) · aberta: região que precisa estar aberta para a pessoa pedir · depois: missão que vem antes
import { faltaParaNavegar } from './porto.js';
export const MISSOES = [
  { id: 'gotal_da_zefa', de: 'zefa', tipo: 'trazer', sp: 'gotal', premio: 60, titulo: 'Traga um Plibo',
    pedido: 'Faz anos que não vejo um Plibo de perto. Traga um para eu ver? Eles gostam dos Campos e do Lago.', lembra: 'E o meu Plibo? Deixe ele no seu time e passe aqui.', obrigado: 'Olha só que gotinha mais linda! Igualzinho aos do meu tempo.' },
  { id: 'lumaris_da_zefa', de: 'zefa', depois: 'gotal_da_zefa', tipo: 'trazer', sp: 'lumaris', premio: 220, titulo: 'Traga um Lhozi',
    pedido: 'Minha avó jurava que no Lago mora uma criatura que brilha de noite. Se achar um Lhozi, me mostra?', lembra: 'O Lhozi é raro. Procure no Lago quando escurecer, ou na névoa.', obrigado: 'Então é verdade! Minha avó tinha razão esse tempo todo.' },
  { id: 'plumin_da_nina', de: 'nina', tipo: 'trazer', sp: 'plumin', premio: 50, titulo: 'Traga um Trizo',
    pedido: 'Você pega um Trizo para eu ver? Eles correm de mim! Tem um monte nos Campos.', lembra: 'Cadê o Trizo? Põe ele no seu time!', obrigado: 'Ele é fofo demais! Posso fazer carinho? Só um pouquinho!' },
  { id: 'agua_do_tonho', de: 'tonho', tipo: 'vencer', el: 'agua', n: 3, premio: 80, titulo: 'Vença 3 de Água',
    pedido: 'As criaturas de Água andam espantando os meus peixes. Vença 3 delas para eu pescar em paz.', lembra: 'Criatura de Água tem nos Campos e no Lago. Com chuva aparecem mais.', obrigado: 'Hoje o balde volta cheio. Obrigado, lumeiro!' },
  { id: 'capturas_da_rita', de: 'rita', tipo: 'capturar', n: 3, premio: 90, titulo: 'Capture 3 criaturas',
    pedido: 'O Nico quer saber se as pilhas novas funcionam direito. Capture 3 criaturas e me conte.', lembra: 'Faltam capturas. Deixe o selvagem cansado antes de acender a Lumbra.', obrigado: 'Três de três! Vou avisar o Nico que o lote está bom.' },
  { id: 'terra_do_bento', de: 'bento', tipo: 'vencer', el: 'planta', n: 4, premio: 100, titulo: 'Vença 4 de Planta',
    pedido: 'Tem criatura de Planta cavando buraco perto do portão. Vença 4 e elas aprendem a lição.', lembra: 'Criatura de Planta tem bastante nos Campos e na Floresta.', obrigado: 'Portão inteiro de novo. Bom trabalho.' },
  { id: 'ar_do_miguel', de: 'miguel', tipo: 'vencer', el: 'vento', n: 3, premio: 90, titulo: 'Vença 3 de Vento',
    pedido: 'Uma criatura de Vento levou meu chapéu de viagem. Vença 3 delas; quem sabe uma devolve.', lembra: 'Criatura de Vento foge do lumeiro. Chegue devagar, por trás.', obrigado: 'O chapéu não apareceu, mas já me sinto vingado. Fique com isto.' },
  { id: 'fogo_do_caio', de: 'caio', aberta: 'vulcao', tipo: 'vencer', el: 'fogo', n: 3, premio: 150, titulo: 'Vença 3 de Fogo',
    pedido: 'Você entra no Vulcão! Vença 3 de Fogo e me conta como é? Eu quero saber tudo!', lembra: 'Já venceu os 3 de Fogo? Eles moram no Vulcão Rubro.', obrigado: 'Três de Fogo! Quando eu crescer vou fazer igual.' },
  { id: 'nevim_da_lucia', de: 'lucia', aberta: 'pico', tipo: 'trazer', sp: 'nevim', premio: 160, titulo: 'Traga um Nipro',
    pedido: 'Falta um desenho do Nipro nas anotações do professor. Traga um do Pico Boreal para eu desenhar.', lembra: 'O Nipro dorme na neve do Pico. Com neve caindo aparecem mais.', obrigado: 'Fique parado um instante... pronto. O melhor desenho do caderno!' },
  // ---------- 1.16: Vitral (mapa: 'ilha2'). Só são pedidas, aceitas e entregues na Ilha do Vitral; contam em qualquer lugar. ----------
  { id: 'foquim_da_cota', de: 'cota', mapa: 'ilha2', tipo: 'trazer', sp: 'foquim', premio: 160, titulo: 'Traga um Barug',
    pedido: 'Tem um Barug roubando peixe da minha rede. Traga um para eu ver a cara do ladrão? Eles ficam na Praia de Vidro.', lembra: 'E o Barug? Deixe ele no seu time e passe aqui.', obrigado: 'Olha a carinha de inocente! Não dá nem para ficar brava.' },
  { id: 'luta_do_tico', de: 'tico', mapa: 'ilha2', tipo: 'vencer', el: 'luta', n: 4, premio: 180, titulo: 'Vença 4 de Luta',
    pedido: 'Os Ogalu da praia não deixam ninguém fazer castelo! Vence 4 criaturas de Luta para mim?', lembra: 'Criatura de Luta tem na praia, no mangue e no bambuzal.', obrigado: 'Agora meu castelo vai ficar de pé! Toma, é do meu cofrinho.' },
  { id: 'capturas_do_barnabe', de: 'barnabe', mapa: 'ilha2', tipo: 'capturar', n: 5, premio: 210, titulo: 'Capture 5 criaturas',
    pedido: 'A Anselma me escreveu pedindo notícias dos bichos daqui. Capture 5 criaturas do Vitral e eu respondo a carta.', lembra: 'Faltam capturas. Os daqui são fortes: canse bem antes de acender a Lumbra.', obrigado: 'Cinco! A carta para a Anselma sai no próximo barco.' },
  { id: 'vagalim_do_barnabe', de: 'barnabe', mapa: 'ilha2', depois: 'capturas_do_barnabe', aberta: 'turbinas', tipo: 'trazer', sp: 'vagalim', premio: 300, titulo: 'Traga um Loyru',
    pedido: 'A lâmpada do farol anda fraca. Um Loyru do Vale dos Ventos dava jeito por uma noite. Traz um?', lembra: 'O Loyru aparece no Vale dos Ventos. De noite e na névoa, mais ainda.', obrigado: 'Olha esse clarão! Hoje a luz se vê lá da outra ilha.' },
];
// Missões principais (1.12): a história da ilha, na ordem. Não são aceitas nem pagas aqui: cada uma olha o progresso que já existe
// (feita(j) é pura), e o prêmio é o do próprio marco. O diário só mostra a próxima; as seguintes ficam como "???" para não contar a história antes.
export const PRINCIPAIS = [
  { id: 'p_inicial', titulo: 'Um companheiro', npc: 'Anselma', regiao: 'vila', premio: 'Sua primeira criatura e 3 Poções',
    desc: 'Fale com a Anselma, no Laboratório da Cidade do Farol, e escolha a sua primeira criatura.', feita: j => j.time.length + j.armazem.length > 0 || Object.keys(j.bestiario || {}).length > 0 },   // quem chega ao Vitral sem criatura (recomeço por ilha) já teve o primeiro: vale o luminário
  { id: 'p_especies', titulo: 'Pilhas novas', npc: 'Anselma', regiao: 'campo', premio: 'Prêmio de marco do luminário',
    desc: 'Registre 3 espécies no luminário. Os Campos Dourados, ao sul da Cidade, são o melhor lugar para começar.', feita: j => Object.keys(j.bestiario).length >= 3, progresso: j => [Math.min(3, Object.keys(j.bestiario).length), 3] },
  { id: 'p_taiany', titulo: 'A guardiã do norte', npc: 'Zuleica', regiao: 'vila', desafio: 'taiany',
    desc: 'A Zuleica guarda a saída norte da Cidade com um time de Fogo, nível 10. Vença para abrir o caminho.', feita: j => !!j.vencidos.taiany },
  { id: 'p_guilherme', titulo: 'Firme como pedra', npc: 'Bento', regiao: 'pedreira', desafio: 'guilherme',
    desc: 'O Bento espera na Serra do Clarão com um time de Pedra e Planta, nível 17.', feita: j => !!j.vencidos.guilherme },
  { id: 'p_vitoria', titulo: 'O alto do Pico', npc: 'Yara', regiao: 'pico', desafio: 'vitoria',
    desc: 'A Yara fica no Pico Boreal com um time de Água e Gelo, nível 24.', feita: j => !!j.vencidos.vitoria },
  { id: 'p_joao', titulo: 'Seis contra seis', npc: 'Heitor', regiao: 'arena', desafio: 'joao',
    desc: 'O Heitor, campeão de Lumorya, espera na Arena, no alto da ilha, depois das Ruínas Violeta: seis contra seis, nível 30.', feita: j => !!j.vencidos.joao },
  // ---------- 1.16: a história continua na Ilha do Vitral ----------
  { id: 'p_bestiario', titulo: 'O mapa da rota', npc: 'Seu Quirino', regiao: 'campo', premio: 'O Vaga-lume volta a navegar',
    desc: 'O Seu Quirino só zarpa com quem conhece a ilha inteira: registre 34 das 45 espécies da Ilha do Farol no luminário.', feita: j => faltaParaNavegar(j).pode || !!j.descobertas.porto_arca, progresso: j => [Math.min(faltaParaNavegar(j).tem, faltaParaNavegar(j).precisa), faltaParaNavegar(j).precisa] },
  { id: 'p_embarque', titulo: 'Terra à vista', npc: 'Seu Quirino', regiao: 'campo',
    desc: 'O Vaga-lume está pronto. Fale com o Seu Quirino no cais, ao sul dos Campos Dourados, e embarque para a Ilha do Vitral.', feita: j => !!j.descobertas.porto_arca },
  { id: 'p_ravi', titulo: 'O punho do bambuzal', npc: 'Damião', regiao: 'mangue', desafio: 'ravi',
    desc: 'O Damião guarda a entrada do Bambuzal Âmbar com um time de Luta e Planta, nível 10.', feita: j => !!j.vencidos.ravi },
  { id: 'p_marina', titulo: 'Vento a favor', npc: 'Neusa', regiao: 'dunas', desafio: 'marina',
    desc: 'A Neusa espera na saída das Dunas Âmbar com um time de Vento e Raio, nível 17.', feita: j => !!j.vencidos.marina },
  { id: 'p_otto', titulo: 'Ferro e ferrugem', npc: 'Ícaro', regiao: 'sucata', desafio: 'otto',
    desc: 'O Ícaro fecha o caminho do Pátio do Latão para a baía com um time de Metal e Pedra, nível 24.', feita: j => !!j.vencidos.otto },
  { id: 'p_helena', titulo: 'A campeã do Vitral', npc: 'Selene', regiao: 'arena2', desafio: 'helena',
    desc: 'A Selene, campeã da Ilha do Vitral, espera na Arena, na ilhota do meio do mar: seis contra seis, nível 30.', feita: j => !!j.vencidos.helena },
  { id: 'p_guilherme_arca', titulo: 'Estou de volta!', npc: 'Bento', regiao: 'arena2', desafio: 'guilherme_arca', premio: 'Campeão das duas ilhas: tudo se junta',
    desc: 'O Bento invadiu a Arena do Vitral com um time novo. É o último desafio.', feita: j => !!j.vencidos.guilherme_arca },
];
export const PRINCIPAL = Object.fromEntries(PRINCIPAIS.map(m => [m.id, m]));
// a missão principal de agora: a primeira ainda não feita (null = história completa)
export const principalAtual = j => PRINCIPAIS.find(m => !m.feita(j)) || null;
export const MISSAO = Object.fromEntries(MISSOES.map(m => [m.id, m]));
export const MAX_MISSOES_ATIVAS = 3;
