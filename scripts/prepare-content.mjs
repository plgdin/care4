/**
 * Generates src/data/content.generated.json before dev/build/test.
 *
 * By default it reads the published CMS snapshot from the private Vercel Blob
 * store. When credentials are unavailable (or --offline is passed) it falls
 * back to the committed seed content so the site always builds.
 *
 * Usage:
 *   node scripts/prepare-content.mjs            # published snapshot
 *   node scripts/prepare-content.mjs --draft    # current draft (preview)
 *   node scripts/prepare-content.mjs --offline  # committed seed only
 */
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local', quiet: true });
dotenv.config({ quiet: true });

const args = new Set(process.argv.slice(2));
const offline = args.has('--offline');
const useDraft = args.has('--draft');

const root = process.cwd();
const seedPath = resolve(root, 'data/content.seed.json');
const outPath = resolve(root, 'src/data/content.generated.json');

function useSeed(reason) {
  if (reason) console.log(`[content] ${reason} — using committed seed`);
  copyFileSync(seedPath, outPath);
}

function isValid(content) {
  return (
    content &&
    typeof content === 'object' &&
    Array.isArray(content.products) &&
    Array.isArray(content.categories) &&
    Array.isArray(content.brandRows)
  );
}

async function main() {
  if (offline) {
    useSeed('Offline mode');
    return;
  }

  const storeId = process.env.CMS_BLOB_STORE_ID;
  if (!storeId) {
    useSeed('CMS_BLOB_STORE_ID is not set');
    return;
  }

  try {
    const { get } = await import('@vercel/blob');
    const pathname = useDraft ? 'cms/draft.json' : 'cms/published.json';
    const token = process.env.CMS_BLOB_READ_WRITE_TOKEN;
    const result = await get(pathname, {
      access: 'private',
      storeId,
      useCache: false,
      ...(token ? { token } : {})
    });

    if (!result || result.statusCode !== 200 || !result.stream) {
      useSeed(`No ${useDraft ? 'draft' : 'published'} content blob found`);
      return;
    }

    const raw = await new Response(result.stream).text();
    const parsed = JSON.parse(raw);
    const content = parsed?.content ?? parsed;

    if (!isValid(content)) {
      useSeed('CMS content is malformed');
      return;
    }

    writeFileSync(outPath, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
    console.log(
      `[content] Loaded ${useDraft ? 'draft' : 'published'} snapshot — ${
        content.products.length
      } products (updated ${content.updatedAt ?? 'unknown'})`
    );
  } catch (error) {
    console.warn(`[content] Could not read CMS content: ${error?.message ?? error}`);
    if (!existsSync(seedPath)) throw error;
    useSeed('Falling back to seed');
  }
}

main().catch(error => {
  console.error('[content] Fatal error', error);
  process.exit(1);
});
