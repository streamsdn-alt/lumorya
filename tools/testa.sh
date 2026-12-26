#!/bin/bash
# roda a suíte inteira com 6 arquivos por vez (uns 40 s) e mostra só o resumo e o que falhou. Com nomes, roda só aqueles: bash tools/testa.sh fase3 v112
if [ $# -gt 0 ]; then l=$(for n in "$@"; do ls tests/$n*.test.js; done); else l=$(ls tests/*.test.js); fi
node --test --test-concurrency=8 $l > /tmp/tudo.out 2>&1
grep -aE "^ℹ (tests|pass|fail)" /tmp/tudo.out | tr '\n' ' '; echo; awk '/failing tests:/{f=1} f' /tmp/tudo.out | grep -vE "^\s+at (Test|node|async|Suite|new Promise|process)|generatedMessage|^\s*$|diff: |operator:|code: " | cut -c1-260 | head -90
