# Care4 CMS

A small, single-admin CMS for the Care4 Associates catalogue. The public site is
still fully static; the CMS only changes the JSON that the static build reads.

- **Admin UI:** `/admin` (separate Vite entry, no public links)
- **API:** `/api/*` Vercel serverless functions
- **Draft/published content:** private Vercel Blob store (`cms/…`)
- **Uploaded images:** public Vercel Blob store (`media/…`)
- **Fallback content:** `data/content.seed.json` (committed)

## How publishing works

1. Every edit is autosaved to `cms/draft.json` after about a second.
2. The public site keeps serving the last build.
3. **Publish changes** copies the draft to `cms/published.json`, writes a backup,
   and calls `VERCEL_DEPLOY_HOOK_URL`.
4. The triggered Vercel build runs `scripts/prepare-content.mjs`, downloads the
   published snapshot from Blob, and prerenders the site with it.
5. The new deployment goes live (typically 1–2 minutes).

If the deploy hook is missing or fails, the content is still published; the next
manual redeploy will pick it up.

## Vercel setup (one time)

1. **Create two Blob stores** in the Vercel project:
   - `care4-cms` — **private** access
   - `care4-media` — **public** access
2. **Connect both stores** to the project. Vercel adds `BLOB_STORE_ID` for a
   single store and always exposes `VERCEL_OIDC_TOKEN`; because this app uses two
   stores, add the store IDs yourself (Project → Settings → Environment
   Variables). The ID is shown on each store's page:
   - Private CMS store: `CMS_BLOB_STORE_ID`
   - Public media store: `MEDIA_BLOB_STORE_ID`

   Optionally add read-write tokens with the dashboard's **custom environment
   variable prefix** (`CMS` / `MEDIA` → `CMS_BLOB_READ_WRITE_TOKEN`,
   `MEDIA_BLOB_READ_WRITE_TOKEN`). When a token is present the store ID is
   derived from it, so the matching `*_BLOB_STORE_ID` value becomes optional.
   OIDC is preferred on Vercel; read-write tokens are mainly useful for local
   `vercel dev` or CI.
3. **Add environment variables** (Production and Preview):
   - `ADMIN_PASSWORD` — first-run admin password. Sign in once to store a hash;
     afterwards change it from **Settings**.
   - `SESSION_SECRET` — 32+ random characters. Signs the admin cookie.
   - `VERCEL_DEPLOY_HOOK_URL` — from *Project → Settings → Git → Deploy Hooks*
     (branch `main`).
4. **Deploy**, then open `https://your-domain/admin`.
5. Sign in with `ADMIN_PASSWORD`, then change the password in **Settings**.

### Resetting a forgotten password

1. Set a new `ADMIN_PASSWORD` in Vercel.
2. Delete `cms/auth.json` from the private `care4-cms` Blob store (Vercel
   dashboard → Storage → store → browse).
3. Redeploy or open `/admin` again. The first sign-in re-creates the hash.

## Local development

The public site works with plain Vite:

```bash
npm install
npm run dev        # http://localhost:3000
```

The admin needs the API, which plain Vite does not run. Use Vercel:

```bash
npm i -g vercel
vercel link
vercel env pull .env.local
vercel dev         # http://localhost:3000/admin
```

`vercel dev` needs the Blob stores and `SESSION_SECRET` in `.env.local`. See
`.env.example` for the full list.

Without Blob credentials the public build silently uses
`data/content.seed.json`, so `npm run build` always works.

## Editing

- **Products** — title, subtitle, summary, category, brand, industries/factors,
  primary image, gallery, specification rows and the long-form story. Products
  can be hidden without deleting them.
- **Categories & brands** — reorder categories, edit copy/images, manage brand
  rows and logos. Renaming a category's *catalogue label* updates every linked
  product.
- **Media library** — upload JPG/PNG/WebP/AVIF/HEIC up to 4 MB. Uploads are
  converted to WebP when Vercel's image optimizer (OIDC) is available; otherwise
  the original is stored unchanged. Files are served from the public Blob store.
  The library also browses bundled `/public/images` assets.
- **Inquiries** — quote and contact submissions with status controls, search,
  CSV export and email reply links.
- **Settings** — storage/publish health, JSON snapshot download, password change,
  and “discard draft” (reverts the editor to the last published content).

Catalogue rules enforced by the API before every save/publish:

- One brand per listing, except `Linen`, `Guest Amenities` and
  `Kitchen Equipments` (brand-free).
- Removed brands (`Inscape`, `Pinnacle`) are rejected.
- Unique product IDs, category IDs and category labels.
- Only one brand per product outside the brand-free categories.

## Backups

Each publish writes `cms/backups/<timestamp>.json` in the private store and keeps
the 20 newest snapshots. **Settings → Download JSON** also gives you a local copy
of the current draft. To roll back, restore a backup to `cms/draft.json` using the
Vercel Blob dashboard (wrap the saved content as
`{ "content": …, "updatedAt": "<ISO timestamp>" }`), then publish.

## Security notes

- scrypt password hashing, HttpOnly/SameSite=Lax signed session cookie (24 hours).
- Five failed logins trigger a 15-minute lockout, stored in Blob.
- State-changing requests require same-origin, plus the cookie.
- Public inquiries are throttled, honeypotted and length-limited.
- Admin and API routes send `X-Robots-Tag: noindex` and `no-store`; `robots.txt`
  disallows `/admin` and `/api/`.
- Uploads reject SVG and files over 4 MB.
- The store read/write tokens stay server-side; nothing sensitive is shipped to
  the browser.

## Not in v1

- Editing homepage/About/Legal copy
- Multiple admin users or roles
- Email notifications for inquiries
- Scheduling or multi-language content
