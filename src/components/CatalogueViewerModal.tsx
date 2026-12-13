import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Loader2,
  Search,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { useAccessibleModal } from '../hooks/useAccessibleModal';

interface CatalogueViewerModalProps {
  isOpen: boolean;
  url: string | null;
  title?: string;
  onClose: () => void;
}

interface TextItemRecord {
  str: string;
  transform: number[];
  width: number;
  height: number;
}

interface PageTextEntry {
  pageNumber: number;
  items: TextItemRecord[];
  combined: string;
}

interface SearchMatch {
  pageNumber: number;
  itemIndices: number[];
  snippet: string;
}

interface HighlightBox {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
}

export const CatalogueViewerModal: React.FC<CatalogueViewerModalProps> = ({
  isOpen,
  url,
  title = 'Product Catalogue',
  onClose
}) => {
  const dialogRef = useAccessibleModal(isOpen && Boolean(url), onClose);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const pdfDocRef = useRef<import('pdfjs-dist').PDFDocumentProxy | null>(null);
  const pageTextCacheRef = useRef<Map<number, PageTextEntry>>(new Map());

  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [scale, setScale] = useState(1.25);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [renderingPage, setRenderingPage] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [queryInput, setQueryInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchProgress, setSearchProgress] = useState<{ done: number; total: number } | null>(null);
  const [matches, setMatches] = useState<SearchMatch[]>([]);
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);
  const [highlightBoxes, setHighlightBoxes] = useState<HighlightBox[]>([]);

  // Load PDF document whenever modal opens with a URL
  useEffect(() => {
    if (!isOpen || !url) return;

    let cancelled = false;
    setLoadingDoc(true);
    setLoadError(null);
    setNumPages(0);
    setCurrentPage(1);
    setPageInput('1');
    setScale(1.25);
    setQueryInput('');
    setActiveQuery('');
    setMatches([]);
    setActiveMatchIdx(0);
    setHighlightBoxes([]);
    setSearchProgress(null);
    pageTextCacheRef.current.clear();

    let loadingTask: import('pdfjs-dist').PDFDocumentLoadingTask | null = null;
    (async () => {
      try {
        const [pdfjsLib, workerMod] = await Promise.all([
          import('pdfjs-dist'),
          import('pdfjs-dist/build/pdf.worker.min.mjs?url')
        ]);
        if (cancelled) return;

        pdfjsLib.GlobalWorkerOptions.workerSrc = workerMod.default;
        loadingTask = pdfjsLib.getDocument({ url });
        const doc = await loadingTask.promise;
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Could not load the PDF catalogue.'
          );
        }
      } finally {
        if (!cancelled) setLoadingDoc(false);
      }
    })();

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      pdfDocRef.current = null;
      if (loadingTask) {
        void loadingTask.destroy();
      }
    };
  }, [isOpen, url]);

  const readPageText = useCallback(async (pageNumber: number): Promise<PageTextEntry> => {
    const cached = pageTextCacheRef.current.get(pageNumber);
    if (cached) return cached;

    const doc = pdfDocRef.current;
    if (!doc) return { pageNumber, items: [], combined: '' };

    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    const items: TextItemRecord[] = [];
    for (const raw of content.items) {
      if ('str' in raw && raw.str.trim()) {
        items.push({
          str: raw.str,
          transform: raw.transform,
          width: raw.width,
          height: raw.height
        });
      }
    }
    const combined = items.map(item => item.str).join(' ');
    const entry = { pageNumber, items, combined };
    pageTextCacheRef.current.set(pageNumber, entry);
    return entry;
  }, []);

  // Render active page + search highlight boxes
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!isOpen || !doc || !canvas || currentPage < 1 || currentPage > doc.numPages) return;

    let cancelled = false;
    setRenderingPage(true);
    setPageInput(String(currentPage));

    (async () => {
      try {
        const page = await doc.getPage(currentPage);
        if (cancelled) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale });
        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        renderTaskRef.current?.cancel();
        const task = page.render({
          canvas,
          canvasContext: context,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined
        });
        renderTaskRef.current = task;
        await task.promise;
        if (cancelled) return;

        // Compute percentage-based highlight boxes for current page matches
        const needle = activeQuery.trim().toLowerCase();
        if (!needle) {
          setHighlightBoxes([]);
          return;
        }

        const entry = await readPageText(currentPage);
        if (cancelled) return;

        const matchingBoxes: HighlightBox[] = [];
        for (const item of entry.items) {
          if (item.str.toLowerCase().includes(needle)) {
            const x0 = item.transform[4];
            const y0 = item.transform[5];
            const itemH = Math.max(
              item.height || 0,
              Math.hypot(item.transform[2], item.transform[3]),
              10
            );
            const [vx1, vy1] = viewport.convertToViewportPoint(x0, y0 + itemH);
            const [vx2, vy2] = viewport.convertToViewportPoint(x0 + item.width, y0);
            const left = Math.min(vx1, vx2);
            const top = Math.min(vy1, vy2);
            const w = Math.max(8, Math.abs(vx2 - vx1));
            const h = Math.max(10, Math.abs(vy2 - vy1));
            matchingBoxes.push({
              leftPct: (left / viewport.width) * 100,
              topPct: (top / viewport.height) * 100,
              widthPct: (w / viewport.width) * 100,
              heightPct: (h / viewport.height) * 100
            });
          }
        }

        // If query spans adjacent items (e.g. multi-word), highlight all matching tokens on the page
        if (matchingBoxes.length === 0 && needle.includes(' ')) {
          const words = needle.split(/\s+/).filter(w => w.length >= 2);
          for (const item of entry.items) {
            const lower = item.str.toLowerCase();
            if (words.some(w => lower.includes(w))) {
              const x0 = item.transform[4];
              const y0 = item.transform[5];
              const itemH = Math.max(
                item.height || 0,
                Math.hypot(item.transform[2], item.transform[3]),
                10
              );
              const [vx1, vy1] = viewport.convertToViewportPoint(x0, y0 + itemH);
              const [vx2, vy2] = viewport.convertToViewportPoint(x0 + item.width, y0);
              const left = Math.min(vx1, vx2);
              const top = Math.min(vy1, vy2);
              const w = Math.max(8, Math.abs(vx2 - vx1));
              const h = Math.max(10, Math.abs(vy2 - vy1));
              matchingBoxes.push({
                leftPct: (left / viewport.width) * 100,
                topPct: (top / viewport.height) * 100,
                widthPct: (w / viewport.width) * 100,
                heightPct: (h / viewport.height) * 100
              });
            }
          }
        }

        setHighlightBoxes(matchingBoxes);
      } catch (err) {
        if (err && typeof err === 'object' && 'name' in err && err.name === 'RenderingCancelledException') {
          return;
        }
      } finally {
        if (!cancelled) setRenderingPage(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, numPages, currentPage, scale, activeQuery, readPageText]);

  const runSearch = async (event?: React.FormEvent) => {
    if (event) event.preventDefault();
    const doc = pdfDocRef.current;
    const raw = queryInput.trim();
    const needle = raw.toLowerCase().replace(/\s+/g, ' ');

    if (!doc || !needle) {
      setActiveQuery('');
      setMatches([]);
      setActiveMatchIdx(0);
      setHighlightBoxes([]);
      return;
    }

    setSearching(true);
    setActiveQuery(raw);
    setMatches([]);
    setActiveMatchIdx(0);
    setSearchProgress({ done: 0, total: doc.numPages });

    const found: SearchMatch[] = [];
    try {
      for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
        const entry = await readPageText(pageNumber);
        const normalizedPage = entry.combined.toLowerCase().replace(/\s+/g, ' ');
        if (normalizedPage.includes(needle)) {
          const itemIndices: number[] = [];
          entry.items.forEach((item, index) => {
            if (item.str.toLowerCase().includes(needle)) itemIndices.push(index);
          });
          const hitPos = normalizedPage.indexOf(needle);
          const snippetStart = Math.max(0, hitPos - 28);
          const snippetEnd = Math.min(entry.combined.length, hitPos + needle.length + 42);
          found.push({
            pageNumber,
            itemIndices,
            snippet: entry.combined.slice(snippetStart, snippetEnd).trim()
          });
        }
        if (pageNumber % 4 === 0 || pageNumber === doc.numPages) {
          setSearchProgress({ done: pageNumber, total: doc.numPages });
        }
      }

      setMatches(found);
      setActiveMatchIdx(0);
      if (found.length > 0) {
        setCurrentPage(found[0].pageNumber);
      }
    } finally {
      setSearching(false);
      setSearchProgress(null);
    }
  };

  const clearSearch = () => {
    setQueryInput('');
    setActiveQuery('');
    setMatches([]);
    setActiveMatchIdx(0);
    setHighlightBoxes([]);
  };

  const jumpMatch = (delta: number) => {
    if (matches.length === 0) return;
    const next = (activeMatchIdx + delta + matches.length) % matches.length;
    setActiveMatchIdx(next);
    setCurrentPage(matches[next].pageNumber);
  };

  const matchingPages = useMemo(() => matches.map(m => m.pageNumber), [matches]);

  if (!isOpen || !url) return null;

  return (
    <div className="cv-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="cv-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
      >
        <header className="cv-header">
          <div className="cv-title-group">
            <h3 className="cv-title">{title}</h3>
            {numPages > 0 && (
              <span className="cv-page-meta">
                Page {currentPage} of {numPages}
              </span>
            )}
          </div>

          <form className="cv-search-form" onSubmit={runSearch}>
            <div className="cv-search-input-wrap">
              <Search size={15} className="cv-search-ico" />
              <input
                type="search"
                value={queryInput}
                onChange={e => setQueryInput(e.target.value)}
                placeholder="Search item code or product name..."
                aria-label="Search inside catalogue"
              />
              {queryInput && (
                <button
                  type="button"
                  className="cv-clear-btn"
                  aria-label="Clear search"
                  onClick={clearSearch}
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button type="submit" className="cv-search-btn" disabled={searching || loadingDoc}>
              {searching ? <Loader2 size={14} className="cv-spin" /> : <Search size={14} />}
              <span>{searching ? 'Searching…' : 'Search'}</span>
            </button>
          </form>

          <div className="cv-header-actions">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="cv-action-btn"
              title="Open PDF in new tab"
            >
              <ExternalLink size={15} />
              <span>Open PDF</span>
            </a>
            <a
              href={url}
              download
              className="cv-action-btn"
              title="Download PDF"
            >
              <Download size={15} />
            </a>
            <button
              type="button"
              className="cv-close-btn"
              onClick={onClose}
              aria-label="Close catalogue viewer"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {(activeQuery || searching) && (
          <div className="cv-search-bar-status">
            {searching && searchProgress ? (
              <span>
                Searching catalogue… {searchProgress.done}/{searchProgress.total} pages
              </span>
            ) : matches.length === 0 ? (
              <span>No matches for “{activeQuery}”. Try a shorter word or item code.</span>
            ) : (
              <>
                <span>
                  Found on <strong>{matches.length}</strong>{' '}
                  {matches.length === 1 ? 'page' : 'pages'} ({activeMatchIdx + 1} of{' '}
                  {matches.length})
                </span>
                <div className="cv-match-nav">
                  <button type="button" onClick={() => jumpMatch(-1)} aria-label="Previous match">
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <button type="button" onClick={() => jumpMatch(1)} aria-label="Next match">
                    Next <ChevronRight size={14} />
                  </button>
                </div>
                <div className="cv-match-pills">
                  {matchingPages.slice(0, 12).map((pageNo, idx) => (
                    <button
                      key={pageNo}
                      type="button"
                      className={`cv-page-pill${pageNo === currentPage ? ' is-active' : ''}`}
                      onClick={() => {
                        setActiveMatchIdx(idx);
                        setCurrentPage(pageNo);
                      }}
                    >
                      p. {pageNo}
                    </button>
                  ))}
                  {matchingPages.length > 12 && (
                    <span className="cv-more-pages">+{matchingPages.length - 12} more</span>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <div className="cv-body">
          {loadingDoc ? (
            <div className="cv-state">
              <Loader2 size={28} className="cv-spin" />
              <span>Loading catalogue PDF…</span>
            </div>
          ) : loadError ? (
            <div className="cv-state">
              <p>{loadError}</p>
              <a href={url} target="_blank" rel="noopener noreferrer" className="cv-search-btn">
                Open PDF directly
              </a>
            </div>
          ) : (
            <div className="cv-canvas-wrap">
              <canvas ref={canvasRef} className="cv-canvas" />
              <div className="cv-highlights" aria-hidden="true">
                {highlightBoxes.map((box, idx) => (
                  <span
                    key={idx}
                    className="cv-highlight-box"
                    style={{
                      left: `${box.leftPct}%`,
                      top: `${box.topPct}%`,
                      width: `${box.widthPct}%`,
                      height: `${box.heightPct}%`
                    }}
                  />
                ))}
              </div>
              {renderingPage && (
                <div className="cv-rendering-badge">
                  <Loader2 size={14} className="cv-spin" /> Rendering…
                </div>
              )}
            </div>
          )}
        </div>

        <footer className="cv-footer">
          <div className="cv-pager">
            <button
              type="button"
              disabled={currentPage <= 1 || loadingDoc}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <form
              className="cv-page-jump"
              onSubmit={e => {
                e.preventDefault();
                const parsed = Number.parseInt(pageInput, 10);
                if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= numPages) {
                  setCurrentPage(parsed);
                } else {
                  setPageInput(String(currentPage));
                }
              }}
            >
              <input
                type="text"
                inputMode="numeric"
                value={pageInput}
                onChange={e => setPageInput(e.target.value)}
                aria-label="Page number"
              />
              <span>/ {numPages || '—'}</span>
            </form>
            <button
              type="button"
              disabled={currentPage >= numPages || loadingDoc}
              onClick={() => setCurrentPage(p => Math.min(numPages, p + 1))}
              aria-label="Next page"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>

          <div className="cv-zoom">
            <button
              type="button"
              onClick={() => setScale(s => Math.max(0.6, Number((s - 0.2).toFixed(2))))}
              aria-label="Zoom out"
            >
              <ZoomOut size={16} />
            </button>
            <span>{Math.round(scale * 100)}%</span>
            <button
              type="button"
              onClick={() => setScale(s => Math.min(2.4, Number((s + 0.2).toFixed(2))))}
              aria-label="Zoom in"
            >
              <ZoomIn size={16} />
            </button>
          </div>
        </footer>
      </div>

      <style>{`
        .cv-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2500;
          background: rgba(12, 24, 42, 0.78);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .cv-dialog {
          background: #0f172a;
          color: #f8fafc;
          width: 100%;
          max-width: 1120px;
          height: 92vh;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 24px 70px rgba(0, 0, 0, 0.45);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }
        .cv-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          background: #102843;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
          flex-wrap: wrap;
        }
        .cv-title-group {
          display: flex;
          flex-direction: column;
          min-width: 160px;
        }
        .cv-title {
          margin: 0;
          font-size: 0.95rem;
          font-weight: 700;
          color: #ffffff;
        }
        .cv-page-meta {
          font-size: 0.75rem;
          color: #94a3b8;
        }
        .cv-search-form {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          min-width: 240px;
          max-width: 480px;
        }
        .cv-search-input-wrap {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
        }
        .cv-search-ico {
          position: absolute;
          left: 10px;
          color: #94a3b8;
          pointer-events: none;
        }
        .cv-search-input-wrap input {
          width: 100%;
          background: #0b1b30;
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 6px;
          padding: 7px 30px 7px 32px;
          font-size: 0.85rem;
          outline: none;
        }
        .cv-search-input-wrap input:focus {
          border-color: #60a5fa;
        }
        .cv-clear-btn {
          position: absolute;
          right: 6px;
          background: transparent;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          padding: 4px;
          display: flex;
        }
        .cv-search-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #2563eb;
          color: #ffffff;
          border: none;
          border-radius: 6px;
          padding: 8px 14px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
        }
        .cv-search-btn:hover:not(:disabled) {
          background: #1d4ed8;
        }
        .cv-search-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .cv-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-left: auto;
        }
        .cv-action-btn,
        .cv-close-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.08);
          color: #e2e8f0;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 6px;
          padding: 7px 10px;
          font-size: 0.8rem;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
        }
        .cv-action-btn:hover,
        .cv-close-btn:hover {
          background: rgba(255, 255, 255, 0.16);
        }
        .cv-search-bar-status {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 16px;
          background: #172554;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          font-size: 0.82rem;
          color: #dbeafe;
          flex-wrap: wrap;
        }
        .cv-match-nav {
          display: inline-flex;
          gap: 6px;
        }
        .cv-match-nav button,
        .cv-page-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: rgba(255, 255, 255, 0.12);
          color: #ffffff;
          border: none;
          border-radius: 4px;
          padding: 4px 8px;
          font-size: 0.78rem;
          cursor: pointer;
        }
        .cv-page-pill.is-active {
          background: #eab308;
          color: #0f172a;
          font-weight: 700;
        }
        .cv-match-pills {
          display: flex;
          align-items: center;
          gap: 5px;
          flex-wrap: wrap;
        }
        .cv-more-pages {
          font-size: 0.75rem;
          color: #93c5fd;
        }
        .cv-body {
          flex: 1;
          overflow: auto;
          background: #1e293b;
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 20px;
        }
        .cv-state {
          margin: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: #cbd5e1;
        }
        .cv-canvas-wrap {
          position: relative;
          box-shadow: 0 12px 35px rgba(0, 0, 0, 0.4);
          background: #ffffff;
          max-width: 100%;
        }
        .cv-canvas {
          display: block;
          max-width: 100%;
          height: auto !important;
        }
        .cv-highlights {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .cv-highlight-box {
          position: absolute;
          background: rgba(250, 204, 21, 0.42);
          border: 2px solid #eab308;
          border-radius: 2px;
        }
        .cv-rendering-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          background: rgba(15, 23, 42, 0.85);
          color: #f8fafc;
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 0.75rem;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .cv-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 16px;
          background: #102843;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          gap: 12px;
        }
        .cv-pager,
        .cv-zoom {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .cv-pager button,
        .cv-zoom button {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: rgba(255, 255, 255, 0.08);
          color: #f8fafc;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 6px;
          padding: 6px 10px;
          font-size: 0.8rem;
          cursor: pointer;
        }
        .cv-pager button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .cv-page-jump {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.82rem;
          color: #cbd5e1;
        }
        .cv-page-jump input {
          width: 44px;
          text-align: center;
          background: #0b1b30;
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 4px;
          padding: 4px;
          font-size: 0.82rem;
        }
        .cv-spin {
          animation: cvSpin 0.9s linear infinite;
        }
        @keyframes cvSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
