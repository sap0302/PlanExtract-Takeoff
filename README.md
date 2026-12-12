# PlanExtract Pro

Quantity takeoff for water utility construction plans.

Estimators at pipeline and site-utility contractors spend hours reading civil
plan sets (water, storm drain, sanitary sewer) and measuring pipe, fittings,
valves, structures and concrete by hand in tools like PlanSwift. PlanExtract
Pro is a web app for that work: upload a plan PDF, set the scale, measure on
the sheets, and build the takeoff table from those measurements.

Earlier versions also had an AI extraction pipeline. It was removed from this
repository (commit "Remove AI extraction; keep the manual takeoff workflow");
everything below is measured by hand.

## What it does

- **Plan sets** — upload a PDF (up to 150 MB). Each page becomes a sheet with a
  rendered preview and an on-demand TIFF export, the way PlanSwift digitizes
  sheets.
- **Scale** — calibrate per page or for all pages from a known distance (feet,
  inches and fractions), with an optional green reference line.
- **Measure** — linear, area and count tools on a pdf.js canvas: zoom, pan,
  crosshair guides, right-click or double-click to finish, Backspace to undo a
  point. Runs that share a name are grouped with live totals, and can be dragged
  to other pages to keep measuring the same item.
- **Takeoff table** — items in three measurement types: linear (FT), count (EA)
  and area (SQ FT), tagged by system (water, storm drain, wastewater, other).
  Rows can be added and edited inline; a row with quantity 0 is flagged as
  "needs measurement" and opens the measure tool focused on it.
- **Review** — a completeness audit (connectivity rules such as "valves imply
  pipe"), a diff against a PlanSwift CSV export, and a finalize step.
- **Export** — CSV and PDF quantity reports.
- **Accounts** — access requests approved by an administrator, email
  verification with single-use tokens, password change.
- **Admin app** — a separate small Next.js app for approving access requests,
  managing users and resetting passwords. It has no database access and talks
  to the main app over a token-protected internal API.

## Built with

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Database | SQLite via Prisma 6 |
| Auth | NextAuth 5 (JWT, credentials), email verification |
| UI | Tailwind 4, shadcn/ui, Radix, TanStack Table |
| Canvas | react-konva for measurements, pdf.js for rendering |
| PDF | pdf-lib, pdfjs-dist with @napi-rs/canvas and sharp on the server, jsPDF for reports |
| Email | Nodemailer over SMTP |

Repository layout:

```
src/app/        routes only; pages stay thin
src/features/   domain modules (measure, extraction, inventory, auth, export)
src/components/ shared UI (shadcn primitives, dashboard chrome)
src/lib/        auth, prisma, pdf and measurement utilities, exports, email
admin/          the admin app (own package.json and build)
prisma/         schema and backfill scripts
scripts/        dev and maintenance scripts
```

In the code a takeoff is still called an `Extraction` (model, routes and
folder names).

## Running locally

Requirements: Node 20 or newer, npm. Apart from optional SMTP, nothing calls an
outside service at runtime. Installing needs the npm registry, and `prisma generate` /
`prisma db push` download Prisma's engine binaries on first use.

```bash
npm ci
cp .env.example .env          # then fill in the secrets below
npx prisma generate
npx prisma db push
npm run dev                   # http://localhost:3000
```

`.env` needs at minimum:

```
DATABASE_URL="file:./prisma/dev.db"
NEXTAUTH_SECRET=       # node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
ADMIN_SERVICE_TOKEN=   # node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"; must match the admin app
```

SMTP settings are optional; without them, verification emails are skipped and
the admin UI says so.

First account: `./install.sh` (or `install.bat`) creates `.env`, installs,
builds and asks for an admin account. Otherwise request access at `/register`
and approve it in the admin app:

```bash
cd admin
npm ci
cp .env.example .env          # ADMIN_EMAIL, ADMIN_PASSWORD_HASH, matching ADMIN_SERVICE_TOKEN
npm run dev                   # http://localhost:3100
```

Generate the admin password hash with `node scripts/hash-password.mjs "your-password"`.

Other scripts: `npm run build`, `npm start`, `npm run typecheck`, `npm run lint`.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for planned work.

## License

MIT — see [LICENSE](LICENSE). Written and owned by Serdar Piriyev.
