// 1.18: criaturas únicos, troca do líder, favorito, contadores do perfil, missões do mapa e luz da batalha
import test from 'node:test';
import assert from 'node:assert/strict';
import { criar, atributos } from '../engine/criatura.js';
import { variacaoDe, sexoDe, tomDe, tamanhoDe, marcaDe, darIdentidade } from '../engine/unico.js';
import { registrarChegada, aoTrocar } from '../engine/vinculo.js';
import { novoJogador, normalizar } from '../engine/jogador.js';
import { Sessao } from '../engine/sessao.js';
import { criarRng } from '../engine/rng.js';
import { ESPECIES } from '../content/especies.js';
import { UNICO, SEM_SEXO } from '../content/unico.js';
import { venderCriatura } from '../engine/comercio.js';

const T0 = 1.8e12;
test('conta antiga: ninguém fica mais fraco, quem estava de vida cheia continua cheio e ler de novo não muda nada', () => {
  for (let i = 0; i < 60; i++) {
    const m = criar('plibo', 5 + i % 20), ferido = criar('nubru', 12); ferido.hp = 17; const antes = [atributos(m), atributos(ferido)];
    const j = normalizar({ ...novoJogador(), time: [m, ferido] }), d = [atributos(j.time[0]), atributos(j.time[1])];
    antes.forEach((a, n) => { for (const k in a) assert.ok(d[n][k] >= a[k], k); }); assert.equal(j.time[0].hp, d[0].hp); assert.equal(j.time[1].hp, 17);
    const c = JSON.stringify(j); assert.equal(JSON.stringify(normalizar(JSON.parse(c))), c);
  }
});
const sessao = () => { let t = T0; const j = novoJogador(); j.time = ['mulbi', 'plibo', 'nubru', 'quibo'].map(sp => registrarChegada(criar(sp, 8), 'captura', 'campo', T0)); const s = new Sessao(j, criarRng(3), { agora: () => t }); return { s, j, passa: ms => { t += ms; } }; };
test('líder: o tocado troca de lugar com o primeiro e os outros ficam onde estavam', () => {
  const { s, j } = sessao(), ids = j.time.map(m => m.id); assert.ok(s.chamar('lider', [ids[2]]).ok); assert.deepEqual(j.time.map(m => m.id), [ids[2], ids[1], ids[0], ids[3]]); assert.equal(s.chamar('lider', ['nada']).ok, false);
});
test('favorito: não pode ser vendido até perder a estrela', () => {
  const { s, j } = sessao(), m = j.time[1]; assert.equal(s.chamar('favoritar', [m.id]).fav, true); const r = venderCriatura(j, m.id); assert.equal(r.ok, false); assert.match(r.motivo, /favorito/); assert.equal(s.chamar('favoritar', [m.id]).fav, false); assert.equal(venderCriatura(j, m.id).ok, true); assert.equal(s.chamar('favoritar', ['x']).ok, false);
});
test('perfil: a distância conta passos e ignora saltos, portas e posições inválidas', () => {
  const { s, j, passa } = sessao(); s.chamar('andar', [100, 100]); passa(500); s.chamar('andar', [140, 100]); assert.equal(j.cont.andou, 40);
  passa(500); s.chamar('andar', [2000, 900]); assert.equal(j.cont.andou, 40, 'teleporte não conta'); passa(500); s.chamar('andar', [2030, 900]); assert.equal(j.cont.andou, 70);
  j.sala = 'loja'; passa(500); s.chamar('andar', [2040, 900]); assert.equal(j.cont.andou, 70, 'entrar numa casa não conta'); assert.equal(s.chamar('andar', ['a', null]).ok, false);
});
test('batalha viva: a luz acompanha a hora e as regiões de céu próprio não mudam', async () => {
  const { luzDaHora, ceuDaHora } = await import('../client/batalha/camadas.js'); assert.deepEqual(luzDaHora('campo', 0.5), { noite: 0, ouro: 0 }); assert.equal(luzDaHora('campo', 0).noite, 1); assert.ok(luzDaHora('campo', 0.68).ouro > 0.5); assert.deepEqual(luzDaHora('vulcao', 0), { noite: 0, ouro: 0 }); assert.deepEqual(luzDaHora('campo', null), { noite: 0, ouro: 0 });
  assert.deepEqual(ceuDaHora(['#8fd3ff', '#d4f1ff'], { noite: 0, ouro: 0 }), ['#8fd3ff', '#d4f1ff']);
});
