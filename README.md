# REMS - Real Estate Management System

A working implementation of the REMS System Design (the delivered System Design PDF,
Tech Stack Guide and Visual Identity/HCI package).

- **Stack:** React (Vite) frontend, Node.js + Express API, MySQL database (per the
  System Design PDF, section 5). For a zero-install local run the app automatically
  uses an embedded SQLite demo database instead - same schema, same code.
- **Use cases:** UC1 Search for Property, UC2 Submit Purchase Request, UC3 Register
  New Property, UC4 Update Property Information, UC5 Review Customer Requests,
  UC6 Approve/Reject Transaction, UC7 Generate Reports (+ proposed inquiries,
  installments and payments - NC-3).
- **Roles:** client, agent, admin - with the role-permission matrix from section 12.

---

## Run it locally (demo, no MySQL needed)

Requires Node.js 22 or newer.

```bash
npm install
npm run build     # builds the React frontend once
npm run seed      # creates the demo database with sample data
npm start         # http://localhost:3001
```

For development with hot reload, run two terminals:

```bash
npm run dev:server   # API on :3001
npm run dev:client   # React on :5173 (proxies /api to :3001)
```

### Demo accounts (local development only)

These accounts exist only in the local SQLite demo database. A production
seed (MySQL) gives every account a unique strong password instead - it is
printed once when `npm run seed` runs, or taken from `REMS_*_PASSWORD`
environment variables. Never use the demo passwords in production.

| Role   | Email              | Password   |
| ------ | ------------------ | ---------- |
| Admin  | `admin@rems.app`   | `Admin@123`  |
| Agent  | `mona@rems.app`    | `Agent@123`  |
| Agent  | `khaled@rems.app`  | `Agent@123`  |
| Client | `ahmed@example.com`| `Client@123` |

Try the full flow: log in as the client and request a property (UC2) -> log in as
the agent and accept it (UC5, creates a transaction - NC-1 Option A) -> log in as
the admin and approve it (UC6, property becomes Sold and an installment plan is
created) -> check Reports (UC7) and Payments.

## Run it on MySQL

1. Create a database, e.g. `CREATE DATABASE rems;`
2. Set the connection string and start:

```bash
export MYSQL_URL="mysql://user:password@localhost:3306/rems"
npm run seed   # creates tables (db/schema.mysql.sql) and loads sample data
npm start
```

The raw DDL is in `db/schema.mysql.sql` (the statements from the System Design PDF,
section 9.7) and `db/schema.sqlite.sql` (demo dialect of the same design).

## Deploy to Vercel

The repo is Vercel-ready (`vercel.json` + `api/index.js` serverless wrapper):

1. Push the project to a GitHub repo (or `vercel` CLI from this folder).
2. In Vercel: New Project -> import the repo. Framework preset: **Other**
   (`vercel.json` drives the build: `npm run build`, output `client/dist`).
3. Add a hosted MySQL database (any provider that gives a `mysql://` URL) and set
   these Environment Variables in the Vercel project:
   - `MYSQL_URL` = your `mysql://...` connection string
   - `JWT_SECRET` = a long random string
4. Deploy, then load the sample data once:
   `MYSQL_URL="mysql://..." npm run seed` from your machine against the hosted DB.

**Uploads note:** photos/videos uploaded at runtime are stored on the server disk
(`server/uploads` locally). On Vercel the filesystem is temporary, so real uploads
there need external storage (e.g. S3/Cloudinary) - flagged as NC-10, same as in
the design doc. Seed photos are static files and work everywhere.

## Project layout

```
api/index.js          Vercel serverless entry (wraps the Express app)
server/
  index.js            local server start
  app.js              Express app: all routes (System Design PDF, section 11)
  db.js               database layer: MySQL (mysql2) or embedded SQLite demo
  seed.js             sample data (section 9.8 style)
db/
  schema.mysql.sql    tables from section 9.7 (+ proposed tables from 9.4)
  schema.sqlite.sql   same design for the local demo
client/               React app (Vite): public site + agent + admin workspaces
vercel.json           Vercel build + rewrites
```

## Needs Confirmation (kept open, same as the design)

- **NC-1** who creates the transaction: implemented as Option A (the system creates
  it when the agent accepts a request).
- **NC-2** `declined` request state exists and is used by the agent UI.
- **NC-3** contracts / installments / payments are implemented (Proposed).
- **NC-5** client self-registration is enabled.
- **NC-9** property type list is configurable in `server/app.js` (`PROPERTY_TYPES`);
  the interview says apartments only.
- **NC-10** upload limits (5 MB photos, 100 MB MP4 videos) and the 10-billion price
  sanity cap are implemented; upload storage on serverless hosts needs external storage.
- **NC-A (identity):** the name "REMS", the logo and the Cairo font are proposals from
  the visual identity package, pending approval.
- Bedrooms / bathrooms / area on cards are proposed display attributes (not in
  section 9.4) and are marked as such in the schema.

## Security notes

- Passwords hashed with bcrypt; sessions are JWT bearer tokens (7-day expiry).
- Role checks enforced on the server for every route (section 12 matrix).
- Uploads are validated by content (magic bytes), not just file extension.
- Set `JWT_SECRET` and use MySQL for any real deployment; the demo secret and the
  SQLite file are for local use only.

---

## Improvements v2 (branch `improvements-v2`)

- Frontend rewritten with a shared design system (`client/src/styles/tokens.css`: Cairo, navy #101F35, gold #C49A45, background #F5F6F9, text #17263A), full RTL/LTR, mobile drawers, stacked tables on small screens, lazy-loaded routes, shared UI kit, API service layer, loading/empty/error states, toasts and confirm dialogs.
- Customer: filters + sorting, favorites, gallery, agent contact, request status, profile and password change.
- Agent: dashboard with stats/charts, multi-image property form (cover image), delete/edit, request filters.
- Admin: dashboard charts, transaction decisions with notes, user management (enable/disable, role), activity log, reports, payments.
- API additions: `/auth/me` (PATCH), `/auth/password`, `/favorites`, `/agent/stats`, `/admin/stats`, `/users`, `/audit-logs`, property delete and cover image. Security: headers, per-instance login throttle, active-user/role re-check on every request.
- Database: one additive table, `favorites` (`CREATE TABLE IF NOT EXISTS`, SQLite and MySQL/TiDB). It is created automatically on first start; no manual migration, and older code ignores it, so rollback is safe.
- Tests: `npm test` runs an API end-to-end script against a local server (`SQLITE_FILE=/tmp/x.sqlite node server/seed.js && node server/index.js`).
- Notes: uploads on Vercel go to `/tmp` (not persistent); set a strong `JWT_SECRET` in production. No credentials are stored in the repo.
