#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/gbn-radio}"
BRANCH="${BRANCH:-main}"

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
