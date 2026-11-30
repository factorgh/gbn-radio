# GBN Radio — Grace Broadcasting Network

Modern online radio streaming platform for **GBN Radio** (*The Voice That Connects the World.*).

Stack: **Next.js + TypeScript + MongoDB + Cloudflare R2 + Icecast**.

## Features

- Public website with persistent live player (MP3/AAC HTTP streams)
- Installable PWA (manifest + service worker; live audio is never cached)
- Past Broadcasts — admin start/stop archives via ffmpeg on the VPS
- Programmes, schedules (Africa/Accra), presenters, news
- Listener engagement (song requests, dedications, messages, suggestions) with admin moderation
- Admin dashboard with RBAC (Super Admin, Admin, Editor, Presenter, Content Manager)
- Stream configuration via admin (public URLs only — never source passwords in the browser)
- i18n: English, French, Spanish, Portuguese, Arabic, Swahili
- Docker Compose: app, MongoDB, Icecast, Nginx

## Quick start (local)

```bash
cp .env.example .env.local
npm install
# Optional: start MongoDB + Icecast
docker compose up -d mongo icecast
npm run seed
npm run dev
```

Mongo is published on **host port `27018`** (avoids clashing with other local Mongo instances on `27017`). App containers still talk to `mongo:27017` on the Docker network.


Open:

- Site: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

Default seed admin (change immediately):

- Email: `admin@gbnradio.com`
- Password: `ChangeMeNow!123`

The public site shows empty states when MongoDB is offline or content has not been published yet. Admin writes and seeding require MongoDB.

## Logo samples

Five brand logo options are in `public/branding/logos/`:

1. `gbn-logo-01-headphones.jpg` — **current default**
2. `gbn-logo-02-wordmark.jpg`
3. `gbn-logo-03-globe-seal.jpg`
4. `gbn-logo-04-monogram.jpg`
5. `gbn-logo-05-tower-seal.jpg`

Pick one and set `logoUrl` in Admin → Stream, or update Station Settings after seeding.

## Streaming (Icecast)

Audio is served by Icecast, not the Next.js API.

1. Start Icecast: `docker compose up -d icecast`
2. Public listener URL: `http://localhost:8000/stream`
3. Source password is in `streaming/icecast.xml` (`gbn_source_change_me`) — **never expose to the frontend**

### Broadcast from a computer

Use **BUTT**, **Mixxx**, or **OBS** (with an Icecast/SHOUTcast output):

| Setting | Value |
|--------|--------|
| Server | `localhost` (or your VPS host) |
| Port | `8000` |
| Mount | `/stream` |
| Password | Icecast source password |
| Format | MP3 128kbps (or AAC if configured) |

Documented also in [docs/BROADCASTING.md](docs/BROADCASTING.md).

## Production deploy

```bash
export AUTH_SECRET="$(openssl rand -base64 32)"
docker compose up -d --build
docker compose exec app node scripts/seed.mjs   # if image includes scripts
```

Put TLS in front of Nginx (Let’s Encrypt / Cloudflare). Point `NEXT_PUBLIC_STREAM_URL` at your public stream endpoint (or CDN in front of Icecast).

### R2 uploads

Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`. Without R2, admin uploads fall back to `public/uploads/` in development.

## Architecture

```text
Browser UI ──► Next.js (content, auth, admin APIs)
                 ├── MongoDB
                 └── R2 (images)

Browser audio ──► Icecast / CDN  (/stream)
Presenter ──► BUTT/Mixxx/OBS ──► Icecast source mount
```

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm run seed` | Seed super admin + station settings |
| `npm run cleanup:demo` | Remove known demo docs from Mongo |
| `docker compose up` | Full stack |

## Recordings (production)

On the DigitalOcean droplet, `ffmpeg` captures the local Icecast mount while a Mixxx/source is online:

1. Install once: `sudo apt-get install -y ffmpeg`
2. Ensure `storage/recordings` exists (created by `deploy/deploy.sh`)
3. Nginx serves `/recordings/*` from that folder (see `deploy/nginx.gbn.conf`)
4. Admin → Recordings → Start / Stop
5. Public archive: `/en/recordings`

Recording only captures audio while a live source is connected.

## Security notes

- JWT sessions via Auth.js
- Role-based permissions on admin APIs
- Rate-limited public engagement endpoint
- Icecast source credentials stay server-side only
- Validate and size-limit uploads
