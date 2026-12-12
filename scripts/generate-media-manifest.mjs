/**
 * Builds public/images/manifest.json so the admin media library can browse the
 * images and brochures that ship with the static site.
 *
 * Run automatically before dev/build via package.json.
 */
import { readdir, writeFile, stat } from 'node:fs/promises';
import { join, relative, resolve, extname } from 'node:path';

const ROOT = process.cwd();
const IMAGES_DIR = resolve(ROOT, 'public/images');
const BROCHURES_DIR = resolve(ROOT, 'public/brochures');
const OUT = resolve(IMAGES_DIR, 'manifest.json');
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg']);
const PDF_EXTENSIONS = new Set(['.pdf']);

async function walk(dir, extensions) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === 'manifest.json') continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full, extensions)));
    } else if (extensions.has(extname(entry.name).toLowerCase())) {
      files.push(relative(ROOT, full).split('\\').join('/'));
    }
  }
  return files;
}

async function main() {
  await stat(IMAGES_DIR).catch(() => {
    throw new Error('public/images does not exist');
  });

  const images = (await walk(IMAGES_DIR, IMAGE_EXTENSIONS))
    .map(path => `/${path.replace(/^public\//, '')}`)
    .sort((a, b) => a.localeCompare(b));

  let brochures = [];
  try {
    await stat(BROCHURES_DIR);
    brochures = (await walk(BROCHURES_DIR, PDF_EXTENSIONS))
      .map(path => `/${path.replace(/^public\//, '')}`)
      .sort((a, b) => a.localeCompare(b));
  } catch {
    // Optional directory.
  }

  await writeFile(
    OUT,
    `${JSON.stringify({ generatedAt: new Date().toISOString(), images, brochures }, null, 2)}\n`,
    'utf8'
  );
  console.log(`[media] Wrote manifest with ${images.length} site images and ${brochures.length} brochures`);
}

main().catch(error => {
  console.error('[media] Failed to build image manifest', error);
  process.exit(1);
});
