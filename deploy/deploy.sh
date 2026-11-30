#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/gbn-radio}"
BRANCH="${BRANCH:-main}"
APP_USER="${APP_USER:-$(whoami)}"

cd "$APP_DIR"

echo "==> Preserving production Icecast config"
mkdir -p /etc/gbn
if [ -f streaming/icecast.xml ] && [ ! -f /etc/gbn/icecast.xml ]; then
  cp streaming/icecast.xml /etc/gbn/icecast.xml
fi

echo "==> Fetching $BRANCH"
git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"

echo "==> Restoring production Icecast config"
if [ -f /etc/gbn/icecast.xml ]; then
  cp /etc/gbn/icecast.xml streaming/icecast.xml
fi

# Keep production env files (never committed)
if [ ! -f .env.production ]; then
  echo "ERROR: missing $APP_DIR/.env.production" >&2
  exit 1
fi
ln -sfn .env.production .env
cp -f .env.production .env.local

echo "==> Ensuring recordings storage"
mkdir -p "$APP_DIR/storage/recordings"
chown -R "$APP_USER:$APP_USER" "$APP_DIR/storage" 2>/dev/null || true
chmod 755 "$APP_DIR/storage" "$APP_DIR/storage/recordings"

# Default RECORDINGS_DIR if not set in env
if ! grep -q '^RECORDINGS_DIR=' .env.production 2>/dev/null; then
  echo "RECORDINGS_DIR=$APP_DIR/storage/recordings" >> .env.production
  ln -sfn .env.production .env
  cp -f .env.production .env.local
fi

echo "==> Ensuring ffmpeg is available"
if ! command -v ffmpeg >/dev/null 2>&1; then
  if command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update -qq
    sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ffmpeg
  else
    echo "WARNING: ffmpeg not found — live recording will not work" >&2
  fi
fi

echo "==> Ensuring Nginx /recordings/ location"
if [ -x "$APP_DIR/deploy/patch-nginx-recordings.sh" ]; then
  bash "$APP_DIR/deploy/patch-nginx-recordings.sh" || echo "WARNING: nginx recordings patch skipped" >&2
fi

echo "==> Installing dependencies"
npm ci

echo "==> Building Next.js"
NODE_OPTIONS="--max-old-space-size=768" npm run build

echo "==> Restarting app"
pm2 restart gbn-radio --update-env || pm2 start npm --name gbn-radio -- start
pm2 save

echo "==> Ensuring Icecast is up"
if [ -f docker-compose.prod.yml ]; then
  # Prefer host-mounted production icecast.xml
  if [ -f /etc/gbn/icecast.xml ]; then
    export ICECAST_CONFIG_HOST_PATH=/etc/gbn/icecast.xml
  fi
  docker compose -f docker-compose.prod.yml up -d
fi

echo "==> Deploy complete"
pm2 status
curl -s -o /dev/null -w "health:%{http_code}\n" http://127.0.0.1:3000/en || true
