#!/bin/bash
# Baut die Seite und lädt sie per rsync hoch. Nur anzeigen, was sich ändern würde: ./deploy.sh --dry-run
set -e

if [ ! -f .env ]; then
  echo "Fehler: .env nicht gefunden. Kopiere .env.example nach .env und fülle die Werte aus."
  exit 1
fi

source .env
: "${SSH_TARGET:?fehlt in .env}" "${SSH_KEY_FILE:?fehlt in .env}"

echo "→ Seite wird gebaut..."
rm -rf public  # keine Reste aus früheren Builds hochladen
hugo --minify

if [ -n "$COMMENT_ADMIN_PASSWORD" ]; then
  COMMENT_ADMIN_PASSWORD="$COMMENT_ADMIN_PASSWORD" scripts/kommentare-config.sh public/kommentare/config.php
else
  echo "⚠ COMMENT_ADMIN_PASSWORD fehlt in .env, die Kommentar-Verwaltung wird deaktiviert"
fi

echo "→ Upload via rsync..."
# Gleiche Optionen wie in .github/workflows/deploy.yml: nur geänderte Dateien, Kommentare bleiben unangetastet
rsync -rzc --delete-delay --delay-updates --itemize-changes "$@" \
  --exclude=/kommentare/daten/ \
  -e "ssh -i $SSH_KEY_FILE -o IdentitiesOnly=yes -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=20" \
  public/ "${SSH_TARGET%/}/"

if [[ " $* " == *" --dry-run "* ]]; then
  echo "✓ Probelauf abgeschlossen, auf dem Server wurde nichts geändert."
else
  echo "✓ Deploy abgeschlossen."
fi
