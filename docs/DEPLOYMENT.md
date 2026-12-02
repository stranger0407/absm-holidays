# Deployment, Backup & Recovery Guide

ABSM Holidays requires a persistent Node 24+ server with writable storage for SQLite (`DB_PATH`) and uploaded images (`UPLOADS_DIR`). Static-only hosting cannot run `/api/*` or `/admin`.

## Separate Storage Paths

You can store the SQLite database and uploaded images on separate writable mounts:

```dotenv
DB_PATH=/var/lib/absm-db/absm.sqlite
UPLOADS_DIR=/var/lib/absm-uploads
```

If omitted, both fall back inside `DATA_DIR` (`absm.sqlite` and `uploads/`).

## Option A: Azure App Service (Linux `NODE|24-lts`)

1. Enable App Service persistent storage: `WEBSITES_ENABLE_APP_SERVICE_STORAGE=true`.
2. Configure App Settings:
   - `NODE_ENV=production`
   - `PORT=3000` (or platform `PORT`)
   - `APP_ORIGIN=https://<your-app>.azurewebsites.net`
   - `DATA_DIR=/home/site/absm-data`
   - `DB_PATH=/home/site/absm-data/absm.sqlite`
   - `UPLOADS_DIR=/home/site/absm-uploads`
   - `TRUST_PROXY=1`
   - `SQLITE_JOURNAL_MODE=DELETE` (recommended on Azure `/home` SMB storage)
   - `ADMIN_INITIAL_USERNAME=sarfaraj`
   - `ADMIN_INITIAL_PASSWORD=<strong-password-10+-chars>`
3. Startup command: `node server/index.js --production`
4. Keep replica count at `1` because SQLite and local uploads live on node-accessible storage.
5. After initial startup, remove `ADMIN_INITIAL_PASSWORD` from app settings if desired and manage password changes inside `/admin` -> **Settings**.

## Option B: Docker Compose

`compose.yaml` binds separate named volumes (`absm-db` at `/app/data` and `absm-uploads` at `/app/uploads`) and listens on `127.0.0.1:3000`:

```sh
cp .env.example .env
# Update APP_ORIGIN=https://your-domain.example and TRUST_PROXY=1 behind Caddy/Nginx
docker compose up -d --build
docker compose exec web npm run admin:setup
```

## Backups & Restore

Create a consistent snapshot (`VACUUM INTO` + `uploads/` copy):

```sh
npm run backup
```

Backups are written to `./backups/absm-backup-<timestamp>/`. Move backups off-host regularly.

To restore on a clean host:

1. Stop the Node process.
2. Copy the backed-up `absm.sqlite` to `DB_PATH` (ensure no stale `-wal` or `-shm` files exist alongside it) and copy `uploads/` to `UPLOADS_DIR`.
3. Start the server (`npm start`).

## Owner Credential Recovery

On the server hosting the database:

```sh
npm run admin:setup -- --username sarfaraj --password "<new-strong-password>"
```

This updates the existing user's scrypt password hash and revokes active sessions.
