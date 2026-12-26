# Lumorya

RPG 2D em pixel art, no navegador, com conta própria. Projeto separado do Box World: pasta, repositório, banco, porta, endereço e serviço próprios.
A base de código veio do Box World 2.0.0; o documento do jogo está em `docs/origem/`.

- Montar: `npm ci` e `node tools/build.mjs` (sai em `dist/Lumorya.html`)
- Testar: `node --test tests/*.test.js`
- Rodar aqui: `LY_BANCO=./dados/teste.db node server/iniciar.js` e abrir `http://localhost:8797`
- Instalar ou atualizar no servidor: `bash deploy/instalar.sh` (usuário `lumorya`, `/opt/lumorya`, `/var/lib/lumorya`, `/etc/lumorya.env`, porta 8797)
- Cópia diária do banco: `lumorya-copia.timer`

Os identificadores internos (`caixa_comum`, `pedreira`, `lumis`...) são os da base e não aparecem para quem joga; trocam junto com cada etapa.
