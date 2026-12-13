import React from 'react';
import { ArrowRight, MapPin, Mail, Phone, Smartphone } from 'lucide-react';
import { CATEGORY_FILTERS, CONTACT_INFO } from '../data/siteData';

interface FooterProps {
  onNavigate: (tab: string, anchorId?: string, categoryOrSector?: string) => void;
  onOpenQuote: () => void;
  onOpenContact?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenQuote, onOpenContact }) => {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        {/* Top Call to Action Box */}
        <div className="footer-cta-card">
          <div className="cta-content">
            <div className="section-eyebrow">
              <span className="section-eyebrow-line" />
              <span>LET'S WORK TOGETHER</span>
            </div>
            <h2 className="cta-headline">
              Ready to elevate your hospitality experience?
            </h2>
            <p className="cta-subhead">
              Tell us what you need — we'll help you find the right products at the best value.
            </p>
          </div>

          <div className="cta-buttons">
            <button className="btn-cta-quote" onClick={onOpenQuote}>
              <span>Get a Quote</span>
              <ArrowRight size={15} />
            </button>
            <button 
              className="btn-cta-contact" 
              onClick={onOpenContact ? onOpenContact : () => onNavigate('contact')}
            >
              <span>Contact Us</span>
            </button>
          </div>
        </div>

        {/* Links & Brand Section */}
        <div className="footer-nav-grid">
          {/* Col 1: Logo & Mission */}
          <div className="footer-col col-brand">
            <div className="footer-brand-header">
              <img 
                src="https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/care4_logo.webp"
                alt="Care4 Associates"
                className="footer-brand-logo-img" 
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="footer-contact-info-block">
              <div className="footer-info-row footer-addr-row">
                <MapPin size={16} className="footer-row-icon" />
                <p className="footer-addr-text">
                  <strong>{CONTACT_INFO.company}</strong><br />
                  {CONTACT_INFO.addressLine1}<br />
                  {CONTACT_INFO.addressLine2}<br />
                  {CONTACT_INFO.addressLine3}
                </p>
              </div>

              <div className="footer-info-row">
                <Mail size={15} className="footer-row-icon" />
                <p className="footer-tel-text">
                  {CONTACT_INFO.emails.map((email, idx) => (
                    <React.Fragment key={idx}>
                      <a href={`mailto:${email}`}>{email}</a>
                      {idx < CONTACT_INFO.emails.length - 1 && <span className="footer-sep"> | </span>}
                    </React.Fragment>
                  ))}
                </p>
              </div>

              <div className="footer-info-row">
                <Phone size={15} className="footer-row-icon" />
                <p className="footer-tel-text">
                  {CONTACT_INFO.landlines.map((landline, idx) => (
                    <React.Fragment key={idx}>
                      <a href={`tel:${landline.replace(/\s+/g, '')}`}>{landline}</a>
                      {idx < CONTACT_INFO.landlines.length - 1 && <span className="footer-sep"> | </span>}
                    </React.Fragment>
                  ))}
                </p>
              </div>

              <div className="footer-info-row">
                <Smartphone size={15} className="footer-row-icon" />
                <p className="footer-tel-text">
                  {CONTACT_INFO.mobiles.map((mob, idx) => (
                    <React.Fragment key={idx}>
                      <a href={`tel:${mob.replace(/\s+/g, '')}`}>{mob}</a>
                      {idx < CONTACT_INFO.mobiles.length - 1 && <span className="footer-sep"> | </span>}
                    </React.Fragment>
                  ))}
                </p>
              </div>

              <div className="footer-info-row">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="#d91b2a" className="footer-row-icon" aria-hidden="true">
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.641-3.094-1.344-5.109-4.469-5.266-4.672-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391.203 0 .406.016.578.016.188 0 .438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.328-.141.641.172.313.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.266.688-.156.281.109 1.781.844 2.094 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z"/>
                </svg>
                <p className="footer-tel-text">
                  <a href={CONTACT_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer">
                    WhatsApp: {CONTACT_INFO.whatsapp}
                  </a>
                </p>
              </div>

              <div className="footer-map-action">
                <a 
                  href={CONTACT_INFO.mapDirectionsUrl} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="footer-map-btn"
                >
                  <MapPin size={13} />
                  <span>Google Maps Location</span>
                </a>
              </div>
            </div>
            <div className="footer-socials">
              <button
                type="button"
                aria-label="LinkedIn"
                className="social-icon-btn"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76c-.97 0-1.75-.79-1.75-1.76s.78-1.76 1.75-1.76 1.75.79 1.75 1.76-.78 1.76-1.75 1.76m1.4 9.74v-8.37H5.06v8.37h2.8z"/>
                </svg>
              </button>
              <button
                type="button"
                aria-label="Facebook"
                className="social-icon-btn"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z"/>
                </svg>
              </button>
              <button
                type="button"
                aria-label="Instagram"
                className="social-icon-btn"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a3.999 3.999 0 1 1 0-7.998 3.999 3.999 0 0 1 0 7.998zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="footer-col">
            <h3 className="footer-col-title">Quick Links</h3>
            <ul className="footer-links-list">
              <li><a href="/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }}>Home</a></li>
              <li><a href="/products/" onClick={(e) => { e.preventDefault(); onNavigate('products'); }}>Product Catalogue</a></li>
              <li><a href="/#categories-section" onClick={(e) => { e.preventDefault(); onNavigate('home', 'categories-section'); }}>Industries</a></li>
              <li><a href="/about/" onClick={(e) => { e.preventDefault(); onNavigate('about'); }}>About Us</a></li>
              <li><button type="button" onClick={onOpenContact ? onOpenContact : () => onNavigate('contact')}>Contact Us</button></li>
            </ul>
          </div>

          {/* Col 3: Industries */}
          <div className="footer-col">
            <h3 className="footer-col-title">Industries</h3>
            <ul className="footer-links-list">
              <li><button onClick={() => onNavigate('products', undefined, 'Hotels')}>Hotels</button></li>
              <li><button onClick={() => onNavigate('products', undefined, 'Restaurants')}>Restaurants</button></li>
              <li><button onClick={() => onNavigate('products', undefined, 'Cafes')}>Cafes</button></li>
              <li><button onClick={() => onNavigate('products', undefined, 'Catering')}>Catering</button></li>
            </ul>
          </div>

          {/* Col 4: Products */}
          <div className="footer-col">
            <h3 className="footer-col-title">Products</h3>
            <ul className="footer-links-list">
              {CATEGORY_FILTERS.map(category => (
                <li key={category}>
                  <button onClick={() => onNavigate('products', undefined, category)}>
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 5: Exact Signature Hospitality refined logo */}
          <div className="footer-col col-motto">
            <div className="motto-box">
              <img 
                src="https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/hospitality_refined_clean.webp" 
                alt="Hospitality refined. A cleaner. Safer. Better tomorrow." 
                className="hospitality-refined-img"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom-bar">
          <p className="copyright-text">
            © 2026 Care4 Associates. All rights reserved.
          </p>
          <div className="legal-links">
            <a href="/privacy-policy/" onClick={(e) => { e.preventDefault(); onNavigate('privacy'); }}>Privacy Policy</a>
            <span className="legal-sep" aria-hidden="true">|</span>
            <a href="/terms/" onClick={(e) => { e.preventDefault(); onNavigate('terms'); }}>Terms</a>
            <span className="legal-sep" aria-hidden="true">|</span>
            <a href="/sitemap.xml">Sitemap</a>
          </div>
        </div>
      </div>

      <style>{`
        .site-footer {
          background-color: #fafaf9;
          border-top: 1px solid rgba(0, 0, 0, 0.06);
          padding: 40px 0 20px 0;
          position: relative;
        }
        .footer-container {
          width: 100%;
          max-width: var(--container-max-width);
          margin: 0 auto;
          padding: 0 48px;
        }
        .footer-cta-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 32px;
          padding-bottom: 26px;
          border-bottom: 1px solid #e5e7eb;
          margin-bottom: 28px;
        }
        .cta-content {
          max-width: 720px;
        }
        .footer-cta-card .section-eyebrow {
          margin-bottom: 8px;
          font-size: 11px;
          letter-spacing: 0.1em;
          color: var(--color-navy-dark);
        }
        .footer-cta-card .section-eyebrow-line {
          width: 22px;
          height: 2.5px;
        }
        .cta-headline {
          font-family: var(--font-heading);
          font-size: 42px;
          font-weight: 700;
          color: var(--color-navy-dark);
          line-height: 1.15;
          margin-bottom: 6px;
          letter-spacing: -0.01em;
        }
        .cta-subhead {
          font-family: var(--font-body);
          font-size: 17px;
          color: var(--color-text-body);
          line-height: 1.5;
        }
        .cta-buttons {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }
        .btn-cta-quote {
          background-color: var(--color-accent-red);
          color: #ffffff;
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 16px;
          padding: 12px 28px;
          border-radius: var(--radius-full);
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: background-color var(--transition-fast), transform var(--transition-fast);
        }
        .btn-cta-quote:hover {
          background-color: var(--color-accent-red-hover);
          transform: translateY(-1px);
        }
        .btn-cta-contact {
          background-color: transparent;
          color: var(--color-navy-dark);
          border: 1.5px solid var(--color-navy-dark);
          font-family: var(--font-body);
          font-weight: 600;
          font-size: 16px;
          padding: 12px 28px;
          border-radius: var(--radius-full);
          transition: background-color var(--transition-fast), color var(--transition-fast), transform var(--transition-fast);
        }
        .btn-cta-contact:hover {
          background-color: var(--color-navy-dark);
          color: #ffffff;
          transform: translateY(-1px);
        }
        .footer-nav-grid {
          display: grid;
          grid-template-columns: minmax(220px, 1.45fr) minmax(125px, 0.8fr) minmax(145px, 0.9fr) minmax(170px, 1.05fr) minmax(190px, 1.2fr);
          gap: clamp(20px, 2.2vw, 32px);
          padding-bottom: 28px;
          border-bottom: 1px solid #e5e7eb;
          align-items: flex-start;
        }
        .footer-brand-header {
          display: flex;
          align-items: center;
          margin-bottom: 12px;
        }
        .footer-brand-logo-img {
          height: 56px;
          width: auto;
          object-fit: contain;
        }
        .footer-tagline {
          font-family: var(--font-body);
          font-size: 15px;
          line-height: 1.5;
          color: var(--color-text-body);
          margin-bottom: 14px;
          max-width: 260px;
        }
        .footer-contact-info-block {
          margin-bottom: 16px;
          font-family: var(--font-body);
          font-size: 13px;
          line-height: 1.5;
          color: var(--color-navy-dark);
        }
        .footer-info-row {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-bottom: 8px;
        }
        .footer-row-icon {
          color: var(--color-accent-red);
          flex-shrink: 0;
          margin-top: 3px;
        }
        .footer-addr-row {
          margin-bottom: 10px;
        }
        .footer-addr-text {
          margin: 0;
          color: #334155;
          font-size: 12.5px;
          line-height: 1.45;
        }
        .footer-addr-text strong {
          color: var(--color-navy-dark);
          font-weight: 700;
        }
        .footer-tel-text {
          margin: 0;
          color: #334155;
          font-size: 12.5px;
          line-height: 1.45;
        }
        .footer-tel-text a {
          color: var(--color-primary);
          text-decoration: none;
          font-weight: 600;
          white-space: nowrap;
        }
        .footer-tel-text a:hover {
          text-decoration: underline;
        }
        .footer-sep {
          color: #94a3b8;
          margin: 0 4px;
        }
        .footer-map-action {
          margin-top: 10px;
          margin-bottom: 12px;
        }
        .footer-map-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 12px;
          background: #eff6ff;
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
          border-radius: var(--radius-sm);
          font-size: 12px;
          font-weight: 600;
          text-decoration: none;
          transition: all var(--transition-fast);
        }
        .footer-map-btn:hover {
          background: #dbeafe;
          color: #1e40af;
          border-color: #93c5fd;
        }
        .footer-socials {
          display: flex;
          gap: 10px;
        }
        .social-icon-btn {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          border: 1px solid #d1d5db;
          background: transparent;
          padding: 0;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-navy-dark);
          transition: all var(--transition-fast);
        }
        .social-icon-btn:hover {
          background-color: var(--color-accent-red);
          color: #ffffff;
          border-color: var(--color-accent-red);
        }
        .footer-col-title {
          font-family: var(--font-body);
          font-size: 16.5px;
          font-weight: 700;
          color: var(--color-navy-dark);
          margin-bottom: 12px;
        }
        .footer-links-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .footer-links-list button,
        .footer-links-list a {
          font-family: var(--font-body);
          font-size: 15px;
          color: #64748b;
          text-align: left;
          transition: color var(--transition-fast);
          padding: 0;
          line-height: 1.4;
          text-decoration: none;
        }
        .footer-links-list button:hover,
        .footer-links-list a:hover {
          color: var(--color-accent-red);
        }
        .col-motto {
          display: flex;
          justify-content: flex-end;
        }
        .motto-box {
          border-left: 1px solid #e5e7eb;
          padding-left: 24px;
          display: flex;
          align-items: center;
        }
        .hospitality-refined-img {
          width: 100%;
          max-width: 250px;
          height: auto;
          display: block;
          object-fit: contain;
        }
        .footer-bottom-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 16px;
          padding-bottom: 6px;
          font-family: var(--font-body);
          font-size: 14px;
          color: #64748b;
        }
        .legal-links {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .legal-links a {
          color: #64748b;
          transition: color var(--transition-fast);
        }
        .legal-links a:hover {
          color: var(--color-accent-red);
        }
        .legal-sep {
          color: #cbd5e1;
        }
        @media (max-width: 1024px) {
          .footer-cta-card {
            flex-direction: column;
            align-items: flex-start;
            gap: 20px;
          }
          .footer-nav-grid {
            grid-template-columns: 1fr 1fr;
            gap: 28px;
          }
          .motto-box {
            border-left: none;
            padding-left: 0;
          }
        }
        @media (max-width: 600px) {
          .site-footer {
            padding: 32px 0 16px 0;
          }
          .footer-container {
            padding: 0 20px;
          }
          .footer-nav-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .footer-bottom-bar {
            flex-direction: column;
            gap: 12px;
            text-align: center;
          }
        }
      `}</style>
    </footer>
  );
};
