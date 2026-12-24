#!/usr/bin/env bash
# Prepara o ambiente do tenis-semanal: fontes locais, Playwright e Pillow.
# Pode rodar quantas vezes quiser: só instala o que falta.
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")" && pwd)"
FONTES="$RAIZ/fonts"
mkdir -p "$FONTES"

precisa=0
for f in fredoka-latin.woff2 fredoka-latin-ext.woff2 nunito-latin.woff2 nunito-latin-ext.woff2 bodoni-latin.woff2; do
  [ -s "$FONTES/$f" ] || precisa=1
done

if [ "$precisa" = 1 ]; then
  TMP="$(mktemp -d)"
  (cd "$TMP" && npm init -y >/dev/null 2>&1 && npm i --silent @fontsource-variable/fredoka @fontsource-variable/nunito @fontsource-variable/bodoni-moda >/dev/null 2>&1)
  N="$TMP/node_modules/@fontsource-variable"
  cp "$N/fredoka/files/fredoka-latin-wght-normal.woff2" "$FONTES/fredoka-latin.woff2"
  cp "$N/fredoka/files/fredoka-latin-ext-wght-normal.woff2" "$FONTES/fredoka-latin-ext.woff2"
  cp "$N/nunito/files/nunito-latin-wght-normal.woff2" "$FONTES/nunito-latin.woff2"
  cp "$N/nunito/files/nunito-latin-ext-wght-normal.woff2" "$FONTES/nunito-latin-ext.woff2"
  cp "$N/bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2" "$FONTES/bodoni-latin.woff2"
  rm -rf "$TMP"
  echo "fontes instaladas em $FONTES"
else
  echo "fontes ok"
fi

python3 -c "import PIL" 2>/dev/null || pip install --quiet --break-system-packages pillow
python3 -c "import playwright" 2>/dev/null || pip install --quiet --break-system-packages playwright
python3 - <<'EOF'
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch()
    print("chromium ok", b.version)
    b.close()
EOF
