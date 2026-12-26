// Como cada criatura se mexe (1.24). Nada aqui é desenhado à mão: os pontos do desenho parado são remontados por uma regra que depende do jeito dele.
//   passos  — quem tem pés: respira, abana a cauda; andando, balança e levanta uma metade da base de cada vez
//   pulo    — quem não tem pés (gotas, chamas, pedras): encolhe e estica; andando, sai do chão
//   flutua  — quem voa ou paira: sobe e desce; quem tem asas bate as asas, quem não tem balança a barra de baixo
//   desliza — peixes, enguias e polvos: o corpo ondula
// Todo desenho olha para a ESQUERDA; quem espelha para a direita é criaturas.js.

export const JEITO_DE_ANDAR = {
  lumis: 'pulo', gotal: 'pulo', seixim: 'pulo', cascal: 'pulo', picolim: ['pulo', 'pulo', 'passos'], coralim: 'pulo', castelim: ['pulo', 'pulo', 'passos'], velim: ['pulo', 'pulo', 'flutua'],
  latinha: ['pulo', 'passos', 'passos'], coquim: ['pulo', 'passos', 'passos'], cactim: ['pulo', 'passos', 'passos'], esporim: 'pulo', sumbo: 'pulo', foquim: 'pulo', ferrito: ['pulo', 'passos', 'passos'], grenim: ['pulo', 'passos', 'passos'], pilhim: 'passos',
  nimbu: 'flutua', umbri: 'flutua', fumix: 'flutua', lumaris: 'flutua', estal: 'flutua', key: 'flutua', vagalim: 'flutua', pipim: 'flutua', brisim: 'flutua', solim: 'flutua', cavalim: 'flutua',
  plumin: ['pulo', 'flutua', 'flutua'], corvim: ['pulo', 'flutua', 'flutua'], albim: ['pulo', 'flutua', 'flutua'], ancorim: ['pulo', 'pulo', 'flutua'], louvim: ['passos', 'passos', 'flutua'],
  borbul: 'desliza', polpim: 'desliza', enguim: 'desliza',
  abelim: 'flutua', coelim: ['pulo', 'passos', 'passos'], lanim: 'passos', galim: 'passos', girim: ['pulo', 'passos', 'passos'], ursim: 'passos', ouricim: 'passos', corujim: ['pulo', 'flutua', 'flutua'], axolim: 'passos', libelim: 'flutua', morcim: 'flutua', gatim: 'passos', toupim: ['pulo', 'passos', 'passos'], pinguelo: 'passos', chifrim: 'passos', flocim: 'flutua', carvim: ['pulo', 'passos', 'pulo'], trovim: ['pulo', 'passos', 'passos'], elmim: 'flutua', sinim: ['pulo', 'passos', 'passos'], totim: 'pulo', estrelim: 'passos', abacaxim: 'passos', tochim: ['pulo', 'pulo', 'passos'], conchim: 'passos', anzolim: 'desliza', ostrim: 'pulo', lodim: ['pulo', 'desliza', 'desliza'], algim: ['pulo', 'desliza', 'desliza'], pandim: 'passos', orquim: ['pulo', 'passos', 'passos'], fossim: ['pulo', 'passos', 'passos'], cativim: 'pulo', antenim: ['pulo', 'passos', 'passos'], fornim: ['pulo', 'passos', 'passos'], geladim: 'passos', cubim: ['pulo', 'desliza', 'desliza'], morsim: 'pulo', arraim: 'flutua', baleim: 'flutua', cervalva: 'passos', serpelago: 'desliza', miragrifo: 'passos', colossucata: 'passos',
  cristil: ['pulo', 'pulo', 'flutua'],
};
export const jeitoDeAndar = (sp, est = 0) => { const j = JEITO_DE_ANDAR[sp]; return Array.isArray(j) ? j[Math.min(est, j.length - 1)] : j || 'passos'; };

const naLista = (lista, sp, est) => { const l = lista[sp]; return l === true || !!l && l.includes(est); };
// quem tem asas (ou barbatanas largas) para bater: true = todas as formas
export const ASAS = { plumin: [1, 2], albim: [1, 2], corvim: [1, 2], corujim: [1, 2], brisim: true, vagalim: true, louvim: [2], libelim: true, morcim: true, abelim: true, drakim: [1, 2], nimbu: [1], miragrifo: true, totim: [2], cristil: [2], key: [2], arraim: true };
// chama ou folhagem no alto, que balança; e quem balança inteiro, preso por um ponto (sino, cata-vento, pipa)
export const CHAMA = { lumis: true, chispim: [2], brasquito: [2], fumix: [2], carvim: true, tochim: true, velim: true, fornim: true, girim: [2], escorpim: [2], estal: true, lobreu: true };
export const COPA = { brotto: true, tortuga: true, manguim: true, coquim: true, abacaxim: true, algim: true, orquim: true, lodim: true, girim: [0, 1], coelim: true, axolim: true, umbri: [0], coralim: true, lumaris: [2], cervalva: true, plumin: [0] };
export const BALANCA = { sinim: true, cativim: true, pipim: true };
const onda = Math.sin, R = Math.round;

// Remonta um desenho: devolve os números das cores num quadro de TAM × TAM, com os pés PES pixels acima da borda.
// Para cada ponto do quadro a regra diz de onde ele vem no desenho parado (assim nunca sobra buraco).
export function mover(p, o, TAM, PES) {
  const { L, A, pontos } = p, { sp, est, v, jeito, anda } = o, out = new Uint8Array(TAM * TAM), ox = Math.floor((TAM - L) / 2), oy = TAM - PES - A;
  const andando = anda != null, a = andando ? anda * Math.PI / 2 : o.quadro * Math.PI / 4, asas = naLista(ASAS, sp, est), voa = jeito === 'flutua', chama = naLista(CHAMA, sp, est), copa = chama || naLista(COPA, sp, est), balanca = naLista(BALANCA, sp, est);
  const cx = L / 2, deLado = v !== 'F' && v !== 'C', deitado = L > A * 1.15, forca = Math.max(1, A / 34), base = andando ? 0 : Math.round((1 - Math.cos(a)) / 2);
  const de = [0, 0];
  const regra = {
    // a metade de um lado da base levanta e o corpo pende para o outro; parado, só o peito sobe e desce
    passos(x, y) {
      if (!andando) { de[0] = x; de[1] = y < A * 0.56 - base ? y + base : y; return; }
      const lado = anda === 0 ? -1 : anda === 2 ? 1 : 0, sobe = anda % 2, zona = Math.max(4, R(A * 0.22)), topo = A - zona, K = lado ? Math.max(2, R(zona * 0.42)) : 0, yy = y + sobe;
      if (yy >= topo) { de[0] = x; de[1] = lado && (x - cx) * lado < 0 ? yy + K : yy; return; }
      de[0] = x - R(lado * Math.max(1, A / 26) * (topo - yy) / topo); de[1] = yy;
    },
    pulo(x, y) {
      const [ey, ex, sobe] = andando ? [[0.88, 1.07, 0], [1.07, 0.95, 2], [1, 1, 4], [0.96, 1.03, 1]][anda] : [1 + 0.045 * onda(a), 1 - 0.035 * onda(a), 0];
      de[0] = cx + (x + 0.5 - cx) / ex - 0.5; de[1] = A - (A - (y + 0.5 + sobe)) / ey - 0.5;
    },
    // o corpo sobe e desce; sem asas, a barra de baixo (véu, fumaça, tentáculos) ondula
    flutua(x, y) {
      const yy = y + R(1.5 + 1.5 * onda(a)); de[0] = x; de[1] = yy;
      if (!asas) { const k = (yy / A - 0.55) / 0.45; if (k > 0) de[0] = x - R(onda(a - yy * 0.32) * (andando ? 2 : 1.5) * k); }
      if (andando) de[0] -= R((0.5 - yy / A) * 2 * (deLado ? 1 : onda(a)) * forca);
    },
    desliza(x, y) {
      const f = andando ? 1 : 0.6;
      if (deitado) { const k = x / L; de[0] = x; de[1] = y + 1 + R(onda(k * 6.28 - a) * (0.5 + k * 1.7) * f); }
      else { const k = y / A; de[0] = x - R(onda(k * 5 - a) * (0.5 + k * 1.8) * f); de[1] = y + (andando ? [0, 1, 0, -1][anda] : base); }
    },
  }[jeito] || (() => {});
  const bate = onda(voa ? a * (andando ? 1 : 2) : a) * (voa ? 1 : 0.45);
  for (let Y = 0; Y < TAM; Y++) for (let X = 0; X < TAM; X++) {
    const x = X - ox, y = Y - oy; regra(x, y); let sx = de[0], sy = de[1];
    if (asas) {   // de frente e de costas as pontas sobem e descem; de lado a asa (no alto, atrás) estica e encolhe
      if (v === 'L') { const pe = A * 0.55, k = Math.min(1, (sx / L - 0.36) / 0.16); if (sy < pe && k > 0) sy = pe - (pe - sy) / (1 + 0.2 * bate * k); }
      else { const k = (Math.abs(sx - cx) / cx - 0.36) / 0.64; if (k > 0 && sy < A * 0.86) sy += bate * k * 3.4 * forca; }
    } else if (jeito === 'passos' && deLado && sy < A * 0.84) {   // a cauda, atrás
      const k = (sx / L - 0.74) / 0.26; if (k > 0) sy += onda(a) * 1.7 * k * Math.min(1, (A * 0.84 - sy) / (A * 0.16));
    }
    if (copa) { const alto = A * (chama ? 0.36 : 0.4), k = 1 - sy / alto; if (k > 0) sx -= onda(chama ? a * 2 + sy * 0.5 : a + sy * 0.12) * (chama ? 1.5 : 1.4) * k * Math.min(1.5, forca); }
    if (balanca) sx -= onda(a) * 1.6 * (sp === 'sinim' ? sy / A : 1 - sy / A);
    sx = R(sx); sy = R(sy); if (sx >= 0 && sy >= 0 && sx < L && sy < A) out[Y * TAM + X] = pontos[sy * L + sx];
  }
  return out;
}

// A direção (0 a 7, como a das pessoas) de quem se deslocou (dx, dy), amaciada para não tremer. s guarda o rumo; devolve s.vira.
export function virar(s, dx, dy) {
  if (Math.abs(dx) + Math.abs(dy) < 0.01) return s.vira; const d = Math.hypot(dx, dy); s.rx = (s.rx || 0) * 0.8 + dx / d * 0.2; s.ry = (s.ry || 0) * 0.8 + dy / d * 0.2;
  const a = Math.abs(s.rx), b = Math.abs(s.ry), min = Math.min(a, b), max = Math.max(a, b); if (max < 0.05) return s.vira ??= 0;
  return s.vira = min > max * 0.45 ? (s.ry > 0 ? 4 : 6) + (s.rx > 0 ? 1 : 0) : a > b ? (s.rx < 0 ? 1 : 2) : s.ry < 0 ? 3 : 0;
}
// para onde olha quem está parado há `s` segundos: depois de um instante, quem ficou de costas se vira para a tela
export const olharParado = (dir, s) => s < 1.4 || dir == null ? dir : [0, 4, 5, 0, 4, 5, 4, 5][dir];
