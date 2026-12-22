#!/bin/sh
# Corre todas las pruebas automáticas (necesita Node y Playwright con Chromium).
cd "$(dirname "$0")" || exit 1
mal=0
for t in cotas_asociativas tamano_cotas cotas_en_ventanas bloques datos_bloques dibujos_antiguos; do echo "=== $t"; node "$t.mjs" || mal=1; done
[ $mal = 0 ] && echo "TODAS LAS PRUEBAS OK" || echo "HAY PRUEBAS QUE FALLAN"
exit $mal
