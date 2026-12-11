import { describe, expect, it } from 'vitest';
import type { ContentData } from '../../src/data/contentTypes';
import { normalizeContent, seedSnapshot, validateContent } from './content';

const base = () => structuredClone(seedSnapshot()) as ContentData;

describe('CMS content validation', () => {
  it('accepts the committed seed catalogue', () => {
    const result = validateContent(base());
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it('rejects two brands on a branded listing', () => {
    const content = base();
    const product = content.products.find(item => item.category === 'Crockery')!;
    product.brands = ['Ocean', 'Borosil'];

    const result = validateContent(content);
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('must carry exactly one brand');
  });

  it('rejects brands on brand-free categories', () => {
    const content = base();
    const product = content.products.find(item => item.category === 'Linen')!;
    product.brands = ['Ocean'];

    const result = validateContent(content);
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('must not carry a brand');
  });

  it('rejects products with an unknown category', () => {
    const content = base();
    content.products[0].category = 'Not A Category';

    const result = validateContent(content);
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('unknown category');
  });

  it('rejects duplicate product ids', () => {
    const content = base();
    content.products[1].id = content.products[0].id;

    const result = validateContent(content);
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('Duplicate product id');
  });

  it('rejects duplicate category labels', () => {
    const content = base();
    content.categories[1].catalogLabel = content.categories[0].catalogLabel;

    const result = validateContent(content);
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('Duplicate category catalog label');
  });
});

describe('CMS content normalization', () => {
  it('reorders products and categories and fills missing galleries', () => {
    const content = base();
    content.products = [...content.products].reverse();
    content.categories = [...content.categories].reverse();
    const target = content.products.find(item => item.category === 'Crockery')!;
    target.galleryImages = [];
    target.specs = [...target.specs, { label: '', value: '' }];

    const normalized = normalizeContent(content);

    expect(normalized.products.map(item => item.order)).toEqual(
      normalized.products.map((_, index) => index)
    );
    expect(normalized.categories.map(item => item.order)).toEqual(
      normalized.categories.map((_, index) => index)
    );
    const normalizedTarget = normalized.products.find(item => item.id === target.id)!;
    expect(normalizedTarget.galleryImages).toEqual([normalizedTarget.image]);
    expect(normalizedTarget.specs.every(spec => spec.label && spec.value)).toBe(true);
    expect(Number.isNaN(Date.parse(normalized.updatedAt))).toBe(false);
  });
});
