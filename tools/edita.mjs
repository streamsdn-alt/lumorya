// Ajuda para edições por roteiro: troca um trecho que precisa existir exatamente uma vez no arquivo (senão, para com erro).
import fs from 'node:fs';
export function edita(arquivo, trocas) {
  let s = fs.readFileSync(arquivo, 'utf8');
  for (const [de, para] of trocas) {
    const n = s.split(de).length - 1;
    if (n !== 1) throw new Error(`${arquivo}: esperava 1 ocorrência, achei ${n}: ${de.slice(0, 90)}`);
    s = s.replace(de, () => para);
  }
  fs.writeFileSync(arquivo, s);
}
