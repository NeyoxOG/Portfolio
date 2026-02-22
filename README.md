# Collin Portfolio Platform (Cloudflare-first)

Ein modernes Portfolio- und Medien-Management-System mit **Single-Admin-Login**, **Cloudflare Workers API**, **D1**, **R2** und **Next.js App Router**.

## Architektur

- `apps/web`: Next.js Frontend (Admin + Public Portfolio)
- `apps/worker`: Cloudflare Worker API (Auth, Projects, Media, Settings)
- `packages/shared`: gemeinsame Typen/Utilities
- `apps/worker/migrations`: D1 SQL Migrationen + Seed

## Kernfeatures

- Master-Login mit ENV-basierter Initialisierung (`ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`)
- Admin Dashboard (Projekt-Count, Medien-Statistik, letzte Änderungen)
- Projekt-CRUD inkl. Slug, Draft/Published, SEO, Sichtbarkeit, Revision Snapshots, Duplizieren
- Medienbibliothek mit R2-Key-Verwaltung, Referenzprüfung vor Delete
- Customization Settings (Branding, Farben, Fonts, Layout, Inhalte) in D1 persistiert
- Öffentliche Portfolioseiten (Home, Projektübersicht, Projektdetail)
- JSON Export/Import für Projekte + Settings

## Cloudflare Setup

1. **D1 erstellen**
   - `wrangler d1 create collin_portfolio`
   - Database ID in `apps/worker/wrangler.toml` eintragen.
2. **R2 Bucket erstellen**
   - `wrangler r2 bucket create collin-portfolio-media`
3. **Worker Secrets setzen**
   - `wrangler secret put ADMIN_EMAIL`
   - `wrangler secret put ADMIN_PASSWORD_HASH`
   - `wrangler secret put SESSION_SECRET`
4. **Migrationen ausführen**
   - `wrangler d1 migrations apply collin_portfolio --local`
5. **Worker deployen**
   - `cd apps/worker && wrangler deploy`
6. **Frontend deployen (Cloudflare Pages)**
   - Projekt aus `apps/web` verbinden.
   - ENV `NEXT_PUBLIC_API_BASE` auf Worker-URL setzen.

## ENV Variablen

### Worker
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_HASH`
- `SESSION_SECRET`
- optional: `ALLOWED_ORIGIN`

### Web
- `NEXT_PUBLIC_API_BASE`

## Sicherheit

- Session Cookie `HttpOnly`, `Secure`, `SameSite=Strict`
- CSRF Token Header (`x-csrf-token`) für schreibende Requests
- Login Rate-Limit in D1 Tabelle `login_attempts`
- Input Validation über Zod-Schemas
- CORS nur für konfigurierten Origin

## Export / Import

- `GET /api/settings/export` exportiert `projects`, `project_media`, `settings` als JSON.
- `POST /api/settings/import` erwartet JSON-Struktur aus dem Export.

## Beispiel-Daten

Seed enthält:
- 3 Beispielprojekte
- 6 Beispielmedien
- Branding + Layout + Hero Content Einstellungen

## Tests

- `npm test` prüft Kernlogik für `slugify`, Permissions und Validatoren.
