// Porta do jogo: o cliente nunca muda o progresso sozinho; ele pede para uma Sessao.
// Local: a Sessao roda aqui no navegador (modo solo, gravação local). Online: roda no servidor e a resposta traz o estado novo.
import { Sessao } from '../engine/sessao.js';

export class PortaLocal {
  constructor(jogador, rng) { this.online = false; this.s = new Sessao(jogador, rng); }
  get b() { return this.s.b; }
  get jogador() { return this.s.j; }
  async chamar(metodo, args = []) { return this.s.chamar(metodo, args); }
}
// Online: `enviar` manda { metodo, args } pelo WebSocket e devolve a resposta { r, estado }.
export class PortaRemota {
  constructor(enviar, estado) { this.online = true; this.enviar = enviar; this.jogador = estado.jogador; this.b = estado.b; this.regiao = estado.regiao; }
  async chamar(metodo, args = []) {
    const resp = await this.enviar({ t: 'jogo', metodo, args });
    if (resp.estado) { this.jogador = resp.estado.jogador; this.b = resp.estado.b; this.regiao = resp.estado.regiao; }
    return resp.r || { ok: false, motivo: 'Sem resposta do servidor.' };
  }
}
