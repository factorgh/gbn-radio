# How to broadcast live on GBN Radio

Icecast is the streaming server. Presenters send audio **to** Icecast. Listeners play the **public** mount URL from the website player.

## 1. Start Icecast

```bash
docker compose up -d icecast
```

Website player URL: `http://localhost:8000/stream`

Change passwords in `streaming/icecast.xml` before production.

## 2. Mixxx (recommended for DJs)

1. Open **Preferences → Live Broadcasting**
2. Enable live broadcasting
3. Use these exact values:

| Field | Value |
|--------|--------|
| Server Type | Icecast 2 |
| Host | `localhost` |
| Port | `8000` |
| **Mount point** | **`/stream`** |
| Login | `source` (if shown) |
| Password | `gbn_source_change_me` |
| Encoding | MP3 |
| Bitrate | 128 kbps |

4. Click **Enable Live Broadcasting**
5. Play a track in Mixxx

### Important

- Mount must be exactly **`/stream`** — not blank, not `/`
- The website only plays `http://localhost:8000/stream`
- Confirm at http://localhost:8000/status-json.xsl — `listenurl` should be `http://localhost:8000/stream`

If Mixxx shows connected but the website says “Unable to play stream”, Mixxx is almost certainly on the wrong mount.

## 3. BUTT

1. Install [BUTT](https://danielnoethen.de/butt/)
2. Settings → Server → Add:
   - Type: Icecast
   - Address: your server hostname
   - Port: `8000`
   - Password: Icecast **source** password
   - Mount: `/stream`
3. Choose MP3 encoder (128 kbps)
4. Click play in BUTT to go live

## 4. OBS Studio

Route programme audio into BUTT/Mixxx for the Icecast feed. OBS itself is usually not the Icecast source.

## 5. Website configuration

In **Admin → Stream**, set only public values:

- Primary stream URL: `http://localhost:8000/stream` (or your public HTTPS stream URL)
- Optional backup URLs
- Icecast `status-json.xsl` URL for listener counts
- Enable/disable the player

Never put source passwords in frontend-facing settings.

## 6. Fallback

Configure backup stream URLs in Admin → Stream. The web player rotates on error and reconnects automatically.

## 7. Archiving a live show

Recording runs on the same VPS as Icecast (ffmpeg → Icecast `/stream`):

1. Ensure Mixxx/BUTT is connected and audio is flowing
2. Open **Admin → Recordings**
3. Click **Start recording** (optional title)
4. When the show ends, click **Stop recording**
5. Ready archives appear on **Past Broadcasts** (`/en/recordings`)

Requires `ffmpeg` on the server and Nginx serving `/recordings/` from `storage/recordings`.
