/**
 * Generates src/data/content.generated.json before dev/build/test.
 *
 * By default it reads the published CMS snapshot from Supabase (`cms_documents`).
 * When credentials are unavailable (or --offline is passed) it falls back to
 * the committed seed content so the site always builds.
 *
 * Usage:
 *   node scripts/prepare-content.mjs            # published snapshot
 *   node scripts/prepare-content.mjs --draft    # current draft (preview)
 *   node scripts/prepare-content.mjs --offline  # committed seed only
 */
import { writeFileSync, copyFileSync, existsSync } from 'node:fs';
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

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    useSeed('Supabase credentials are not set');
    return;
  }

  try {
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const docKey = useDraft ? 'draft' : 'published';
    const { data, error } = await supabase
      .from('cms_documents')
      .select('data')
      .eq('key', docKey)
      .maybeSingle();

    if (error) {
      useSeed(`Could not query cms_documents (${error.message})`);
      return;
    }

    if (!data?.data) {
      useSeed(`No ${docKey} snapshot found in Supabase`);
      return;
    }

    const content = data.data?.content ?? data.data;
    if (!isValid(content)) {
      useSeed('CMS content is malformed');
      return;
    }

    writeFileSync(outPath, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
    console.log(
      `[content] Loaded ${docKey} snapshot — ${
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
