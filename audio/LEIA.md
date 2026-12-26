# audio/

Os sons gravados do Box World. O servidor entrega esta pasta em `/audio/...` e o jogo busca cada arquivo só quando faz falta.

| Pasta | O que vai nela | Nome do arquivo |
|---|---|---|
| `musicas/` | as 11 faixas | `vila`, `campo`, `bosque`, `lago`, `pedreira`, `vulcao`, `pico`, `ruinas`, `selvagem`, `desafiador`, `boss` |
| `gritos/` | um grito por linha de monstrinho | a chave da linha: `lumis`, `cascal`, `cristil`... |
| `golpes/` | um golpe por elemento | `fogo`, `agua`, `terra`, `ar` |
| `vinhetas/` | vinhetas de 3 a 5 segundos | `vitoria`, `captura`, `evolucao`, `nivel`, `derrota` |
| `efeitos/` | passos, porta, baú, rugido, motor | `passo_grama`, `passo_pedra`, `passo_neve`, `passo_madeira`, `porta`, `bau`, `cura`, `rugido`, `motor` |
| `ambiente/` | o som de fundo de cada região | o id da região: `campo`, `bosque`... |
| `entrada/` | arquivos brutos, antes de preparar | qualquer nome (não vai para o repositório nem é entregue) |

Só saem arquivos `.mp3`, `.ogg` ou `.wav` com nome em minúsculas, sem espaço, dessas pastas.
Som que não está aqui é feito na hora pelo jogo (efeitos) ou fica em silêncio (música e fundo).

Para preparar um arquivo: `node tools/audio.mjs "audio/entrada/<arquivo>" <pasta>/<nome>`. De onde veio cada som: `docs/CREDITOS.md`.
