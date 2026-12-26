#!/usr/bin/env bash
# Instala ou atualiza o Lumorya nesta máquina (Debian/Ubuntu). Rode como root, de dentro da pasta do projeto:
#   sudo bash deploy/instalar.sh
# Não mexe em nada que já esteja rodando: cria um usuário próprio, usa /opt/lumorya e /var/lib/lumorya,
# e escuta só em 127.0.0.1:8797. Expor para fora é um passo separado (ver README.md).
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Rode como root (sudo)."; exit 1; }
command -v node >/dev/null || { echo "Falta o Node.js 22.13 ou mais novo. Veja README.md."; exit 1; }
node -e 'const [a,b]=process.versions.node.split(".").map(Number); if (a<22||(a===22&&b<13)) { console.error("Node "+process.versions.node+" é antigo: precisa do 22.13 ou mais novo."); process.exit(1) }'
id lumorya >/dev/null 2>&1 || useradd --system --home /opt/lumorya --shell /usr/sbin/nologin lumorya
mkdir -p /opt/lumorya /var/lib/lumorya
ORIGEM="$(pwd -P)"
# primeiro monta e testa aqui, na pasta de onde se instala: se algo falhar, o jogo que está no ar não é tocado
npm ci --no-audit --no-fund
node tools/build.mjs
npm test
if [ "$ORIGEM" != /opt/lumorya ]; then
  # tira o código da versão anterior (arquivo que saiu do projeto não pode sobrar); banco, .env e áudios ficam
  for d in client content engine server tests tools; do rm -rf "/opt/lumorya/$d"; done
  # cópia do projeto (sem dependências baixadas, sem banco, sem .env)
  tar --exclude=node_modules --exclude=.git --exclude=dados --exclude=.env --exclude=./audio/entrada -cf - . | tar -xf - -C /opt/lumorya
fi
cd /opt/lumorya
npm ci --no-audit --no-fund
[ -f /etc/lumorya.env ] || { cp .env.exemplo /etc/lumorya.env; chmod 640 /etc/lumorya.env; chown root:lumorya /etc/lumorya.env; }
chown -R lumorya:lumorya /var/lib/lumorya
chmod 750 /var/lib/lumorya   # o banco e as cópias têm os dados das contas: só o usuário do serviço lê
chown -R root:lumorya /opt/lumorya && chmod -R g+rX,o-rwx /opt/lumorya
install -m 644 deploy/lumorya.service /etc/systemd/system/lumorya.service
install -m 644 deploy/lumorya-copia.service deploy/lumorya-copia.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable lumorya >/dev/null
systemctl enable --now lumorya-copia.timer >/dev/null
# quem está jogando recebe um aviso um minuto antes (só se o servidor que está no ar já sabe avisar, e só se houver alguém)
if curl -fsS http://127.0.0.1:8797/saude 2>/dev/null | grep -q '"avisa":true' && ! curl -fsS http://127.0.0.1:8797/saude | grep -q '"online":0'; then systemctl kill -s SIGUSR2 --kill-who=main lumorya; echo 'Avisei quem está jogando; reinício em 60 s.'; sleep 60; fi
systemctl restart lumorya
sleep 1
curl -fsS http://127.0.0.1:8797/saude && echo && echo "Lumorya no ar em 127.0.0.1:8797. Próximo passo: deploy/Caddyfile.exemplo."
