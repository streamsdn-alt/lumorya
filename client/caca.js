// Captura de chefe depois da vitória. A Sessao decide tudo (capturarBoss, engine/caca.js); a cena está em client/batalha/fluxo.js (cenaDaCaca): o mesmo palco da luta.
// Quem deu o golpe final segue direto da vitória para a cena; quem só ajudou é chamado aqui, quando está livre no mapa.
import { J, $ } from './jogo.js';
import { cenaDaCaca } from './batalha/fluxo.js';

const vistas = new Set();
export function oferecerCaca(lista) { const c = (lista || []).find(q => !vistas.has(q.id) && J.cacaVista !== q.id); if (!c || J.encontrando || J.modo !== 'mundo' || !$('#painel').hidden || !$('#fala').hidden) return; vistas.add(c.id); cenaDaCaca(c); }
export const telaDaCaca = c => cenaDaCaca(c);
