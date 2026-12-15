import type { LinenProductDetail, ProductCatalogCard, ProductDetailInfo } from '../data/contentTypes';

const DOMAIN_SYNONYMS: Record<string, string[]> = {
  knife: ['knives'],
  knives: ['knife'],
  plate: ['plates', 'platter', 'platters', 'dinnerware'],
  plates: ['plate', 'platter', 'platters', 'dinnerware'],
  glass: ['glasses', 'glassware', 'stemware', 'tumbler', 'tumblers', 'goblet', 'goblets'],
  glasses: ['glass', 'glassware', 'stemware', 'tumbler', 'tumblers'],
  glassware: ['glass', 'glasses', 'stemware', 'tumbler', 'goblet'],
  cup: ['cups', 'mug', 'mugs'],
  cups: ['cup', 'mug', 'mugs'],
  mug: ['mugs', 'cup', 'cups'],
  mugs: ['mug', 'cup', 'cups'],
  bedsheet: ['bedsheets', 'bedding', 'sheet', 'sheets', 'bed linen'],
  bedsheets: ['bedsheet', 'bedding', 'sheet', 'sheets', 'bed linen'],
  linen: ['linens', 'towel', 'towels', 'sheet', 'sheets', 'bedding'],
  soap: ['shower gel', 'handwash', 'amenities', 'toiletries'],
  cleaner: ['cleaners', 'cleaning', 'detergent', 'sanitizer', 'disinfectant'],
  cleaning: ['cleaner', 'cleaners', 'detergent', 'sanitizer', 'disinfectant', 'housekeeping'],
  kettle: ['kettles', 'tea', 'coffee'],
  bin: ['bins', 'dustbin', 'dustbins', 'waste'],
  dustbin: ['dustbins', 'bin', 'bins', 'waste']
};

export function expandQueryToken(rawToken: string): string[] {
  const token = rawToken.trim().toLowerCase();
  if (!token) return [];

  const variants = new Set<string>([token]);

  // Irregular / standard English singular <-> plural forms
  if (token.endsWith('ves') && token.length > 4) {
    const base = token.slice(0, -3);
    variants.add(`${base}f`);
    variants.add(`${base}fe`);
  } else if (token.endsWith('fe') && token.length > 3) {
    variants.add(`${token.slice(0, -2)}ves`);
  } else if (token.endsWith('f') && token.length > 3) {
    variants.add(`${token.slice(0, -1)}ves`);
  }

  if (token.endsWith('ies') && token.length > 4) {
    variants.add(`${token.slice(0, -3)}y`);
  } else if (token.endsWith('y') && token.length > 3 && !/[aeiou]y$/.test(token)) {
    variants.add(`${token.slice(0, -1)}ies`);
  }

  if (/(?:sh|ch|ss|x|z)es$/.test(token) && token.length > 4) {
    variants.add(token.slice(0, -2));
  } else if (/(?:sh|ch|ss|x|z)$/.test(token) && token.length > 2) {
    variants.add(`${token}es`);
  }

  if (token.endsWith('s') && !token.endsWith('ss') && token.length > 3) {
    variants.add(token.slice(0, -1));
  } else if (!token.endsWith('s') && token.length > 2) {
    variants.add(`${token}s`);
  }

  for (const synonym of DOMAIN_SYNONYMS[token] ?? []) {
    variants.add(synonym);
  }

  return Array.from(variants);
}

export interface SearchableProductIndexEntry {
  primary: string;
  secondary: string;
  deep: string;
}

export function buildProductSearchEntry(
  product: ProductCatalogCard,
  specSheet?: ProductDetailInfo,
  copyDetail?: LinenProductDetail | null
): SearchableProductIndexEntry {
  const primary = [product.title, product.category, ...product.brands]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const secondary = [product.subtitle, product.details, copyDetail?.tagline, specSheet?.tagline]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const deepParts: string[] = [
    ...product.industries,
    ...product.factors,
    ...(specSheet?.highlights.map(h => `${h.label} ${h.value}`) ?? []),
    ...(copyDetail?.writeup ?? []),
    ...(copyDetail?.portfolio ?? []),
    ...(copyDetail?.lineup?.spoons ?? []),
    ...(copyDetail?.lineup?.forks ?? []),
    ...(copyDetail?.lineup?.knives ?? [])
  ];

  const deep = deepParts.filter(Boolean).join(' ').toLowerCase();
  return { primary, secondary, deep };
}

export function scoreProductMatch(
  entry: SearchableProductIndexEntry,
  rawQuery: string
): number {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return 1;

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return 1;

  let score = 0;
  for (const token of tokens) {
    const variants = expandQueryToken(token);
    const hitPrimary = variants.some(v => entry.primary.includes(v));
    const hitSecondary = variants.some(v => entry.secondary.includes(v));
    const hitDeep = variants.some(v => entry.deep.includes(v));

    if (!hitPrimary && !hitSecondary && !hitDeep) {
      return 0;
    }

    if (hitPrimary) score += 10;
    if (hitSecondary) score += 4;
    if (hitDeep) score += 1;
  }

  return score;
}

