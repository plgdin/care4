import React, { useEffect, useState, Suspense, lazy } from 'react';
import {
  X,
  FileText,
  ArrowRight,
  Utensils,
  Package,
  ZoomIn
} from 'lucide-react';
import {
  ProductCatalogCard,
  PRODUCT_SPECS_MAP,
  ProductDetailInfo,
  buildCardDetail,
  findBrochure,
  productCopyFor,
  CONTACT_INFO
} from '../data/siteData';
import { useAccessibleModal } from '../hooks/useAccessibleModal';
import { OriginButton } from './ui/origin-button';
import { NorthStarBullet } from './NorthStarBullet';

const CatalogueViewerModal = lazy(() =>
  import('./CatalogueViewerModal').then(m => ({ default: m.CatalogueViewerModal }))
);
const ImageLightboxModal = lazy(() =>
  import('./ImageLightboxModal').then(m => ({ default: m.ImageLightboxModal }))
);

interface ProductDetailModalProps {
  product: ProductCatalogCard | null;
  activeCategory?: string;
  onClose: () => void;
  onInquire: (productName: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  activeCategory,
  onClose,
  onInquire
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [portfolioCols, setPortfolioCols] = useState<2 | 3>(3);
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const dialogRef = useAccessibleModal(Boolean(product) && !catalogueOpen && !lightboxOpen, onClose);

  // Match portfolio table column count to viewport width so last-row merges stay balanced
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 640px)');
    const sync = () => setPortfolioCols(mq.matches ? 2 : 3);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Reset gallery thumbnail index and viewer state when switching products
  useEffect(() => {
    setActiveImageIndex(0);
    setCatalogueOpen(false);
    setLightboxOpen(false);
  }, [product]);

  if (!product) return null;

  // Brand-free ranges: no brand pills, no product catalogues.
  const isGenericRange = ['Linen', 'Guest Amenities', 'Kitchen Equipments'].includes(product.category);
  // Client-supplied tagline + write-up (brand-free ranges and Cleaning Chemicals).
  const copyDetail = productCopyFor(product.id);

  // Retrieved detail strip, or an honest fallback built from the card itself
  const specSheet: ProductDetailInfo =
    PRODUCT_SPECS_MAP[product.id] || buildCardDetail(product);

  // Item-only specification rows, without the Product / Classification header rows
  const featureRows =
    specSheet.features ??
    specSheet.highlights.filter(
      row => !['Product', 'Classification', 'Brand'].includes(row.label)
    );

  // Distinct gallery images (deduplicated) with the card image as guaranteed anchor
  const gallery = isGenericRange
    ? [product.image]
    : Array.from(new Set([product.image, ...(specSheet.galleryImages || [])]));
  const currentMainImage = gallery[activeImageIndex % gallery.length] || product.image;

  const brochure = product.brochure || (isGenericRange ? null : findBrochure(product.brands));
  const backButtonLabel =
    !activeCategory || activeCategory === 'All'
      ? 'Back to Listings'
      : `Back to ${activeCategory}`;

  return (
    <div className="pdm-backdrop" onClick={onClose}>
      <div
        ref={dialogRef}
        className="pdm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdm-modal-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="pdm-header">
          <div className="pdm-breadcrumb">
            <span className="pdm-crumb-category">{product.category}</span>
          </div>
          <button
            type="button"
            className="pdm-close-btn"
            onClick={onClose}
            aria-label="Close product dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Main Body */}
        <div className="pdm-body">
          {/* Left Column: Main Image & Gallery Thumbnails */}
          <div className="pdm-left-col">
            <button
              type="button"
              className="pdm-main-img-card"
              onClick={() => setLightboxOpen(true)}
              aria-label={`Open enlarged zoomable image of ${product.title}`}
              title="Click to enlarge & zoom"
            >
              <img
                src={currentMainImage}
                alt={product.title}
                className="pdm-main-img pdm-main-img--cover"
              />
              <span className="pdm-zoom-hint" aria-hidden="true">
                <ZoomIn size={14} />
                <span>Zoom</span>
              </span>
            </button>

            {/* Thumbnails Row */}
            {gallery.length > 1 && (
              <div className="pdm-thumbs-row">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl}
                    type="button"
                    className={`pdm-thumb-btn ${activeImageIndex === idx ? 'active' : ''}`}
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={imgUrl} alt={`${product.title} view ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}

          </div>

          {/* Right Column: Title, Brand Pills, Highlights */}
          <div className="pdm-right-col">
            <h2 id="pdm-modal-title" className="pdm-title">{product.title}</h2>
            {(copyDetail?.tagline || specSheet.tagline) && (
              <p className="pdm-tagline">
                <NorthStarBullet size={14} className="pdm-tagline-star" />
                <span>{copyDetail?.tagline || specSheet.tagline}</span>
              </p>
            )}

            {/* Brand Pills — red across all branded categories */}
            {!isGenericRange && product.brands.length > 0 && (
              <div className="pdm-brand-pills">
                {product.brands.map(brand => (
                  <span
                    key={brand}
                    className="pdm-brand-pill brand-pill-red"
                  >
                    {brand}
                  </span>
                ))}
              </div>
            )}

            {isGenericRange ? (
              /* Brand-free ranges: tagline, write-up and features/specs table — no catalogue */
              <>
                {copyDetail && (
                  <div className="pdm-writeup-section">
                    <div className="pdm-hl-head">
                      <FileText size={18} className="pdm-hl-ico" />
                      <span>Product Details</span>
                    </div>
                    <ul className="pdm-writeup-list">
                      {copyDetail.writeup.map((line, idx) => (
                        <li key={idx}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pdm-highlights-section">
                  <div className="pdm-hl-head">
                    <FileText size={18} className="pdm-hl-ico" />
                    <span>Features / Specifications</span>
                  </div>
                  <div className="pdm-hl-table">
                    {featureRows.map((row, idx) => (
                      <div className="pdm-hl-row" key={`${row.label}-${idx}`}>
                        <span className="hl-label">{row.label}</span>
                        <span className="hl-val">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pdm-writeup-note">
                  Supplied to order. Share your requirement and our team will help with
                  sizes, quantities and pricing.
                </div>
              </>
            ) : (
              <>
                {/* Product Highlights */}
                <div className="pdm-highlights-section">
                  <div className="pdm-hl-head">
                    <FileText size={18} className="pdm-hl-ico" />
                    <span>Product Details &amp; Technical Specifications</span>
                  </div>
                  <div className="pdm-hl-table">
                    {specSheet.highlights.map((row, idx) => (
                      <div className="pdm-hl-row" key={`${row.label}-${idx}`}>
                        <span className="hl-label">{row.label}</span>
                        <span className="hl-val">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Brand Cutlery Set Line-Up (Spoon | Fork | Knife) */}
                {copyDetail?.lineup && (() => {
                  const { spoons, forks, knives } = copyDetail.lineup;
                  const rowCount = Math.max(spoons.length, forks.length, knives.length);
                  return (
                    <div className="pdm-lineup-section">
                      <div className="pdm-hl-head">
                        <Utensils size={18} className="pdm-hl-ico" />
                        <span>Cutlery Set Line-Up</span>
                      </div>
                      <div className="pdm-lineup-scroll">
                        <table className="pdm-lineup-table">
                          <thead>
                            <tr>
                              <th scope="col">Spoon</th>
                              <th scope="col">Fork</th>
                              <th scope="col">Knife</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Array.from({ length: rowCount }, (_, idx) => (
                              <tr key={idx}>
                                <td>{spoons[idx] ?? '—'}</td>
                                <td>{forks[idx] ?? '—'}</td>
                                <td>{knives[idx] ?? '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

                {/* Brand Product Portfolio (formatted table with merged incomplete last row) */}
                {copyDetail?.portfolio && copyDetail.portfolio.length > 0 && (() => {
                  const items = copyDetail.portfolio;
                  const totalUnits = portfolioCols === 3 ? 6 : 2;
                  const rows: string[][] = [];
                  for (let i = 0; i < items.length; i += portfolioCols) {
                    rows.push(items.slice(i, i + portfolioCols));
                  }
                  return (
                    <div className="pdm-portfolio-section">
                      <div className="pdm-hl-head">
                        <Package size={18} className="pdm-hl-ico" />
                        <span>{product.brands[0] ? `${product.brands[0]} Product Portfolio` : 'Product Portfolio'}</span>
                      </div>
                      <div className="pdm-portfolio-table-wrap">
                        <table className="pdm-portfolio-table">
                          <colgroup>
                            {Array.from({ length: totalUnits }, (_, idx) => (
                              <col key={idx} style={{ width: `${100 / totalUnits}%` }} />
                            ))}
                          </colgroup>
                          <tbody>
                            {rows.map((rowItems, rowIdx) => {
                              const span = totalUnits / rowItems.length;
                              return (
                                <tr key={rowIdx}>
                                  {rowItems.map((item) => (
                                    <td key={item} colSpan={span}>
                                      {item}
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

              </>
            )}
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="pdm-footer">
          <div className="pdm-footer-left">
            <span className="pdm-footer-support-text">
              Institutional supply or custom sizes? Call{' '}
              <a href={`tel:${CONTACT_INFO.mobiles[0].replace(/\s+/g, '')}`}>
                {CONTACT_INFO.mobiles[0]}
              </a>
            </span>
          </div>
          <div className="pdm-footer-right">
            <OriginButton
              type="button"
              className="pdm-btn-catalog"
              fillColor="var(--color-accent-red, #dc2626)"
              onClick={onClose}
            >
              {backButtonLabel}
            </OriginButton>
            {brochure && (
              <button
                type="button"
                className="pdm-btn-viewpdf"
                onClick={() => setCatalogueOpen(true)}
                title="View and search brand catalogue (PDF)"
              >
                <FileText size={16} />
                <span>Product Catalogue</span>
              </button>
            )}
            <button
              type="button"
              className="pdm-btn-quote"
              onClick={() => onInquire(product.title)}
            >
              <span>Request Quote</span>
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {catalogueOpen && Boolean(brochure) && (
        <Suspense fallback={null}>
          <CatalogueViewerModal
            isOpen={catalogueOpen}
            url={brochure}
            title={`${product.brands[0] || product.title} — Product Catalogue`}
            onClose={() => setCatalogueOpen(false)}
          />
        </Suspense>
      )}
      {lightboxOpen && (
        <Suspense fallback={null}>
          <ImageLightboxModal
            isOpen={lightboxOpen}
            images={gallery}
            activeIndex={activeImageIndex}
            title={product.title}
            onIndexChange={setActiveImageIndex}
            onClose={() => setLightboxOpen(false)}
          />
        </Suspense>
      )}

      <style>{`
        .pdm-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(4px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: pdmFadeIn 0.2s ease-out;
        }

        @keyframes pdmFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .pdm-dialog {
          background: #ffffff;
          border-radius: 16px;
          width: 96vw;
          max-width: 1360px;
          max-height: 92vh;
          max-height: 92dvh;
          display: flex;
          flex-direction: column;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          overflow: hidden;
          animation: pdmScaleUp 0.22s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes pdmScaleUp {
          from { opacity: 0; transform: scale(0.97) translateY(6px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        /* Top Header */
        .pdm-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          border-bottom: 1px solid #f1f5f9;
        }

        .pdm-breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 15px;
        }

        .pdm-crumb-category {
          color: #dc2626;
          font-weight: 600;
        }

        .pdm-crumb-sep {
          color: #94a3b8;
          font-size: 13px;
        }

        .pdm-crumb-code {
          color: #64748b;
          font-weight: 500;
        }

        .pdm-close-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: #f1f5f9;
          color: #475569;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .pdm-close-btn:hover {
          background: #e2e8f0;
          color: #0f172a;
        }

        /* Modal Body */
        .pdm-body {
          flex: 1;
          overflow-y: auto;
          padding: 28px 34px;
          display: grid;
          grid-template-columns: minmax(560px, 640px) 1fr;
          gap: 36px;
          align-items: start;
        }

        /* Custom Scrollbar for Modal Body */
        .pdm-body::-webkit-scrollbar {
          width: 6px;
        }
        .pdm-body::-webkit-scrollbar-track {
          background: #f8fafc;
        }
        .pdm-body::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }

        /* Left Column */
        .pdm-left-col {
          display: flex;
          flex-direction: column;
          gap: 14px;
          position: sticky;
          top: 0;
          align-self: start;
        }

        .pdm-main-img-card {
          width: 100%;
          height: 520px;
          min-height: 460px;
          border-radius: 14px;
          overflow: hidden;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 0;
          cursor: zoom-in;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.36s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease;
          will-change: transform;
        }

        .pdm-zoom-hint {
          position: absolute;
          right: 12px;
          bottom: 12px;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 11px;
          border-radius: 9999px;
          background: rgba(15, 23, 42, 0.78);
          color: #ffffff;
          font-family: var(--font-body);
          font-size: 12.5px;
          font-weight: 600;
          backdrop-filter: blur(6px);
          border: 1px solid rgba(255, 255, 255, 0.18);
          transition: background-color 0.2s ease, transform 0.2s ease;
          pointer-events: none;
        }

        @media (hover: hover) and (pointer: fine) {
          .pdm-main-img-card:hover .pdm-zoom-hint {
            background: rgba(2, 52, 141, 0.92);
            transform: scale(1.04);
          }
        }

        .pdm-main-img-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, transparent 25%, rgba(255, 255, 255, 0.28) 50%, transparent 75%);
          transform: translateX(-120%);
          transition: transform 0.68s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }

        .pdm-main-img {
          width: 100%;
          height: 100%;
          display: block;
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .pdm-main-img--cover {
          object-fit: cover;
          object-position: center;
          padding: 0;
        }

        @media (hover: hover) and (pointer: fine) {
          .pdm-main-img-card:hover {
            transform: scale(1.03);
            border-color: #93c5fd;
            box-shadow: 0 22px 44px -12px rgba(2, 52, 141, 0.22), 0 8px 20px rgba(15, 28, 45, 0.08);
          }

          .pdm-main-img-card:hover::after {
            transform: translateX(120%);
          }

          .pdm-main-img-card:hover .pdm-main-img {
            transform: scale(1.06);
          }
        }

        .pdm-thumbs-row {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .pdm-thumb-btn {
          flex: 1 1 96px;
          height: 94px;
          border-radius: 10px;
          overflow: hidden;
          padding: 0;
          background: #f8fafc;
          border: 2px solid transparent;
          cursor: pointer;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .pdm-thumb-btn img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        @media (hover: hover) and (pointer: fine) {
          .pdm-thumb-btn:hover {
            transform: translateY(-2px) scale(1.04);
            border-color: #cbd5e1;
            box-shadow: 0 8px 18px -6px rgba(15, 28, 45, 0.16);
          }

          .pdm-thumb-btn:hover img {
            transform: scale(1.06);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pdm-main-img-card,
          .pdm-main-img-card::after,
          .pdm-main-img,
          .pdm-thumb-btn,
          .pdm-thumb-btn img {
            transition: none;
          }
          .pdm-main-img-card:hover,
          .pdm-main-img-card:hover::after,
          .pdm-main-img-card:hover .pdm-main-img,
          .pdm-thumb-btn:hover,
          .pdm-thumb-btn:hover img {
            transform: none;
          }
        }

        .pdm-thumb-btn.active {
          border-color: #dc2626;
          box-shadow: 0 0 0 1px #dc2626;
        }

        /* Right Column */
        .pdm-right-col {
          display: flex;
          flex-direction: column;
        }

        .pdm-title {
          font-size: 29px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 6px 0;
          letter-spacing: -0.02em;
          line-height: 1.2;
        }

        .pdm-tagline {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-size: 16px;
          color: #64748b;
          line-height: 1.5;
          margin: 0 0 16px 0;
        }

        .pdm-tagline-star {
          margin-top: 5px;
        }

        /* Brand Pills */
        .pdm-brand-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 18px;
        }

        .pdm-brand-pill {
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.01em;
          padding: 5px 14px;
          border-radius: 999px;
        }

        /* Product Highlights */
        .pdm-highlights-section {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .pdm-hl-head {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #0f172a;
          font-size: 16.5px;
          font-weight: 700;
        }

        .pdm-hl-ico {
          color: #dc2626;
        }

        .pdm-hl-table {
          display: flex;
          flex-direction: column;
        }

        .pdm-hl-row {
          display: flex;
          align-items: baseline;
          padding: 7px 0;
          border-bottom: 1px solid #f1f5f9;
        }

        .pdm-hl-row:last-child {
          border-bottom: none;
        }

        .hl-label {
          width: 150px;
          flex-shrink: 0;
          font-size: 15px;
          color: #64748b;
          font-weight: 500;
        }

        .hl-val {
          flex: 1;
          font-size: 15.5px;
          color: #0f172a;
          font-weight: 500;
          line-height: 1.45;
        }

        /* Cutlery Set Line-Up Table */
        .pdm-lineup-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 18px;
        }

        .pdm-lineup-scroll {
          width: 100%;
          overflow-x: auto;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: #ffffff;
        }

        .pdm-lineup-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14.5px;
          text-align: left;
        }

        .pdm-lineup-table th {
          background: #f8fafc;
          color: #0f172a;
          font-weight: 700;
          font-size: 14px;
          padding: 10px 12px;
          border-bottom: 1px solid #e2e8f0;
          border-right: 1px solid #f1f5f9;
        }

        .pdm-lineup-table th:last-child {
          border-right: none;
        }

        .pdm-lineup-table td {
          padding: 8px 12px;
          color: #334155;
          font-weight: 500;
          border-bottom: 1px solid #f1f5f9;
          border-right: 1px solid #f1f5f9;
          vertical-align: top;
          line-height: 1.4;
        }

        .pdm-lineup-table td:last-child {
          border-right: none;
        }

        .pdm-lineup-table tbody tr:last-child td {
          border-bottom: none;
        }

        .pdm-lineup-table tbody tr:nth-child(even) {
          background: #fafbfc;
        }

        /* Brand Product Portfolio Table */
        .pdm-portfolio-section {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 18px;
        }

        .pdm-portfolio-table-wrap {
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
          background: #ffffff;
        }

        .pdm-portfolio-table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          text-align: left;
        }

        .pdm-portfolio-table td {
          padding: 11px 14px;
          font-size: 14px;
          font-weight: 500;
          color: #1e293b;
          line-height: 1.4;
          vertical-align: middle;
          border-bottom: 1px solid #eef2f6;
          border-right: 1px solid #eef2f6;
          word-break: break-word;
          transition: background-color 0.15s ease;
        }

        .pdm-portfolio-table td:last-child {
          border-right: none;
        }

        .pdm-portfolio-table tbody tr:last-child td {
          border-bottom: none;
        }

        .pdm-portfolio-table tbody tr:nth-child(even) {
          background: #f8fafc;
        }

        .pdm-portfolio-table td:hover {
          background: #eff6ff;
          color: #02348d;
        }

        /* Modal Footer */
        .pdm-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 24px;
          border-top: 1px solid #f1f5f9;
          background: #ffffff;
        }

        .pdm-footer-left:empty {
          display: none;
        }

        .pdm-footer-support-text {
          font-size: 13.5px;
          color: #64748b;
          font-weight: 500;
        }

        .pdm-footer-support-text a {
          color: #02348d;
          font-weight: 700;
          text-decoration: none;
        }

        .pdm-footer-support-text a:hover {
          text-decoration: underline;
        }

        .pdm-btn-viewpdf {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #ffffff;
          border: 1.5px solid #1d4ed8;
          border-radius: 8px;
          padding: 9px 16px;
          font-size: 14.5px;
          font-weight: 700;
          color: #1d4ed8;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.15s ease;
        }

        .pdm-btn-viewpdf:hover {
          background: #eff6ff;
          border-color: #1e40af;
          color: #1e40af;
        }

        .pdm-footer-right {
          display: flex;
          align-items: center;
          gap: 18px;
          margin-left: auto;
        }

        .pdm-btn-catalog {
          background: #ffffff;
          border: 1.5px solid #cbd5e1;
          border-radius: 8px;
          color: #475569;
          font-size: 14.5px;
          font-weight: 600;
          padding: 9px 16px;
          transition: color 0.3s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .pdm-btn-catalog:hover,
        .pdm-btn-catalog.is-filled {
          color: #ffffff;
          border-color: var(--color-accent-red, #dc2626);
        }

        .pdm-btn-quote {
          display: flex;
          align-items: center;
          gap: 9px;
          background: #02348d;
          color: #ffffff;
          border: none;
          border-radius: 10px;
          padding: 12px 26px;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.15s ease;
          box-shadow: 0 4px 14px rgba(2, 52, 141, 0.3);
        }

        /* Linen write-up (generic range: no catalogue) */
        .pdm-writeup-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .pdm-writeup-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .pdm-writeup-list li {
          position: relative;
          padding-left: 24px;
          font-size: 15.5px;
          line-height: 1.55;
          color: #334155;
        }

        .pdm-writeup-list li::before {
          content: '';
          position: absolute;
          left: 4px;
          top: 8px;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #dc2626;
        }

        .pdm-writeup-note {
          margin-top: 4px;
          padding: 12px 14px;
          border-radius: 10px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          font-size: 14px;
          line-height: 1.5;
          color: #64748b;
        }

        .pdm-btn-quote:hover {
          background: #012463;
          box-shadow: 0 6px 18px rgba(2, 52, 141, 0.4);
        }

        /* Responsive */
        @media (min-width: 861px) and (max-width: 1160px) {
          .pdm-body {
            grid-template-columns: 460px 1fr;
            gap: 24px;
            padding: 22px;
          }

          .pdm-main-img-card {
            height: 420px;
          }
        }

        @media (max-width: 860px) {
          .pdm-backdrop {
            padding: 12px;
          }

          .pdm-dialog {
            max-height: 94vh;
            max-height: 94dvh;
            width: 100%;
          }

          .pdm-header {
            padding: 12px 16px;
          }

          .pdm-close-btn {
            width: 44px;
            height: 44px;
          }

          .pdm-body {
            grid-template-columns: 1fr;
            gap: 20px;
            padding: 18px;
            -webkit-overflow-scrolling: touch;
          }

          .pdm-left-col {
            position: static;
          }

          .pdm-main-img-card {
            height: 250px;
            min-height: unset;
            flex: initial;
          }

          .pdm-thumbs-row {
            justify-content: center;
          }

          .pdm-thumb-btn {
            max-width: 100px;
          }

          .pdm-footer {
            flex-direction: column;
            gap: 10px;
            padding: 12px 16px calc(14px + env(safe-area-inset-bottom, 0px));
          }

          .pdm-footer-left,
          .pdm-footer-right {
            width: 100%;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 8px;
          }

          .pdm-btn-catalog,
          .pdm-btn-viewpdf,
          .pdm-btn-quote {
            min-height: 44px;
            justify-content: center;
          }

          .pdm-btn-viewpdf,
          .pdm-btn-quote {
            flex: 1;
          }
        }

        @media (max-width: 640px) {
          .pdm-backdrop {
            padding: 0;
          }

          .pdm-dialog {
            height: 100vh;
            height: 100dvh;
            max-height: 100dvh;
            border-radius: 0;
          }

          .pdm-title {
            font-size: 24px;
          }

          .pdm-btn-catalog {
            flex: 1 1 100%;
          }
        }
      `}</style>
    </div>
  );
};
