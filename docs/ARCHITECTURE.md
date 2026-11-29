# Architecture

## Services

| Service | Responsibility |
|---------|----------------|
| Next.js app | Public site, admin UI, REST APIs, auth |
| MongoDB | Users, programmes, presenters, articles, requests, analytics |
| Cloudflare R2 | Images and file assets |
| Icecast | Live audio distribution |
| Nginx | Reverse proxy / TLS edge |

## Data model (MongoDB)

- `users` — staff accounts + roles
- `stationsettings` — brand + public stream config
- `presenters` — DJ/host profiles
- `programmes` — shows + recurring schedule slots
- `articles` / `categories` — CMS
- `listenerrequests` — song requests, dedications, messages, suggestions
- `polls` — listener polls
- `listenersessions` — app play session markers
- `nowplayings` — current track + recent history
- `auditlogs` — admin actions

## Auth & roles

Auth.js (NextAuth v5) credentials provider with JWT sessions.

Permissions are checked server-side via `roleHasPermission()`:

- Super Admin: all
- Admin: station, stream, content, users, moderation
- Editor: articles, requests, polls
- Content Manager: programmes, presenters, articles
- Presenter: read programmes/requests

## Scaling notes

- Concurrent listeners hit Icecast/CDN, not MongoDB
- App instances stay stateless behind Nginx
- Use Icecast status JSON for concurrent listener counts when available
