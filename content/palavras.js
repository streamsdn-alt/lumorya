// Conversa segura (0.22.0): muita criança joga. O que é palavrão, telefone, e-mail ou endereço de site vira "•••" antes de chegar aos outros,
// e nome público (apelido, clã) com palavrão não passa. Quem aplica é o servidor.
const RAIZES = ['caralh', 'porr[ao]', 'bucet', 'arrombad', 'punhet', 'xoxot', 'xerec', 'piroc', 'vagabund', 'fod[aeiou]', 'fud[aeiou]', 'fdp', 'pqp', 'vsf', 'vtnc', 'viad(o|inho|ao)', 'boquet', 'siriric', 'estupr', 'nazist', 'hitler', 'porno', 'merd(a|inha)', 'retardad'];
const INTEIRAS = ['cu', 'cuzao', 'cuzinho', 'puta', 'puto', 'putas', 'putaria', 'puteiro', 'corno', 'crl', 'krl', 'tnc', 'nude', 'nudes', 'sexo', 'pedofilo', 'bosta', 'fuck', 'fucking', 'shit', 'bitch', 'porn', 'sex', 'nigger', 'nigga'];
const RE_FEIA = new RegExp(`^(?:(?:${RAIZES.join('|')})|(?:${INTEIRAS.join('|')})$)`);
const TROCAS = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
const lisa = p => [...p.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()].map(x => TROCAS[x] || x).join('').replace(/[^a-z]/g, '');
// letra repetida para disfarçar ("meeerda") conta como uma; "rr" continua valendo
const feia = p => { const a = lisa(p); return !!a && (RE_FEIA.test(a) || RE_FEIA.test(a.replace(/(.)\1{2,}/g, '$1')) || RE_FEIA.test(a.replace(/([^r])\1+/g, '$1'))); };
export const TAPA = '•••';
const CONTATO = [/\S+@\S+\.\S+/g, /(?:https?:\/\/|www\.)\S+/gi, /\b[\p{L}\d-]+\.(?:com|net|org|br|gg|io|me|tv|link|xyz)\b\S*/giu, /(?:\+?\d[\s().-]*){8,}/g];
// letras soltas ("p u t a") são lidas juntas
const SOLTAS = /(?<!\S)(?:\S[\s.*_-]+){2,}\S(?!\S)/g;
export function suavizar(t) {
  let s = String(t); for (const r of CONTATO) s = s.replace(r, m => TAPA + (/\s$/.test(m) ? ' ' : ''));
  s = s.replace(SOLTAS, m => (feia(m) ? TAPA : m));
  return s.replace(/\S+/g, p => (feia(p) ? TAPA : p));
}
const RESERVADOS = /^(admin|administrador|moderador|suporte|lumorya|equipelumorya)/;
export function nomeLimpo(t) { const s = String(t || ''), tudo = lisa(s); return !RESERVADOS.test(tudo) && suavizar(s) === s && !s.split(/[\s_-]+/).some(feia) && !(s.length < 17 && /[\s_-]/.test(s) && feia(tudo) && s.split(/[\s_-]+/).every(p => p.length < 3)); }
export const MOTIVOS = [['ofensa', 'Ofendeu ou xingou'], ['dados', 'Pediu dados, foto ou encontro'], ['golpe', 'Tentou enganar'], ['nome', 'Nome impróprio'], ['outro', 'Outro motivo']];
export const DENUNCIA = { porDia: 8, provas: 12 };   // denúncias por pessoa a cada dia · quantas falas recentes vão junto
