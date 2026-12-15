export interface TextItemRecord {
  str: string;
  transform: number[];
  width: number;
  height: number;
}

export interface PageTextEntry {
  pageNumber: number;
  items: TextItemRecord[];
  itemRanges: Array<{ start: number; end: number }>;
  combined: string;
  normalizedLower: string;
}

export interface SearchMatch {
  pageNumber: number;
  itemIndices: number[];
}

export interface PdfSearchIndex {
  url: string;
  numPages: number;
  pages: Map<number, PageTextEntry>;
  inFlight: Map<number, Promise<PageTextEntry | null>>;
  trigrams: Map<string, Set<number>>;
  complete: boolean;
}

const MAX_CACHED_INDEXES = 10;
const indexCache = new Map<string, PdfSearchIndex>();

export function getOrCreatePdfIndex(url: string, numPages: number): PdfSearchIndex {
  const existing = indexCache.get(url);
  if (existing && existing.numPages === numPages) {
    // Touch LRU order
    indexCache.delete(url);
    indexCache.set(url, existing);
    return existing;
  }

  const created: PdfSearchIndex = {
    url,
    numPages,
    pages: new Map(),
    inFlight: new Map(),
    trigrams: new Map(),
    complete: false
  };

  indexCache.set(url, created);
  if (indexCache.size > MAX_CACHED_INDEXES) {
    const oldestKey = indexCache.keys().next().value;
    if (oldestKey !== undefined) {
      indexCache.delete(oldestKey);
    }
  }
  return created;
}

export function buildPageTextEntry(
  pageNumber: number,
  rawItems: ReadonlyArray<object>
): PageTextEntry {
  const items: TextItemRecord[] = [];
  const itemRanges: Array<{ start: number; end: number }> = [];
  const parts: string[] = [];
  let cursor = 0;

  for (const item of rawItems) {
    const raw = item as {
      str?: unknown;
      transform?: unknown;
      width?: unknown;
      height?: unknown;
    };
    if (
      typeof raw.str !== 'string' ||
      !Array.isArray(raw.transform) ||
      typeof raw.width !== 'number' ||
      typeof raw.height !== 'number'
    ) {
      continue;
    }
    const cleaned = raw.str.trim().replace(/\s+/g, ' ');
    if (!cleaned) continue;

    items.push({
      str: raw.str,
      transform: raw.transform as number[],
      width: raw.width,
      height: raw.height
    });
    if (parts.length > 0) cursor += 1;
    const start = cursor;
    const end = start + cleaned.length;
    itemRanges.push({ start, end });
    parts.push(cleaned);
    cursor = end;
  }

  const combined = parts.join(' ');
  return {
    pageNumber,
    items,
    itemRanges,
    combined,
    normalizedLower: combined.toLowerCase()
  };
}

function addPageToTrigramIndex(index: PdfSearchIndex, entry: PageTextEntry) {
  const text = entry.normalizedLower;
  if (text.length < 3) return;
  const pageNumber = entry.pageNumber;
  for (let i = 0; i <= text.length - 3; i += 1) {
    const gram = text.slice(i, i + 3);
    let pagesForGram = index.trigrams.get(gram);
    if (!pagesForGram) {
      pagesForGram = new Set();
      index.trigrams.set(gram, pagesForGram);
    }
    pagesForGram.add(pageNumber);
  }
}

export async function indexPage(
  index: PdfSearchIndex,
  pageNumber: number,
  extractPage: (pageNumber: number) => Promise<PageTextEntry>
): Promise<PageTextEntry | null> {
  const cached = index.pages.get(pageNumber);
  if (cached) return cached;

  const active = index.inFlight.get(pageNumber);
  if (active) return active;

  const task = (async () => {
    try {
      const entry = await extractPage(pageNumber);
      index.pages.set(pageNumber, entry);
      addPageToTrigramIndex(index, entry);
      if (index.pages.size >= index.numPages) {
        index.complete = true;
      }
      return entry;
    } catch {
      return null;
    } finally {
      index.inFlight.delete(pageNumber);
    }
  })();

  index.inFlight.set(pageNumber, task);
  return task;
}

export async function ensureAllPagesIndexed(
  index: PdfSearchIndex,
  extractPage: (pageNumber: number) => Promise<PageTextEntry>,
  options: {
    concurrency?: number;
    shouldStop?: () => boolean;
    onProgress?: (done: number, total: number) => void;
    yieldBetweenBatches?: boolean;
  } = {}
): Promise<void> {
  if (index.complete) {
    options.onProgress?.(index.numPages, index.numPages);
    return;
  }

  const concurrency = Math.max(1, options.concurrency ?? 6);
  const pending: number[] = [];
  for (let p = 1; p <= index.numPages; p += 1) {
    if (!index.pages.has(p)) pending.push(p);
  }

  let nextIdx = 0;
  const worker = async () => {
    while (nextIdx < pending.length) {
      if (options.shouldStop?.()) return;
      const pageNumber = pending[nextIdx];
      nextIdx += 1;
      await indexPage(index, pageNumber, extractPage);
      options.onProgress?.(index.pages.size, index.numPages);
      if (options.yieldBetweenBatches && nextIdx % concurrency === 0) {
        await new Promise<void>(resolve => setTimeout(resolve, 0));
      }
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(concurrency, Math.max(1, pending.length)) }, () => worker())
  );

  if (index.pages.size >= index.numPages) {
    index.complete = true;
  }
}

function getCandidatePageNumbers(index: PdfSearchIndex, needle: string): number[] {
  if (needle.length < 3 || !index.complete) {
    const all: number[] = [];
    for (let p = 1; p <= index.numPages; p += 1) {
      if (index.pages.has(p)) all.push(p);
    }
    return all;
  }

  // Intersect posting sets for distinct trigrams (smallest set first for fast pruning)
  const gramSets: Set<number>[] = [];
  const seenGrams = new Set<string>();
  const step = needle.length > 12 ? 2 : 1;
  for (let i = 0; i <= needle.length - 3; i += step) {
    const gram = needle.slice(i, i + 3);
    if (seenGrams.has(gram)) continue;
    seenGrams.add(gram);
    const set = index.trigrams.get(gram);
    if (!set || set.size === 0) return [];
    gramSets.push(set);
  }
  if (needle.length > 12) {
    const tail = needle.slice(-3);
    if (!seenGrams.has(tail)) {
      const set = index.trigrams.get(tail);
      if (!set || set.size === 0) return [];
      gramSets.push(set);
    }
  }

  if (gramSets.length === 0) return [];
  gramSets.sort((a, b) => a.size - b.size);

  const [smallest, ...rest] = gramSets;
  const candidates: number[] = [];
  for (const pageNumber of smallest) {
    if (rest.every(set => set.has(pageNumber))) {
      candidates.push(pageNumber);
    }
  }
  candidates.sort((a, b) => a - b);
  return candidates;
}

export function queryPdfIndex(index: PdfSearchIndex, rawQuery: string): SearchMatch[] {
  const needle = rawQuery.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!needle) return [];

  const candidatePages = getCandidatePageNumbers(index, needle);
  const found: SearchMatch[] = [];

  for (const pageNumber of candidatePages) {
    const entry = index.pages.get(pageNumber);
    if (!entry) continue;

    const normalizedPage = entry.normalizedLower;
    let pos = 0;
    while ((pos = normalizedPage.indexOf(needle, pos)) !== -1) {
      const matchEnd = pos + needle.length;
      const itemIndices: number[] = [];
      for (let i = 0; i < entry.itemRanges.length; i += 1) {
        const range = entry.itemRanges[i];
        if (range.end > pos && range.start < matchEnd) {
          itemIndices.push(i);
        }
      }
      if (itemIndices.length > 0) {
        found.push({ pageNumber, itemIndices });
      }
      pos = matchEnd;
    }
  }

  return found;
}
