import { describe, expect, it } from 'vitest';
import {
  buildPageTextEntry,
  ensureAllPagesIndexed,
  getOrCreatePdfIndex,
  queryPdfIndex
} from './pdfSearchIndex';

describe('pdfSearchIndex', () => {
  it('indexes pages concurrently and deduplicates in-flight extractions', async () => {
    const url = `https://example.test/cat-${Date.now()}.pdf`;
    const index = getOrCreatePdfIndex(url, 4);
    let callCount = 0;

    const extract = async (pageNumber: number) => {
      callCount += 1;
      await new Promise(r => setTimeout(r, 5));
      return buildPageTextEntry(pageNumber, [
        { str: `Product ${pageNumber === 3 ? 'DN-204 Melamine Bowl' : 'Cup'}`, transform: [1, 0, 0, 1, 10, 20], width: 50, height: 12 }
      ]);
    };

    await Promise.all([
      ensureAllPagesIndexed(index, extract, { concurrency: 3 }),
      ensureAllPagesIndexed(index, extract, { concurrency: 3 })
    ]);

    expect(callCount).toBe(4);
    expect(index.complete).toBe(true);

    const matches = queryPdfIndex(index, 'dn-204');
    expect(matches).toHaveLength(1);
    expect(matches[0].pageNumber).toBe(3);
  });

  it('supports short (<3 char) and multi-word normalized queries across cached URLs', async () => {
    const url = `https://example.test/short-${Date.now()}.pdf`;
    const index = getOrCreatePdfIndex(url, 2);

    await ensureAllPagesIndexed(index, async pageNumber =>
      buildPageTextEntry(pageNumber, [
        { str: pageNumber === 1 ? 'C4   Soup' : 'Ocean  Glass', transform: [1, 0, 0, 1, 0, 0], width: 20, height: 10 },
        { str: pageNumber === 1 ? 'Bowl' : 'Set', transform: [1, 0, 0, 1, 30, 0], width: 20, height: 10 }
      ])
    );

    expect(queryPdfIndex(index, 'C4')).toEqual([{ pageNumber: 1, itemIndices: [0] }]);
    expect(queryPdfIndex(index, 'soup bowl')).toEqual([{ pageNumber: 1, itemIndices: [0, 1] }]);
    expect(queryPdfIndex(index, 'glass set')).toEqual([{ pageNumber: 2, itemIndices: [0, 1] }]);
    expect(queryPdfIndex(index, 'missing')).toEqual([]);
  });
});

