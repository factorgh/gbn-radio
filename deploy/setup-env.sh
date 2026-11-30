#!/usr/bin/env bash
set -euo pipefail
APP_DIR="${APP_DIR:-/var/www/gbn-radio}"
AUTH_SECRET="$(openssl rand -base64 48)"
DOMAIN="${DOMAIN:-gracebroadcastingnetwork.com}"
MONGODB_URI="${MONGODB_URI:?MONGODB_URI required}"

cat > "$APP_DIR/.env.production" <<EOF
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://${DOMAIN}
NEXT_PUBLIC_STATION_NAME=GBN Radio
NEXT_PUBLIC_DEFAULT_LOCALE=en
MONGODB_URI=${MONGODB_URI}
AUTH_SECRET=${AUTH_SECRET}
AUTH_URL=https://${DOMAIN}
NEXT_PUBLIC_STREAM_URL=https://${DOMAIN}/stream
NEXT_PUBLIC_STREAM_BACKUP_URL=
STREAM_STATUS_URL=http://127.0.0.1:8000/status-json.xsl
SEED_ADMIN_EMAIL=admin@${DOMAIN}
SEED_ADMIN_PASSWORD=${SEED_ADMIN_PASSWORD:-ChangeMeNow!123}
SEED_ADMIN_NAME=GBN Super Admin
STATION_EMAIL=hello@${DOMAIN}
STATION_TIMEZONE=Africa/Accra
STATION_ADDRESS=Accra, Ghana
EOF

chmod 600 "$APP_DIR/.env.production"
echo "Wrote $APP_DIR/.env.production"
