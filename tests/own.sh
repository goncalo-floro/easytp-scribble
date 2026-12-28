#!/bin/sh
# A ferramenta testa-se a si própria. Uso: sh tests/own.sh [all]
set -e
out=${OUT:-$(mktemp -d)/site}
node making/site.mjs "$out"
node "${TESTS:-../easytp-tests}/tests.mjs" new tests/own.json "$out" --no-github
cp tests/export.mjs "$out/web-tests/"; mkdir -p "$out/samples"; cp tests/samples/legenda.png "$out/samples/"
node "$out/web-tests/run.mjs" "$@"
node "$out/web-tests/export.mjs" "$out"
