import { describe, expect, it } from 'vitest';
import {
  CATALOG_PRODUCTS,
  PRODUCT_SPECS_MAP,
  productCopyFor
} from '../data/siteData';
import {
  buildProductSearchEntry,
  expandQueryToken,
  scoreProductMatch
} from './productSearch';

describe('productSearch', () => {
  const index = new Map(
    CATALOG_PRODUCTS.map(product => [
      product.id,
      buildProductSearchEntry(
        product,
        PRODUCT_SPECS_MAP[product.id],
        productCopyFor(product.id)
      )
    ])
  );

  const search = (q: string) =>
    CATALOG_PRODUCTS.filter(p => scoreProductMatch(index.get(p.id)!, q) > 0);

  it('handles singular and irregular plural forms like knife <-> knives and dish <-> dishes', () => {
    expect(expandQueryToken('knife')).toContain('knives');
    expect(expandQueryToken('knives')).toContain('knife');
    expect(expandQueryToken('dish')).toContain('dishes');
    expect(expandQueryToken('plate')).toContain('plates');
  });

  it('finds matching knife and plate products across titles, specs, and details', () => {
    const knifeHits = search('knife');
    expect(knifeHits.length).toBeGreaterThanOrEqual(5);
    expect(knifeHits.some(p => p.brands.includes('Godrej Cartini'))).toBe(true);
    expect(knifeHits.some(p => p.brands.includes('FNS'))).toBe(true);

    const plateHits = search('plate');
    expect(plateHits.length).toBeGreaterThanOrEqual(8);
    expect(plateHits.some(p => p.brands.includes('Ariane'))).toBe(true);
    expect(plateHits.some(p => p.brands.includes('Claycraft'))).toBe(true);
    expect(plateHits.some(p => p.brands.includes('Dinewell'))).toBe(true);
  });

  it('ranks primary title matches ahead of deep spec matches', () => {
    const knifeMatches = CATALOG_PRODUCTS
      .map(p => ({ p, score: scoreProductMatch(index.get(p.id)!, 'knife') }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    expect(knifeMatches[0].p.title.toLowerCase()).toContain('knives');
  });
});

