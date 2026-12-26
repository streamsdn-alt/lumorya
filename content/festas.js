// Festas do ano (1.22), sobre a base do Natal (content/natal.js): entram e saem sozinhas pela data, no horário de Brasília, na praça das duas cidades.
// Só enfeites e um presente por dia. O primeiro presente de cada festa traz uma peça para a casa que não se compra.
import { NATAL, ehNatal } from './natal.js';
export const FESTAS = {
  pascoa: { nome: 'Páscoa', titulo: 'Feliz Páscoa!', lugar: 'Cesta de Páscoa', rotulo: 'Cesta', peca: 'cesta_pascoa', fitas: ['#f7a8c4', '#fff0a8', '#a8dcf0', '#c4e8a8'], presentes: [{ petisco: 3 }, { caixa_comum: 3 }, { pocao: 2 }, { petisco: 2, caixa_comum: 1 }] },
  junina: { nome: 'Festa junina', titulo: 'Viva São Heitor!', lugar: 'Fogueira', rotulo: 'Fogueira', peca: 'fogueirinha', fitas: ['#e2553d', '#ffc93c', '#4a90d9', '#4fa36a', '#ff8a3d'], presentes: [{ petisco: 3 }, { pocao: 3 }, { caixa_comum: 3 }, { remedio: 2, petisco: 1 }] },
  halloween: { nome: 'Dia das Bruxas', titulo: 'Doces ou travessuras?', lugar: 'Abóbora gigante', rotulo: 'Doces', peca: 'abobora', fitas: ['#ff8a3d', '#7a4fc4', '#2a1c33'], presentes: [{ petisco: 4 }, { caixa_comum: 3 }, { pocao: 2, petisco: 1 }, { essencia: 1 }] },
};
const FUSO = 3 * 3600000, DIA = 86400000;
// domingo de Páscoa (cálculo gregoriano), em dias desde 1970
export function domingoDePascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433);
  const mes = Math.floor((h + l - 7 * m + 90) / 25), dia = (h + l - 7 * m + 33 * mes + 19) % 32; return Math.floor(Date.UTC(ano, mes - 1, dia) / DIA);
}
export function festaDe(agora = Date.now()) {
  if (ehNatal(agora)) return 'natal'; const d = new Date(agora - FUSO), k = (d.getUTCMonth() + 1) * 100 + d.getUTCDate(), hoje = Math.floor((agora - FUSO) / DIA), p = domingoDePascoa(d.getUTCFullYear());
  if (hoje >= p - 7 && hoje <= p + 1) return 'pascoa'; if (k >= 610 && k <= 705) return 'junina'; if (k >= 1020 && k <= 1102) return 'halloween'; return null;
}
export const presenteDaFesta = (id, dia) => { const l = FESTAS[id].presentes; return l[((dia % l.length) + l.length) % l.length]; };
export const usoDaFesta = (mapa, id) => { const a = NATAL.arvore[mapa]; return a && { id: 'festa', acao: 'festa', rotulo: FESTAS[id].rotulo, x: a.x, y: a.y + a.h, alvo: [a.x, a.y - 2, a.w, a.h + 2] }; };
