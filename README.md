# ABSM Holidays

**Travel Beyond Expectations** — Personalised domestic and international holiday planning led by **Sarfaraj Patel (Imran)**.

This repository contains the full-stack customer storefront, SQLite database layer, API server, private owner workspace (`/admin`), tests, Docker configuration, and operational guides for **ABSM Holidays**.

## Contact & Positioning

- **Owner:** Sarfaraj Patel (Imran)
- **Phone & WhatsApp:** `+91 99243 44033` (`https://wa.me/919924344033`)
- **Email:** `absmholidays@gmail.com`
- **Experience:** Inquiry-led itinerary browsing, personal shortlist saving (`localStorage['absm-saved-trips']`), and direct quote submission — with no online prices, automated checkout, or customer accounts.

## Stack

- **Frontend:** React 19, React Router 7, Vite 7, Lucide React, DM Sans & DM Serif Display (`@fontsource-variable/dm-sans`, `@fontsource/dm-serif-display`)
- **Backend:** Node 24+, Express 5, `node:sqlite`, Zod, Helmet, Multer, Sharp, `express-rate-limit`
- **Testing:** Node built-in test runner (`node --test`) + Playwright browser verification

## Prerequisites

- Node.js `>=24.0.0 <27` (`.nvmrc` specifies `24`)
- npm `10+`

## Quick Start (Local Development)

```sh
npm ci
cp .env.example .env    # On Windows PowerShell: Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:3000`.

On first local development startup, if no owner account exists yet, the server generates a fresh random password for username `sarfaraj`, writes it privately to `./data/dev-admin-credentials.txt` (gitignored), and prints its file path in the terminal. You can also set or reset owner credentials explicitly at any time:

```sh
npm run admin:setup
```

## Production Build & Startup

```sh
npm ci
npm run check
npm run build
npm run admin:setup -- --username sarfaraj --password "<strong-password-min-10-chars>"
npm start
```

### Environment Variables

| Variable                 | Default                   | Purpose                                                                           |
| ------------------------ | ------------------------- | --------------------------------------------------------------------------------- |
| `PORT`                   | `3000`                    | HTTP listen port                                                                  |
| `APP_ORIGIN`             | `http://localhost:3000`   | Exact public origin (`https://...` required in production for non-localhost)      |
| `DATA_DIR`               | `./data`                  | Base directory for persistent data                                                |
| `DB_PATH`                | `${DATA_DIR}/absm.sqlite` | Independent writable path for SQLite database                                     |
| `UPLOADS_DIR`            | `${DATA_DIR}/uploads`     | Independent writable path for uploaded WebP images                                |
| `NODE_ENV`               | `development`             | Set `production` in production                                                    |
| `TRUST_PROXY`            | `0`                       | Set `1` behind a single trusted reverse proxy (Azure App Service / Nginx / Caddy) |
| `SQLITE_JOURNAL_MODE`    | `WAL`                     | Use `DELETE` if SQLite sits on network-attached SMB storage                       |
| `ADMIN_INITIAL_USERNAME` | —                         | Optional initial owner username on empty database                                 |
| `ADMIN_INITIAL_PASSWORD` | —                         | Optional initial owner password (`>= 10` chars) on empty database                 |

## Verification Commands

```sh
npm run format:check
npm run check           # TypeScript check + Vite build + API test suite
npm run test:browser    # Playwright end-to-end verification at 1440px, 390px, and 320px
```

## Backups, Recovery & Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for:

- Persistent disk backup & restore (`npm run backup`)
- Docker Compose deployment (`compose.yaml` + `Dockerfile` with separate database & uploads volumes)
- Azure App Service Linux (Node 24 LTS) & VPS reverse-proxy setup
- Owner credential recovery
