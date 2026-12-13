import React from 'react';
import { ArrowLeft, Compass, Home, Package, PhoneCall } from 'lucide-react';
import { CATEGORY_FILTERS } from '../data/siteData';

interface NotFoundPageProps {
  attemptedPath?: string;
  onNavigate: (tab: string, anchorId?: string, categoryOrSector?: string) => void;
  onOpenContact: () => void;
}

/** Branded 404 page with navigation recovery links to core routes and product categories. */
export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  attemptedPath,
  onNavigate,
  onOpenContact
}) => {
  const quickCategories = CATEGORY_FILTERS.slice(0, 4);

  return (
    <main id="main-content" className="nf-page">
      <div className="nf-card">
        <div className="nf-badge">
          <Compass size={15} aria-hidden="true" />
          <span>Error 404</span>
        </div>

        <h1 className="nf-title">We couldn&apos;t find that page.</h1>
        <p className="nf-desc">
          {attemptedPath && attemptedPath !== '/'
            ? `The path "${attemptedPath}" is unavailable or may have moved.`
            : 'The page you requested is unavailable or may have moved.'}{' '}
          Use one of the links below to jump back into our hospitality catalogue.
        </p>

        <div className="nf-actions">
          <button
            type="button"
            className="nf-btn-primary"
            onClick={() => onNavigate('home')}
          >
            <Home size={17} aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            className="nf-btn-accent"
            onClick={() => onNavigate('products')}
          >
            <Package size={17} aria-hidden="true" />
            <span>Browse Product Catalogue</span>
          </button>
          <button
            type="button"
            className="nf-btn-ghost"
            onClick={onOpenContact}
          >
            <PhoneCall size={16} aria-hidden="true" />
            <span>Contact Sales</span>
          </button>
        </div>

        <div className="nf-links-block">
          <p className="nf-links-label">Popular classifications</p>
          <div className="nf-category-pills">
            {quickCategories.map((category) => (
              <button
                key={category}
                type="button"
                className="nf-cat-pill"
                onClick={() => onNavigate('products', undefined, category)}
              >
                {category}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="nf-back-link"
            onClick={() => window.history.back()}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Go back to previous page</span>
          </button>
        </div>
      </div>

      <style>{`
        .nf-page {
          background: #f8fafc;
          min-height: 70vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 64px 24px 88px;
        }
        .nf-card {
          width: 100%;
          max-width: 720px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          padding: 48px 44px;
          box-shadow: 0 12px 32px rgba(15, 28, 45, 0.06);
        }
        .nf-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fca5a5;
          border-radius: 9999px;
          padding: 5px 14px;
          font-family: var(--font-body);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 18px;
        }
        .nf-title {
          font-family: var(--font-display, var(--font-heading));
          font-size: clamp(30px, 4vw, 42px);
          font-weight: 800;
          color: #0f1c2d;
          line-height: 1.15;
          letter-spacing: -0.02em;
          margin: 0 0 14px;
        }
        .nf-desc {
          font-family: var(--font-body);
          font-size: 16px;
          line-height: 1.6;
          color: #334155;
          margin: 0 0 28px;
          word-break: break-word;
        }
        .nf-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 32px;
        }
        .nf-btn-primary,
        .nf-btn-accent,
        .nf-btn-ghost {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-body);
          font-size: 15px;
          font-weight: 600;
          border-radius: 8px;
          padding: 12px 20px;
          transition: background-color var(--transition-fast), transform var(--transition-fast), border-color var(--transition-fast);
        }
        .nf-btn-primary {
          background: #02348d;
          color: #ffffff;
        }
        .nf-btn-primary:hover {
          background: #012463;
          transform: translateY(-1px);
        }
        .nf-btn-accent {
          background: #d91b2a;
          color: #ffffff;
        }
        .nf-btn-accent:hover {
          background: #b81522;
          transform: translateY(-1px);
        }
        .nf-btn-ghost {
          background: #f1f5f9;
          color: #0f1c2d;
          border: 1px solid #cbd5e1;
        }
        .nf-btn-ghost:hover {
          background: #e2e8f0;
        }
        .nf-links-block {
          border-top: 1px solid #e2e8f0;
          padding-top: 22px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .nf-links-label {
          font-family: var(--font-body);
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #475569;
          margin: 0;
        }
        .nf-category-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .nf-cat-pill {
          background: #eff6ff;
          color: #1e40af;
          border: 1px solid #bfdbfe;
          border-radius: 9999px;
          padding: 6px 14px;
          font-family: var(--font-body);
          font-size: 13px;
          font-weight: 600;
          transition: background-color var(--transition-fast), border-color var(--transition-fast);
        }
        .nf-cat-pill:hover {
          background: #dbeafe;
          border-color: #93c5fd;
        }
        .nf-back-link {
          align-self: flex-start;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: var(--font-body);
          font-size: 14px;
          font-weight: 600;
          color: #475569;
          margin-top: 4px;
        }
        .nf-back-link:hover {
          color: #02348d;
        }
        @media (max-width: 600px) {
          .nf-card {
            padding: 32px 22px;
          }
          .nf-actions {
            flex-direction: column;
          }
          .nf-btn-primary,
          .nf-btn-accent,
          .nf-btn-ghost {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </main>
  );
};
