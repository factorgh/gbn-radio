#!/usr/bin/env bash
# Idempotently insert /recordings/ location into the live Nginx site config.
set -euo pipefail

CONF="${1:-}"
if [ -z "$CONF" ]; then
  for candidate in \
    /etc/nginx/sites-available/gbn-radio \
    /etc/nginx/sites-available/gbn \
    /etc/nginx/sites-enabled/gbn-radio \
    /etc/nginx/sites-enabled/gbn \
    /etc/nginx/sites-enabled/default
  do
    if [ -f "$candidate" ]; then
      CONF="$candidate"
      break
    fi
  done
fi

if [ -z "${CONF:-}" ] || [ ! -f "$CONF" ]; then
  echo "No Nginx site config found. Pass path as arg." >&2
  exit 1
fi

if grep -q 'location /recordings/' "$CONF"; then
  echo "Recordings location already present in $CONF"
  exit 0
fi

SNIPPET='
  # Past broadcast archives (ffmpeg recordings)
  location /recordings/ {
    alias /var/www/gbn-radio/storage/recordings/;
    add_header Accept-Ranges bytes;
    add_header Access-Control-Allow-Origin *;
    types { audio/mpeg mp3; }
    default_type audio/mpeg;
    expires 7d;
    try_files $uri =404;
  }
'

# Insert before the main location / block
tmp="$(mktemp)"
awk -v snip="$SNIPPET" '
  /location \/ \{/ && !done {
    print snip
    done=1
  }
  { print }
' "$CONF" > "$tmp"
sudo cp "$tmp" "$CONF"
rm -f "$tmp"

sudo nginx -t
sudo systemctl reload nginx
echo "Patched and reloaded: $CONF"
