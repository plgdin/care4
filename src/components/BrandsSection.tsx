import React from 'react';
import { ArrowRight } from 'lucide-react';
import { BRANDS_ROWS } from '../data/siteData';

interface BrandsSectionProps {
  onViewAllBrands?: () => void;
}

const OPTIMIZED_BRAND_LOGOS = new Set([
  'dinewell_logo_clean.webp',
  'bharath_potteries_logo_clean.webp',
  'milton_logo_clean.webp',
  'fresh_n_fine_clean.webp',
  'sac_chemicals_logo_clean.webp',
  'conta_logo_clean.webp',
  'kimberly_clark_logo_clean.webp',
  '3m_logo_clean.webp'
]);

function brandLogoSrc(url: string): string {
  const fn = url.split('/').pop() ?? '';
  return url.includes('/care4-media/media/') && OPTIMIZED_BRAND_LOGOS.has(fn)
    ? `/images/opt/brand-${fn}`
    : url;
}

export const BrandsSection: React.FC<BrandsSectionProps> = ({ onViewAllBrands }) => {
  return (
    <section className="brands-section" id="brands-section">
      <div className="brands-container">
        {/* Section Header */}
        <div className="brands-header">
          <div className="header-left">
            <div className="section-eyebrow">
              <span className="section-eyebrow-line" />
              <span>PREFERRED BRANDS</span>
            </div>
            <h2 className="brands-title">
              The brands behind great hospitality.
            </h2>
          </div>
        </div>

        {/* Brand Grid Container */}
        <div className="brands-grid-wrapper">
          {BRANDS_ROWS.map((row, rowIndex) => (
            <React.Fragment key={`brand-row-${rowIndex}`}>
              {rowIndex > 0 && <div className="brand-horizontal-divider" />}
              <div className="brands-row">
                {row.map((brand, i) => (
                  <React.Fragment key={brand.name}>
                    <div
                      className={`brand-logo-cell${row.length % 2 === 1 && i === row.length - 1 ? ' is-row-odd-last' : ''}`}
                    >
                      <img
                        src={brandLogoSrc(brand.logo)}
                        alt={brand.name}
                        className="brand-logo-img"
                        width={135}
                        height={40}
                        loading="lazy"
                        decoding="async"
                        style={brand.scale ? { transform: `scale(${brand.scale})`, transformOrigin: 'center center' } : undefined}
                      />
                    </div>
                    {i < row.length - 1 && <div className="brand-vertical-divider" />}
                  </React.Fragment>
                ))}
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* Brand Section Footer Note (moved below logos) */}
        <div className="brands-footer">
          <p className="brands-desc">
            We use well-known and reliable brands in our supply solutions, so you get quality products that perform.
          </p>
          {onViewAllBrands && (
            <button className="action-link" onClick={onViewAllBrands}>
              <span>View all brands</span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>

      <style>{`
        .brands-section {
          background-color: #ffffff;
          padding: 88px 0;
        }
        .brands-container {
          width: 100%;
          max-width: var(--container-max-width);
          margin: 0 auto;
          padding: 0 48px;
        }
        .brands-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 48px;
          margin-bottom: 48px;
        }
        .header-left {
          max-width: 720px;
        }
        .brands-title {
          font-family: var(--font-heading);
          font-size: 50px;
          font-weight: 700;
          color: var(--color-navy-dark);
          line-height: 1.15;
          letter-spacing: -0.015em;
        }
        .brands-footer {
          margin-top: 36px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 32px;
        }
        .brands-desc {
          font-family: var(--font-body);
          font-size: 18px;
          line-height: 1.6;
          color: var(--color-text-body);
          max-width: 680px;
        }
        .action-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-body);
          font-size: 17px;
          font-weight: 600;
          color: var(--color-navy-dark);
          white-space: nowrap;
          transition: color var(--transition-fast), transform var(--transition-fast);
        }
        .action-link:hover {
          color: var(--color-accent-red);
          transform: translateX(4px);
        }
        .brands-grid-wrapper {
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          overflow: hidden;
          background: #ffffff;
        }
        .brands-row {
          display: flex;
          align-items: center;
          justify-content: space-around;
        }
        .brand-logo-cell {
          flex: 1;
          height: 96px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 20px;
          transition: transform var(--transition-fast), filter var(--transition-fast);
        }
        .brand-logo-cell:hover {
          transform: scale(1.04);
        }
        .brand-logo-img {
          max-height: 40px;
          max-width: 135px;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
          transition: transform var(--transition-fast);
        }
        .brand-logo-cell:hover .brand-logo-img {
          transform: scale(1.06);
        }
        .brand-vertical-divider {
          width: 1px;
          height: 50px;
          background-color: var(--color-border-dark);
          opacity: 0.5;
        }
        .brand-horizontal-divider {
          width: 100%;
          height: 1px;
          background-color: var(--color-border);
        }
        @media (max-width: 992px) {
          .brands-header {
            margin-bottom: 36px;
          }
          .brands-footer {
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
          }
          .brands-row {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
          }
          .brand-vertical-divider,
          .brand-horizontal-divider {
            display: none;
          }
          .brand-logo-cell {
            border-bottom: 1px solid var(--color-border);
            border-right: 1px solid var(--color-border);
          }
        }
        @media (max-width: 600px) {
          .brands-section {
            padding: 60px 0;
          }
          .brands-container {
            padding: 0 20px;
          }
          .brands-row {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .brand-logo-cell {
            height: 76px;
            padding: 10px 10px;
          }
          .brand-logo-img {
            max-width: 85%;
            max-height: 32px;
          }
          .brands-title {
            font-size: 28px;
          }
        }
      `}</style>
    </section>
  );
};
