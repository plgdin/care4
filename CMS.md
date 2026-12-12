# Care4 CMS

A small admin CMS for the Care4 Associates catalogue. The public site is still
fully static; the CMS saves drafts in Supabase and triggers a static rebuild
when published.

- **Admin UI:** `/admin` (separate Vite entry, no public links)
- **API:** `/api/*` Vercel serverless functions (also served locally by `vite dev`)
- **Auth:** Supabase Auth (`app_metadata.role = "admin"` or `ADMIN_EMAIL`)
- **Draft/published content:** Supabase Postgres (`cms_documents`, `cms_backups`)
- **Uploaded images & PDF catalogues:** Supabase Storage public bucket (`care4-media`)
- **Fallback content:** `data/content.seed.json` (committed)

## How publishing works

1. Every edit is autosaved to `cms_documents` (`key = 'draft'`) after about a second.
2. The public site keeps serving the last build.
3. **Publish changes** copies the draft to `key = 'published'`, writes a backup
   row in `cms_backups`, and calls `VERCEL_DEPLOY_HOOK_URL`.
4. The triggered Vercel build runs `scripts/prepare-content.mjs`, reads the
   published snapshot from Supabase, and prerenders the site with it.
5. The new deployment goes live (typically 1–2 minutes).

If the deploy hook is missing or fails, the content is still published; the next
manual redeploy will pick it up.

## Supabase + Vercel setup (one time)

1. **Run the database schema** in your Supabase dashboard (**SQL Editor**):
   paste and run [`supabase/schema.sql`](supabase/schema.sql). This creates
   `cms_documents` and `cms_backups` (with RLS enabled) and the public
   `care4-media` storage bucket.
2. **Create an admin user** in Supabase (**Authentication → Users** or via the
   Admin API with `app_metadata: { "role": "admin" }`).
3. **Add environment variables** in Vercel (Production and Preview) and `.env.local`:
   - `SUPABASE_URL` — your Supabase project URL (`https://<ref>.supabase.co`)
   - `SUPABASE_ANON_KEY` — Supabase publishable / anon key
   - `SUPABASE_SERVICE_ROLE_KEY` — Supabase secret / service-role key (server-only)
   - `SUPABASE_MEDIA_BUCKET` — optional, defaults to `care4-media`
   - `VERCEL_DEPLOY_HOOK_URL` — from *Project → Settings → Git → Deploy Hooks*
     (branch `main`).
4. **Deploy**, then open `https://your-domain/admin` and sign in.

## Local development

```bash
npm install
npm run dev        # http://localhost:3000 and http://localhost:3000/admin
```

`vite.config.ts` loads `.env.local` and routes `/api/*` to the handlers in
`api/`, so both the public site and `/admin` work directly with `npm run dev`.
Without Supabase credentials, the public build silently uses
`data/content.seed.json`, so `npm run build` always works.

## Editing

- **Products** — title, subtitle, summary, category, brand, industries/factors,
  product catalogue PDF, primary image, gallery, specification rows and the
  long-form story. Products can be hidden without deleting them.
- **Categories & brands** — reorder categories, edit copy/images, manage brand
  rows, logos and brand catalogue PDFs. Renaming a category's *catalogue label*
  updates every linked product.
- **Media library** — upload JPG/PNG/WebP/AVIF/HEIC up to 4 MB, or upload PDF
  product catalogues up to 50 MB from the product/brand editors. Files are
  served from the public `care4-media` Supabase Storage bucket. The library also
  browses bundled `/public/images` and `/public/brochures` assets.
- **Settings** — Supabase health, JSON snapshot download, password change, and
  “discard draft” (reverts the editor to the last published content).

Catalogue rules enforced by the API before every save/publish:

- One brand per listing, except `Linen`, `Guest Amenities` and
  `Kitchen Equipments` (brand-free).
- Removed brands (`Inscape`, `Pinnacle`) are rejected.
- Unique product IDs, category IDs and category labels.
- Only one brand per product outside the brand-free categories.

## Backups

Each publish writes a row to `cms_backups` and keeps the 20 newest snapshots.
**Settings → Download JSON** also gives you a local copy of the current draft.

## Security notes

- Supabase Auth verifies passwords; the server stores access/refresh tokens in
  `HttpOnly`, `SameSite=Lax` cookies and checks `app_metadata.role === 'admin'`
  (or `ADMIN_EMAIL` if configured).
- State-changing requests require same-origin plus a valid admin session.
- `cms_documents` and `cms_backups` have Row Level Security enabled with no
  public policies; only the server-side `SUPABASE_SERVICE_ROLE_KEY` can access
  them.
- Admin and API routes send `X-Robots-Tag: noindex` and `no-store`; `robots.txt`
  disallows `/admin` and `/api/`.
- Uploads reject SVG and enforce size limits (4 MB for images, 50 MB for PDFs).
