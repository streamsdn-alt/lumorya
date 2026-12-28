// Conversa segura (0.22.0): muita criança joga. O que é palavrão, telefone, e-mail ou endereço de site vira "•••" antes de chegar aos outros,
// e nome público (apelido, clã) com palavrão não passa. Quem aplica é o servidor.
// raízes que não existem dentro de palavra comum: valem em qualquer lugar da palavra ("filhodaputa", "xcaralho")
const DENTRO = ['caralh', 'karalh', 'bucet', 'arrombad', 'punhet', 'xoxot', 'xerec', 'piroc', 'boquet', 'siriric', 'estupr', 'filhodaput', 'filhadaput', 'nazist'];
const INICIO = ['porra(?!d)', 'vagabund', 'fod[aeiou]', 'fud(?!enci)[aeiou]', 'fdp', 'pqp', 'vsf', 'vtnc', 'viad(o|inho|ao)', 'hitler', 'porno', 'merd(a|inha)', 'retardad', 'put(a|o|as|aria|eiro|inha)$', 'fuck'];
const INTEIRAS = ['cu', 'cuzao', 'cuzinho', 'corno', 'crl', 'krl', 'tnc', 'nude', 'nudes', 'sexo', 'pedofilo', 'bosta', 'shit', 'bitch', 'porn', 'nigger', 'nigga'];
const RE_FEIA = new RegExp(`(?:${DENTRO.join('|')})|^(?:${INICIO.join('|')})|^(?:${INTEIRAS.join('|')})$`);
const TROCAS = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
const lisa = p => [...p.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()].map(x => TROCAS[x] || x).join('').replace(/[^a-z]/g, '');
// letra repetida para disfarçar ("meeerda") conta como uma; "rr" continua valendo
const uma = p => { const a = lisa(p); return !!a && (RE_FEIA.test(a) || RE_FEIA.test(a.replace(/(.)\1{2,}/g, '$1')) || RE_FEIA.test(a.replace(/([^r])\1+/g, '$1'))); };
// a palavra inteira, e também cada pedaço dela entre sinais e sem os números das pontas ("vaca/puta", "puta99")
const feia = p => uma(p) || p.split(/[^\p{L}\p{N}@$!]+/u).some(q => q && (uma(q) || uma(q.replace(/^\d+|\d+$/g, '').replace(/!+$/, ''))));
export const TAPA = '•••';
const CONTATO = [/\S+@\S+\.\S+/g, /(?:https?:\/\/|www\.)\S+/gi, /(?<![\p{L}\d.-])[\p{L}\d-]+\.(?:com|net|org|gg|io|tv|link|xyz)(?:\.br)?(?![\p{L}\d])\S*/giu, /(?<!\d)\d{4,5}[ -]\d{4}(?!\d)/g, /\(?\b\d{2}\)?[ .-]*9?[ .-]?\d{4}[ .-]?\d{4}\b/g];   // telefone: com o traço, ou com o código da cidade
const QUANTIA = /^\d{1,3}(?:\.\d{3})+$|^\d+0{5,}$/;   // 90.000.000 e 1000000000 são ouro, não telefone
// letras soltas ("p u t a") são lidas juntas
const SOLTAS = /(?<!\S)(?:\S[\s.*_-]+){2,}\S(?!\S)/g;
export function suavizar(t) {
  let s = String(t); for (const r of CONTATO) s = s.replace(r, m => QUANTIA.test(m.trim()) ? m : TAPA + (/\s$/.test(m) ? ' ' : ''));
  s = s.replace(SOLTAS, m => (feia(m) ? TAPA : m));
  return s.replace(/\S+/g, p => (feia(p) ? TAPA : p));
}
const RESERVADOS = /^(o|a)?(admin|adm$|staff|moderador|suporte|lumorya|equipelumorya)/;
// nome curto: além das palavras, olha o nome colado ("puta_x", "PutaX", "Pu Ta")
// o mesmo cuidado sem os nomes reservados: serve para apelido de criatura
export const nomeLimpo = t => !RESERVADOS.test(lisa(String(t || ''))) && semOfensa(t);
export function semOfensa(t) { const s = String(t || ''), tudo = lisa(s), partes = s.split(/(?<=\p{Ll})(?=\p{Lu})|[\s_-]+/u); return suavizar(s) === s && !partes.some(feia) && !(partes.length > 1 && partes.every(p => p.length < 3) && feia(tudo)); }
export const MOTIVOS = [['ofensa', 'Ofendeu ou xingou'], ['dados', 'Pediu dados, foto ou encontro'], ['golpe', 'Tentou enganar'], ['nome', 'Nome impróprio'], ['outro', 'Outro motivo']];
export const DENUNCIA = { porDia: 8, provas: 12 };   // denúncias por pessoa a cada dia · quantas falas recentes vão junto
