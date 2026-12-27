# Lumorya

RPG 2D em pixel art, no navegador, com conta própria. Projeto separado do Box World: pasta, repositório, banco, porta, endereço e serviço próprios.
A base de código veio do Box World 2.0.0; o documento do jogo está em `docs/origem/`.

- O que é o jogo e o que tem nele: `RESUMO.md` (atualizar a cada versão)
- Montar: `npm ci` e `node tools/build.mjs` (sai em `dist/Lumorya.html`)
- Testar: `node --test tests/*.test.js`
- Rodar aqui: `LY_BANCO=./dados/teste.db node server/iniciar.js` e abrir `http://localhost:8797`
- Instalar ou atualizar no servidor: `bash deploy/instalar.sh` (usuário `lumorya`, `/opt/lumorya`, `/var/lib/lumorya`, `/etc/lumorya.env`, porta 8797)
- Cópia diária do banco: `lumorya-copia.timer`

Os identificadores internos (`caixa_comum` = Pilha de Cobre, `caixa_arcana` = Prata, `caixa_soberana` = Ouro) são os da base e não aparecem para quem joga.

## Conferir com os olhos

`node tools/partida.mjs`, `node tools/passeio.mjs <menus|salas|comum|arcana|soberana>` e `node tools/passeio2.mjs <bento|sorvhael|dois>` jogam sozinhos num servidor temporário e deixam fotos do celular em pé em `fotos/`.
