// Cópia de segurança do banco com o servidor ligado: node deploy/backup.mjs /var/lib/lumorya/lumorya.db /var/backups/lumorya
// Guarda as 14 cópias mais recentes. Sugestão de agenda (crontab do usuário lumorya): 15 4 * * * node /opt/lumorya/deploy/backup.mjs …
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
const [banco, pasta] = process.argv.slice(2);
if (!banco || !pasta) { console.error('uso: node deploy/backup.mjs <banco> <pasta>'); process.exit(1); }
fs.mkdirSync(pasta, { recursive: true });
const destino = path.join(pasta, `lumorya-${new Date().toISOString().replace(/[:.]/g, '-')}.db`);
const db = new DatabaseSync(banco); db.exec(`VACUUM INTO '${destino.replace(/'/g, "''")}'`); db.close();
const velhos = fs.readdirSync(pasta).filter(f => /^lumorya-.*\.db$/.test(f)).sort().slice(0, -14);
for (const f of velhos) fs.unlinkSync(path.join(pasta, f));
console.log('cópia gravada em', destino);
