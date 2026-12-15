import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  ExternalLink,
  Loader2,
  Search,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { useAccessibleModal } from '../hooks/useAccessibleModal';
import {
  buildPageTextEntry,
  ensureAllPagesIndexed,
  getOrCreatePdfIndex,
  indexPage,
  queryPdfIndex,
  type PageTextEntry,
  type PdfSearchIndex,
  type SearchMatch,
  type TextItemRecord
} from '../utils/pdfSearchIndex';

interface CatalogueViewerModalProps {
  isOpen: boolean;
  url: string | null;
  title?: string;
  onClose: () => void;
}

interface HighlightBox {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  isActive: boolean;
}

export const CatalogueViewerModal: React.FC<CatalogueViewerModalProps> = ({
  isOpen,
  url,
  title = 'Product Catalogue',
  onClose
}) => {
  const dialogRef = useAccessibleModal(isOpen && Boolean(url), onClose);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const activeHighlightRef = useRef<HTMLSpanElement | null>(null);
  const manualZoomRef = useRef(false);
  const renderTaskRef = useRef<{ cancel: () => void; promise: Promise<void> } | null>(null);
  const pdfDocRef = useRef<import('pdfjs-dist').PDFDocumentProxy | null>(null);
  const pdfIndexRef = useRef<PdfSearchIndex | null>(null);
  const searchSeqRef = useRef(0);
  const navigatedDuringSearchRef = useRef(false);

  const getInitialScale = () => {
    if (typeof window === 'undefined') return 1.15;
    if (window.innerWidth < 640) return 0.6;
    if (window.innerWidth < 900) return 0.9;
    return 1.15;
  };

  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [scale, setScale] = useState(getInitialScale);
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
    searchSeqRef.current += 1;
    navigatedDuringSearchRef.current = false;
    manualZoomRef.current = false;
    setLoadingDoc(true);
    setLoadError(null);
    setNumPages(0);
    setCurrentPage(1);
    setPageInput('1');
    setScale(getInitialScale());
    setQueryInput('');
    setActiveQuery('');
    setMatches([]);
    setActiveMatchIdx(0);
    setHighlightBoxes([]);
    setSearchProgress(null);
    pdfIndexRef.current = null;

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
        // Fit first page neatly inside the viewer stage before mounting the canvas
        const firstPage = await doc.getPage(1);
        if (cancelled) {
          void loadingTask.destroy();
          return;
        }
        pdfDocRef.current = doc;
        const index = getOrCreatePdfIndex(url, doc.numPages);
        pdfIndexRef.current = index;
        if (!manualZoomRef.current && bodyRef.current) {
          const baseViewport = firstPage.getViewport({ scale: 1 });
          const availW = Math.max(240, bodyRef.current.clientWidth - 36);
          const fitScale = Math.min(1.15, Math.max(0.55, Number((availW / baseViewport.width).toFixed(2))));
          setScale(fitScale);
        }
        setNumPages(doc.numPages);

        // Pre-index all pages concurrently in the background so searches hit memory immediately
        const extractPageFromDoc = async (pageNumber: number): Promise<PageTextEntry> => {
          const page = await doc.getPage(pageNumber);
          const content = await page.getTextContent();
          return buildPageTextEntry(pageNumber, content.items);
        };
        void ensureAllPagesIndexed(index, extractPageFromDoc, {
          concurrency: 6,
          shouldStop: () => cancelled || pdfDocRef.current !== doc,
          yieldBetweenBatches: true
        });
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
      searchSeqRef.current += 1;
      renderTaskRef.current?.cancel();
      pdfDocRef.current = null;
      if (loadingTask) {
        void loadingTask.destroy();
      }
    };
  }, [isOpen, url]);

  const extractPage = useCallback(async (pageNumber: number): Promise<PageTextEntry> => {
    const doc = pdfDocRef.current;
    if (!doc) return buildPageTextEntry(pageNumber, []);
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    return buildPageTextEntry(pageNumber, content.items);
  }, []);

  const readPageText = useCallback(async (pageNumber: number): Promise<PageTextEntry> => {
    const index = pdfIndexRef.current;
    if (!index) return buildPageTextEntry(pageNumber, []);
    const entry = await indexPage(index, pageNumber, extractPage);
    return entry ?? buildPageTextEntry(pageNumber, []);
  }, [extractPage]);

  // Render active page + search highlight boxes
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!isOpen || loadingDoc || !doc || !canvas || currentPage < 1 || currentPage > doc.numPages) return;

    let cancelled = false;
    setRenderingPage(true);
    setPageInput(String(currentPage));

    (async () => {
      try {
        const page = await doc.getPage(currentPage);
        if (cancelled) return;

        const prevTask = renderTaskRef.current;
        if (prevTask) {
          prevTask.cancel();
          try {
            await prevTask.promise;
          } catch {
            // Ignore RenderingCancelledException from superseded render
          }
          if (cancelled) return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale });
        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const task = page.render({
          canvas,
          canvasContext: context,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined
        });
        renderTaskRef.current = task;
        await task.promise;
        if (renderTaskRef.current === task) {
          renderTaskRef.current = null;
        }
        if (cancelled) return;

        // Compute percentage-based highlight boxes for current page matches
        const needle = activeQuery.trim().toLowerCase().replace(/\s+/g, ' ');
        if (!needle) {
          setHighlightBoxes([]);
          return;
        }

        const entry = await readPageText(currentPage);
        if (cancelled) return;

        const pageMatches = matches
          .map((match, idx) => ({ match, globalIdx: idx }))
          .filter(({ match }) => match.pageNumber === currentPage);

        const toBox = (item: TextItemRecord, isActive: boolean): HighlightBox => {
          const x0 = item.transform[4];
          const y0 = item.transform[5];
          const itemH = Math.max(
            item.height || 0,
            Math.hypot(item.transform[2], item.transform[3]),
            10
          );
          const [vx1, vy1] = viewport.convertToViewportPoint(x0, y0 + itemH);
          const [vx2, vy2] = viewport.convertToViewportPoint(x0 + item.width, y0);
          const rawLeft = Math.min(vx1, vx2);
          const rawTop = Math.min(vy1, vy2);
          const rawW = Math.max(8, Math.abs(vx2 - vx1));
          const rawH = Math.max(10, Math.abs(vy2 - vy1));
          // Expand outward around the matched text so the frame/border never clips or overlaps product codes
          const padX = Math.max(7, Math.round(rawH * 0.45));
          const padTop = Math.max(5, Math.round(rawH * 0.32));
          const padBottom = Math.max(6, Math.round(rawH * 0.42));
          const left = Math.max(0, rawLeft - padX);
          const top = Math.max(0, rawTop - padTop);
          const w = Math.min(viewport.width - left, rawW + padX * 2);
          const h = Math.min(viewport.height - top, rawH + padTop + padBottom);
          return {
            leftPct: (left / viewport.width) * 100,
            topPct: (top / viewport.height) * 100,
            widthPct: (w / viewport.width) * 100,
            heightPct: (h / viewport.height) * 100,
            isActive
          };
        };

        const matchingBoxes: HighlightBox[] = [];
        for (const { match, globalIdx } of pageMatches) {
          const isActive = globalIdx === activeMatchIdx;
          for (const itemIndex of match.itemIndices) {
            const item = entry.items[itemIndex];
            if (item) {
              matchingBoxes.push(toBox(item, isActive));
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
      renderTaskRef.current?.cancel();
    };
  }, [isOpen, loadingDoc, numPages, currentPage, scale, activeQuery, matches, activeMatchIdx, readPageText]);

  // Smoothly scroll the active match into view after highlight boxes render
  useEffect(() => {
    if (!highlightBoxes.some(box => box.isActive)) return;
    const frame = requestAnimationFrame(() => {
      activeHighlightRef.current?.scrollIntoView({
        block: 'center',
        inline: 'nearest',
        behavior: 'smooth'
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [highlightBoxes, activeMatchIdx, currentPage]);

  const runSearch = async (event?: React.FormEvent) => {
    if (event) event.preventDefault();
    const doc = pdfDocRef.current;
    const index = pdfIndexRef.current;
    const raw = queryInput.trim();
    const needle = raw.toLowerCase().replace(/\s+/g, ' ');

    if (!doc || !index || !needle) {
      setActiveQuery('');
      setMatches([]);
      setActiveMatchIdx(0);
      setHighlightBoxes([]);
      return;
    }

    // Acrobat-style: pressing Enter on the same query steps to the next occurrence
    if (raw === activeQuery && matches.length > 0 && !searching) {
      jumpMatch(1);
      return;
    }

    const seq = ++searchSeqRef.current;
    navigatedDuringSearchRef.current = false;
    setActiveQuery(raw);

    // Fast path: index already populated in background or cached from earlier open
    if (index.complete) {
      const found = queryPdfIndex(index, raw);
      setMatches(found);
      setActiveMatchIdx(0);
      if (found.length > 0) {
        setCurrentPage(found[0].pageNumber);
      }
      return;
    }

    setSearching(true);
    setMatches([]);
    setActiveMatchIdx(0);
    setSearchProgress({ done: index.pages.size, total: doc.numPages });

    try {
      await ensureAllPagesIndexed(index, extractPage, {
        concurrency: 6,
        shouldStop: () => searchSeqRef.current !== seq,
        onProgress: (done, total) => {
          if (searchSeqRef.current === seq) {
            setSearchProgress({ done, total });
          }
        }
      });

      if (searchSeqRef.current !== seq) return;
      const found = queryPdfIndex(index, raw);
      setMatches(found);
      setActiveMatchIdx(0);
      if (found.length > 0 && !navigatedDuringSearchRef.current) {
        setCurrentPage(found[0].pageNumber);
      }
    } finally {
      if (searchSeqRef.current === seq) {
        setSearching(false);
        setSearchProgress(null);
      }
    }
  };

  const goToManualPage = (target: number | ((prev: number) => number)) => {
    navigatedDuringSearchRef.current = true;
    setCurrentPage(target);
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  };

  const clearSearch = () => {
    searchSeqRef.current += 1;
    navigatedDuringSearchRef.current = false;
    setSearching(false);
    setSearchProgress(null);
    setQueryInput('');
    setActiveQuery('');
    setMatches([]);
    setActiveMatchIdx(0);
    setHighlightBoxes([]);
  };

  const jumpMatch = (delta: number) => {
    if (matches.length === 0) return;
    let next: number;
    if (matches[activeMatchIdx]?.pageNumber !== currentPage) {
      if (delta >= 0) {
        const idx = matches.findIndex(m => m.pageNumber >= currentPage);
        next = idx !== -1 ? idx : 0;
      } else {
        let idx = -1;
        for (let i = matches.length - 1; i >= 0; i -= 1) {
          if (matches[i].pageNumber <= currentPage) {
            idx = i;
            break;
          }
        }
        next = idx !== -1 ? idx : matches.length - 1;
      }
    } else {
      next = (activeMatchIdx + delta + matches.length) % matches.length;
    }
    setActiveMatchIdx(next);
    setCurrentPage(matches[next].pageNumber);
  };

  const firstActiveBoxIdx = highlightBoxes.findIndex(box => box.isActive);

  const safeHref = useMemo(() => {
    if (!url) return '';
    const trimmed = url.trim();
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '#';
    } catch {
      return '#';
    }
  }, [url]);

  const downloadUrl = useMemo(() => {
    if (!safeHref || safeHref === '#') return '#';
    try {
      const parsed = new URL(safeHref, 'https://care4associates.com');
      if (parsed.pathname.includes('/storage/v1/object/public/') && !parsed.searchParams.has('download')) {
        const filename = parsed.pathname.split('/').pop() || 'catalogue.pdf';
        parsed.searchParams.set('download', filename);
        return parsed.toString();
      }
    } catch {
      // Fallback to original url for relative/non-standard paths
    }
    return safeHref;
  }, [safeHref]);

  if (!isOpen || !url) return null;

  return (
    <div className="cv-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="cv-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cv-modal-title"
        tabIndex={-1}
        onClick={e => e.stopPropagation()}
      >
        <header className="cv-header">
          <div className="cv-title-group">
            <h2 id="cv-modal-title" className="cv-title">{title}</h2>
            <span className="cv-page-meta">
              {numPages > 0 ? `Page ${currentPage} of ${numPages}` : 'Brand Catalogue'}
            </span>
          </div>

          <form className="cv-search-form" onSubmit={runSearch}>
            <div className="cv-search-input-wrap">
              <Search size={16} className="cv-search-ico" aria-hidden="true" />
              <input
                type="text"
                inputMode="search"
                value={queryInput}
                onChange={e => setQueryInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && e.shiftKey && queryInput.trim() === activeQuery && matches.length > 0) {
                    e.preventDefault();
                    jumpMatch(-1);
                  }
                }}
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
              {searching ? <Loader2 size={15} className="cv-spin" aria-hidden="true" /> : <Search size={15} aria-hidden="true" />}
              <span>{searching ? 'Searching…' : 'Search'}</span>
            </button>

            {(activeQuery || searching) && (
              <div className="cv-find-stepper" role="status" aria-live="polite">
                {searching && searchProgress ? (
                  <span className="cv-find-count">
                    {searchProgress.done}/{searchProgress.total}
                  </span>
                ) : matches.length === 0 ? (
                  <span className="cv-find-count is-empty">0 / 0</span>
                ) : (
                  <>
                    <span className="cv-find-count">
                      <strong>{activeMatchIdx + 1}</strong> / {matches.length}
                    </span>
                    <div className="cv-find-arrows">
                      <button
                        type="button"
                        onClick={() => jumpMatch(-1)}
                        aria-label="Previous match"
                        title="Previous match (Shift+Enter)"
                      >
                        <ChevronUp size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpMatch(1)}
                        aria-label="Next match"
                        title="Next match (Enter)"
                      >
                        <ChevronDown size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </form>

          <div className="cv-header-actions">
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="cv-action-btn"
              title="Open PDF in new tab"
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span className="cv-action-label">Open PDF</span>
            </a>
            <a
              href={downloadUrl}
              download
              className="cv-action-btn cv-action-icon"
              title="Download PDF"
              aria-label="Download PDF"
            >
              <Download size={15} aria-hidden="true" />
            </a>
            <button
              type="button"
              className="cv-close-btn"
              onClick={onClose}
              aria-label="Close catalogue viewer"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="cv-body" ref={bodyRef}>
          {loadingDoc ? (
            <div className="cv-state">
              <Loader2 size={28} className="cv-spin cv-state-spinner" aria-hidden="true" />
              <span>Loading catalogue PDF…</span>
            </div>
          ) : loadError ? (
            <div className="cv-state cv-state-error">
              <p>{loadError}</p>
              <a href={safeHref} target="_blank" rel="noopener noreferrer" className="cv-search-btn">
                <ExternalLink size={15} aria-hidden="true" />
                <span>Open PDF directly</span>
              </a>
            </div>
          ) : (
            <div className="cv-canvas-wrap">
              <canvas ref={canvasRef} className="cv-canvas" />
              <div className="cv-highlights" aria-hidden="true">
                {highlightBoxes.map((box, idx) => (
                  <span
                    key={idx}
                    ref={idx === firstActiveBoxIdx ? activeHighlightRef : undefined}
                    className={`cv-highlight-box${box.isActive ? ' is-active' : ''}`}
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
                  <Loader2 size={14} className="cv-spin cv-status-ico" aria-hidden="true" />
                  <span>Rendering…</span>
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
              onClick={() => goToManualPage(p => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} aria-hidden="true" />
              <span>Prev</span>
            </button>
            <form
              className="cv-page-jump"
              onSubmit={e => {
                e.preventDefault();
                const parsed = Number.parseInt(pageInput, 10);
                if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= numPages) {
                  goToManualPage(parsed);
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
              onClick={() => goToManualPage(p => Math.min(numPages, p + 1))}
              aria-label="Next page"
            >
              <span>Next</span>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="cv-zoom">
            <button
              type="button"
              disabled={scale <= 0.5 || loadingDoc}
              onClick={() => {
                manualZoomRef.current = true;
                setScale(s => Math.max(0.5, Number((s - 0.2).toFixed(2))));
              }}
              aria-label="Zoom out"
            >
              <ZoomOut size={16} aria-hidden="true" />
            </button>
            <span className="cv-zoom-pct">{Math.round(scale * 100)}%</span>
            <button
              type="button"
              disabled={scale >= 2.4 || loadingDoc}
              onClick={() => {
                manualZoomRef.current = true;
                setScale(s => Math.min(2.4, Number((s + 0.2).toFixed(2))));
              }}
              aria-label="Zoom in"
            >
              <ZoomIn size={16} aria-hidden="true" />
            </button>
          </div>
        </footer>
      </div>

      <style>{`
        .cv-backdrop {
          position: fixed;
          inset: 0;
          z-index: 2500;
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: cvFadeIn 0.2s ease-out;
        }
        @keyframes cvFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .cv-dialog {
          background: #ffffff;
          color: #0f1c2d;
          font-family: var(--font-body);
          width: 100%;
          max-width: 1180px;
          height: 92vh;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          border: 1px solid #e2e8f0;
          animation: cvScaleUp 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes cvScaleUp {
          from { opacity: 0; transform: scale(0.97) translateY(6px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .cv-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 14px 24px;
          background: #ffffff;
          border-bottom: 1px solid #e2e8f0;
        }
        .cv-title-group {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
          flex-shrink: 1;
        }
        .cv-title {
          margin: 0;
          font-family: var(--font-heading);
          font-size: 1.08rem;
          font-weight: 800;
          letter-spacing: -0.015em;
          line-height: 1.25;
          color: #0f1c2d;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .cv-page-meta {
          font-size: 0.78rem;
          font-weight: 600;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .cv-search-form {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1 1 360px;
          max-width: 600px;
          flex-wrap: wrap;
        }
        .cv-search-input-wrap {
          position: relative;
          flex: 1 1 200px;
          display: flex;
          align-items: center;
        }
        .cv-search-ico {
          position: absolute;
          left: 12px;
          color: #64748b;
          pointer-events: none;
        }
        .cv-search-input-wrap input {
          width: 100%;
          height: 40px;
          background: #f8fafc;
          color: #0f1c2d;
          font-family: var(--font-body);
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          padding: 0 34px 0 36px;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
        }
        .cv-search-input-wrap input::placeholder {
          color: #64748b;
        }
        .cv-search-input-wrap input:hover {
          border-color: #94a3b8;
        }
        .cv-search-input-wrap input:focus {
          background: #ffffff;
          border-color: var(--color-primary, #02348d);
          box-shadow: 0 0 0 3px rgba(2, 52, 141, 0.14);
        }
        .cv-clear-btn {
          position: absolute;
          right: 6px;
          background: transparent;
          border: none;
          color: #64748b;
          cursor: pointer;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.15s ease, color 0.15s ease;
        }
        .cv-clear-btn:hover {
          background: #e2e8f0;
          color: #0f1c2d;
        }
        .cv-search-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 40px;
          background: var(--color-primary, #02348d);
          color: #ffffff;
          border: 1.5px solid var(--color-primary, #02348d);
          border-radius: 8px;
          padding: 0 16px;
          font-family: var(--font-body);
          font-size: 0.875rem;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 2px 8px rgba(2, 52, 141, 0.22);
          transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.12s ease, box-shadow 0.15s ease;
        }
        .cv-search-btn:hover:not(:disabled) {
          background: #012463;
          border-color: #012463;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(2, 52, 141, 0.3);
        }
        .cv-search-btn:active:not(:disabled) {
          transform: translateY(1px) scale(0.985);
        }
        .cv-search-btn:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .cv-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .cv-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 40px;
          background: #ffffff;
          color: #1e293b;
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          padding: 0 13px;
          font-family: var(--font-body);
          font-size: 0.84rem;
          font-weight: 600;
          text-decoration: none;
          cursor: pointer;
          white-space: nowrap;
          transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
        }
        .cv-action-icon {
          width: 40px;
          padding: 0;
        }
        .cv-action-btn:hover {
          background: #eff6ff;
          border-color: var(--color-primary, #02348d);
          color: var(--color-primary, #02348d);
          transform: translateY(-1px);
        }
        .cv-action-btn:active {
          transform: translateY(1px) scale(0.985);
        }
        .cv-close-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          background: #f1f5f9;
          color: #475569;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          margin-left: 4px;
          transition: background-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
        }
        .cv-close-btn:hover {
          background: #e2e8f0;
          color: #0f1c2d;
        }
        .cv-close-btn:active {
          transform: scale(0.96);
        }
        .cv-find-stepper {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          height: 40px;
          padding: 0 4px 0 10px;
          background: #f8fafc;
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          flex-shrink: 0;
        }
        .cv-find-count {
          font-size: 0.82rem;
          font-weight: 600;
          color: #475569;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .cv-find-count strong {
          color: #0f1c2d;
          font-weight: 800;
        }
        .cv-find-count.is-empty {
          padding-right: 6px;
          color: #991b1b;
        }
        .cv-find-arrows {
          display: inline-flex;
          align-items: center;
          gap: 2px;
        }
        .cv-find-arrows button {
          width: 30px;
          height: 30px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: #ffffff;
          color: #1e293b;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          cursor: pointer;
          transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
        }
        .cv-find-arrows button:hover {
          background: #eff6ff;
          border-color: var(--color-primary, #02348d);
          color: var(--color-primary, #02348d);
        }
        .cv-find-arrows button:active {
          transform: scale(0.96);
        }
        .cv-body {
          flex: 1;
          overflow: auto;
          background: #f1f5f9;
          display: flex;
          padding: 24px;
        }
        .cv-state {
          margin: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 14px;
          color: #334155;
          font-size: 0.95rem;
          font-weight: 500;
        }
        .cv-state-spinner {
          color: var(--color-primary, #02348d);
        }
        .cv-state-error {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 28px 32px;
          max-width: 420px;
          box-shadow: 0 4px 20px rgba(15, 28, 45, 0.06);
        }
        .cv-state-error p {
          margin: 0;
          color: #991b1b;
          font-weight: 600;
        }
        .cv-canvas-wrap {
          position: relative;
          margin: auto;
          flex-shrink: 0;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 12px 32px -4px rgba(15, 28, 45, 0.14), 0 2px 6px rgba(15, 28, 45, 0.06);
        }
        .cv-canvas {
          display: block;
        }
        .cv-highlights {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .cv-highlight-box {
          position: absolute;
          box-sizing: border-box;
          background: rgba(250, 204, 21, 0.14);
          border: 1.5px solid rgba(217, 119, 6, 0.65);
          border-radius: 5px;
        }
        .cv-highlight-box.is-active {
          background: rgba(245, 158, 11, 0.16);
          border: 2.5px solid #02348d;
          border-radius: 6px;
          box-shadow: 0 0 0 3px rgba(2, 52, 141, 0.2);
        }
        .cv-rendering-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          background: rgba(255, 255, 255, 0.96);
          color: #0f1c2d;
          border: 1px solid #cbd5e1;
          padding: 6px 12px;
          border-radius: 9999px;
          font-size: 0.78rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 4px 12px rgba(15, 28, 45, 0.12);
        }
        .cv-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 24px;
          background: #ffffff;
          border-top: 1px solid #e2e8f0;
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
          justify-content: center;
          gap: 5px;
          height: 36px;
          background: #ffffff;
          color: #1e293b;
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          padding: 0 12px;
          font-family: var(--font-body);
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.12s ease;
        }
        .cv-zoom button {
          width: 36px;
          padding: 0;
        }
        .cv-pager button:hover:not(:disabled),
        .cv-zoom button:hover:not(:disabled) {
          background: #eff6ff;
          border-color: var(--color-primary, #02348d);
          color: var(--color-primary, #02348d);
          transform: translateY(-1px);
        }
        .cv-pager button:active:not(:disabled),
        .cv-zoom button:active:not(:disabled) {
          transform: translateY(1px) scale(0.985);
        }
        .cv-pager button:disabled,
        .cv-zoom button:disabled {
          opacity: 0.42;
          cursor: not-allowed;
        }
        .cv-page-jump {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.84rem;
          font-weight: 600;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .cv-page-jump input {
          width: 48px;
          height: 36px;
          text-align: center;
          background: #f8fafc;
          color: #0f1c2d;
          font-family: var(--font-body);
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          padding: 0 4px;
          font-size: 0.85rem;
          font-weight: 700;
          outline: none;
          transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
        }
        .cv-page-jump input:focus {
          background: #ffffff;
          border-color: var(--color-primary, #02348d);
          box-shadow: 0 0 0 3px rgba(2, 52, 141, 0.14);
        }
        .cv-zoom-pct {
          min-width: 48px;
          text-align: center;
          font-size: 0.84rem;
          font-weight: 700;
          color: #0f1c2d;
          font-variant-numeric: tabular-nums;
        }
        .cv-spin {
          animation: cvSpin 0.9s linear infinite;
        }
        @keyframes cvSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 860px) {
          .cv-backdrop {
            padding: 10px;
          }
          .cv-dialog {
            height: 95vh;
            border-radius: 14px;
          }
          .cv-header {
            flex-wrap: wrap;
            padding: 12px 16px;
            gap: 10px;
          }
          .cv-title-group {
            order: 1;
            flex: 1 1 0;
            min-width: 0;
          }
          .cv-header-actions {
            order: 2;
            flex-shrink: 0;
          }
          .cv-search-form {
            order: 3;
            flex: 1 0 100%;
            max-width: none;
          }
          .cv-body {
            padding: 16px;
          }
          .cv-footer {
            padding: 10px 16px;
          }
        }

        @media (max-width: 640px) {
          .cv-backdrop {
            padding: 0;
          }
          .cv-dialog {
            height: 100vh;
            height: 100dvh;
            border-radius: 0;
            border: none;
          }
          .cv-action-label {
            display: none;
          }
          .cv-action-btn {
            width: 44px;
            height: 44px;
            padding: 0;
          }
          .cv-close-btn {
            width: 44px;
            height: 44px;
          }
          .cv-search-input-wrap input {
            height: 44px;
            font-size: 16px;
          }
          .cv-search-btn {
            height: 44px;
          }
          .cv-find-stepper {
            height: 44px;
            flex: 1 0 100%;
            justify-content: space-between;
            padding: 0 6px 0 12px;
          }
          .cv-find-arrows button {
            width: 38px;
            height: 36px;
          }
          .cv-pager button,
          .cv-zoom button {
            height: 44px;
          }
          .cv-zoom button {
            width: 44px;
          }
          .cv-page-jump input {
            height: 44px;
            font-size: 16px;
          }
          .cv-pager button span {
            display: none;
          }
          .cv-pager button {
            width: 44px;
            padding: 0;
          }
        }
      `}</style>
    </div>
  );
};
