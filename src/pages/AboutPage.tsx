import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Truck,
  Users,
  Award,
  PackageCheck,
  Ruler,
  Headphones
} from 'lucide-react';
import {
  ABOUT_STATS,
  WHO_WE_SERVE,
  WHAT_WE_OFFER
} from '../data/siteData';

interface AboutPageProps {
  onOpenQuote: () => void;
}

const StatCountUp: React.FC<{ value: string; duration?: number }> = ({ value, duration = 1800 }) => {
  const [displayValue, setDisplayValue] = useState('0');
  const ref = useRef<HTMLSpanElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    const match = value.match(/^([^\d]*)(\d+)([^\d]*)$/);
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const prefix = match[1] || '';
    const target = parseInt(match[2], 10);
    const suffix = match[3] || '';

    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          let startTime: number | null = null;

          const step = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            // Ease-out cubic curve
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentNum = Math.floor(easeOut * target);

            setDisplayValue(`${prefix}${currentNum}${suffix}`);

            if (progress < 1) {
              requestAnimationFrame(step);
            } else {
              setDisplayValue(value);
            }
          };

          requestAnimationFrame(step);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [value, duration]);

  return <span ref={ref} className="stat-val">{displayValue}</span>;
};

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenQuote }) => {
  return (
    <main id="main-content" className="about-page">
      {/* Hero Banner Section */}
      <section className="about-hero-section">
        <div className="about-hero-bg-overlay" />
        <div className="about-hero-container">
          <h1 className="about-hero-title">About Us</h1>
          <div className="about-hero-bar" />
          <p className="about-hero-desc">
            Care4 Associates, India is a leading distributor of hospitality operating supplies, tableware and hygiene solutions serving hotels, restaurants, cafes and catering establishments across Kerala and beyond.
          </p>

          {/* Feature Badges */}
          <div className="about-feature-badges">
            <div className="feature-badge-pill">
              <Award size={18} className="badge-icon" />
              <span>Quality Products</span>
            </div>
            <div className="feature-badge-pill">
              <Truck size={18} className="badge-icon" />
              <span>Reliable Distribution</span>
            </div>
            <div className="feature-badge-pill">
              <Users size={18} className="badge-icon" />
              <span>Trusted Partnerships</span>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="our-story-section">
        <div className="our-story-container">
          {/* Left Column Text */}
          <div className="our-story-left">
            <div className="story-eyebrow-group">
              <span className="story-eyebrow-text">Our Story</span>
              <div className="story-eyebrow-bar" />
            </div>

            <h2 className="story-title">A Legacy of Trust and Service</h2>

            <p className="story-body">
              With years of experience in the distribution of hospitality essentials and operating supplies, Care4 Associates has grown to become a trusted partner for the hospitality industry. We are committed to delivering quality products, efficient supply chain solutions and exceptional service to hotels, restaurants, cafes, caterers and institutions across Kerala.
            </p>
          </div>

          {/* Right Column Image & Floating Stats */}
          <div className="our-story-right">
            <div className="story-image-card">
              <picture>
                <source media="(max-width: 640px)" srcSet="/images/opt/about_restaurant_setting-mobile.webp" width={640} height={480} />
                <img
                  src="/images/opt/about_restaurant_setting-desktop.webp"
                  alt="Hospitality Dining Experience"
                  className="story-img"
                  width={1000}
                  height={750}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              {/* Floating Stats Card matching Figma */}
              <div className="floating-stats-card">
                {ABOUT_STATS.map((stat, i) => (
                  <div key={i} className="stat-unit">
                    <StatCountUp value={stat.value} duration={1800} />
                    <span className="stat-lbl">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Serve Section */}
      <section className="who-we-serve-section">
        <div className="who-we-serve-container">
          <div className="serve-header">
            <div className="story-eyebrow-group">
              <span className="story-eyebrow-text">Who We Serve</span>
              <div className="story-eyebrow-bar" />
            </div>
            <h2 className="serve-title">Serving Every Corner of Hospitality</h2>
            <p className="serve-desc">
              We supply a comprehensive range of hospitality essentials, kitchen equipment and hygiene solutions to various segments of the hospitality industry.
            </p>
          </div>

          <div className="serve-cards-grid">
            {WHO_WE_SERVE.map((card, i) => (
              <div
                key={i}
                className="serve-card"
                role="button"
                tabIndex={0}
                aria-label={`Request quote for ${card.title}`}
                onClick={onOpenQuote}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenQuote();
                  }
                }}
              >
                <div className="serve-card-image-box">
                  <img src={card.image} alt={card.title} className="serve-card-img" loading="lazy" decoding="async" />
                  <div className="serve-card-img-overlay">
                    <h3 className="serve-card-big-title">{card.title}</h3>
                  </div>
                </div>
                <div className="serve-card-body">
                  <p className="serve-card-desc">{card.description}</p>
                  <div className="serve-card-btn">
                    <ArrowRight size={14} color="#ffffff" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What We Offer Section */}
      <section className="what-we-offer-section" id="what-we-offer">
        <div className="what-we-offer-container">
          <div className="offer-header">
            <div className="story-eyebrow-group">
              <span className="story-eyebrow-text">What We Offer</span>
              <div className="story-eyebrow-bar" />
            </div>
            <h2 className="offer-title">Comprehensive Solutions for Your Business</h2>
            <p className="offer-motto-quote">
              “We Don't Just Supply Equipment, We Build Kitchens that Perform.”
            </p>
            <p className="offer-desc">
              From a single teaspoon to a complete commercial kitchen, we deliver premium quality, bulk wholesale value, and end-to-end support across Kerala and neighbouring states.
            </p>
          </div>

          <div className="offer-cards-grid">
            {WHAT_WE_OFFER.map((item) => (
              <div key={item.number} className="offer-card">
                <div className="offer-card-top">
                  <span className="offer-check-mark">✓</span>
                  <span className="offer-number-doodle">{item.number}</span>
                </div>
                <div className="offer-card-content">
                  <h3 className="offer-card-title">{item.title}</h3>
                  <p className="offer-card-desc">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Featured Turnkey Kitchens & Consultation Banner */}
          <div className="offer-turnkey-feature">
            <div className="turnkey-feature-left">
              <h3 className="turnkey-title">
                We Don't Just Supply Equipment —{' '}
                <span className="turnkey-title-accent">We Build Kitchens that Perform.</span>
              </h3>
              <p className="turnkey-text">
                Planning a new hotel, resort, cloud kitchen, or restaurant? Through our{' '}
                <strong>Expert Consultation</strong>, our team helps you get layout planning, equipment sizing, and budgeting right — then delivers complete{' '}
                <strong>Project Supply</strong> from a single teaspoon to a full commercial kitchen, backed by dependable after-sales support.
              </p>
            </div>
            <div className="turnkey-feature-right">
              <div className="turnkey-mini-pillars">
                <div className="turnkey-pillar-item">
                  <div className="turnkey-pillar-icon turnkey-icon-blue">
                    <Ruler size={18} />
                  </div>
                  <div>
                    <strong>Expert Consultation</strong>
                    <span>Layout planning, equipment sizing &amp; budgeting</span>
                  </div>
                </div>
                <div className="turnkey-pillar-item">
                  <div className="turnkey-pillar-icon turnkey-icon-red">
                    <PackageCheck size={18} />
                  </div>
                  <div>
                    <strong>Complete Project Supply</strong>
                    <span>From a teaspoon to a full commercial kitchen</span>
                  </div>
                </div>
                <div className="turnkey-pillar-item">
                  <div className="turnkey-pillar-icon turnkey-icon-navy">
                    <Headphones size={18} />
                  </div>
                  <div>
                    <strong>Delivery &amp; Support</strong>
                    <span>Pan-Kerala logistics &amp; after-sales service</span>
                  </div>
                </div>
              </div>
              <button type="button" className="btn-turnkey-quote" onClick={onOpenQuote}>
                <span>Consult Our Kitchen Specialists</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .about-page {
          background-color: #ffffff;
        }
        /* Hero Banner */
        .about-hero-section {
          position: relative;
          display: flex;
          align-items: center;
          min-height: 476px;
          box-sizing: border-box;
          background-color: var(--color-navy-deep);
          background-image: url('https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/image__fine_dining__2ac60065.webp');
          background-size: cover;
          background-position: center;
          padding: 72px 0 44px 0;
          color: #ffffff;
        }
        .about-hero-bg-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(15, 28, 45, 0.94) 0%, rgba(15, 28, 45, 0.82) 100%);
        }
        .about-hero-container {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: var(--container-max-width);
          margin: 0 auto;
          padding: 0 48px;
        }
        .about-hero-title {
          font-family: var(--font-display);
          font-size: 72px;
          font-weight: 800;
          line-height: 1.08;
          letter-spacing: -0.02em;
          margin-bottom: 16px;
        }
        .about-hero-bar {
          width: 340px;
          max-width: 100%;
          height: 4px;
          background-color: var(--color-accent-red);
          border-radius: 2px;
          margin-bottom: 24px;
        }
        .about-hero-desc {
          font-family: var(--font-inter);
          font-size: 21px;
          line-height: 1.6;
          color: rgba(255, 255, 255, 0.85);
          max-width: 580px;
          margin-bottom: 32px;
          text-align: justify;
        }
        .about-feature-badges {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .feature-badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.12);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(255, 255, 255, 0.18);
          padding: 10px 20px;
          border-radius: var(--radius-full);
          font-family: var(--font-inter);
          font-weight: 600;
          font-size: 15.5px;
          color: #ffffff;
        }
        .badge-icon {
          color: var(--color-accent-red);
        }
        /* Our Story */
        .our-story-section {
          padding: 96px 0;
          background-color: #ffffff;
        }
        .our-story-container {
          width: 100%;
          max-width: var(--container-max-width);
          margin: 0 auto;
          padding: 0 48px;
          display: grid;
          grid-template-columns: 1fr 1.1fr;
          gap: 56px;
          align-items: center;
        }
        .story-eyebrow-group {
          display: inline-flex;
          flex-direction: column;
          margin-bottom: 16px;
        }
        .story-eyebrow-text {
          font-family: var(--font-inter);
          font-size: 13px;
          font-weight: 700;
          color: var(--color-red-alt);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .story-eyebrow-bar {
          width: 60px;
          height: 2px;
          background-color: var(--color-red-alt);
          margin-top: 4px;
        }
        .story-title {
          font-family: var(--font-inter);
          font-size: 46px;
          font-weight: 900;
          color: var(--color-navy-deep);
          line-height: 1.2;
          margin-bottom: 20px;
        }
        .story-body {
          font-family: var(--font-inter);
          font-size: 18px;
          line-height: 1.7;
          color: var(--color-text-body);
          margin-bottom: 32px;
          text-align: justify;
        }
        .our-story-right {
          position: relative;
        }
        .story-image-card {
          position: relative;
          width: 100%;
          border-radius: 16px;
          overflow: visible;
        }
        .story-img {
          width: 100%;
          height: 340px;
          object-fit: cover;
          border-radius: 16px;
          box-shadow: var(--shadow-card);
        }
        .floating-stats-card {
          position: absolute;
          bottom: -24px;
          left: 24px;
          background: #ffffff;
          padding: 20px 28px;
          border-radius: 12px;
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.12);
          display: flex;
          gap: 28px;
          border: 1px solid var(--color-border);
        }
        .stat-unit {
          display: flex;
          flex-direction: column;
        }
        .stat-val {
          font-family: var(--font-inter);
          font-size: 24px;
          font-weight: 900;
          color: var(--color-navy-deep);
          line-height: 1;
          font-variant-numeric: tabular-nums;
        }
        .stat-lbl {
          font-family: var(--font-inter);
          font-size: 11px;
          color: var(--color-text-muted);
          margin-top: 4px;
        }
        /* Who We Serve */
        .who-we-serve-section {
          background-color: #f5f5f5;
          padding: 96px 0;
        }
        .who-we-serve-container {
          width: 100%;
          max-width: var(--container-max-width);
          margin: 0 auto;
          padding: 0 48px;
        }
        .serve-header {
          max-width: 600px;
          margin-bottom: 48px;
        }
        .serve-title {
          font-family: var(--font-inter);
          font-size: 46px;
          font-weight: 900;
          color: var(--color-navy-deep);
          line-height: 1.2;
          margin-bottom: 12px;
        }
        .serve-desc {
          font-family: var(--font-inter);
          font-size: 18px;
          color: var(--color-text-body);
          text-align: justify;
        }
        .serve-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
        }
        .serve-card {
          background: #ffffff;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: var(--shadow-sm);
          transition: transform var(--transition-smooth), box-shadow var(--transition-smooth);
          cursor: pointer;
        }
        .serve-card:hover {
          transform: translateY(-6px);
          box-shadow: var(--shadow-hover);
        }
        .serve-card-image-box {
          position: relative;
          height: 200px;
          overflow: hidden;
        }
        .serve-card-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .serve-card:hover .serve-card-img {
          transform: scale(1.05);
        }
        .serve-card-img-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.65) 100%);
          display: flex;
          align-items: flex-end;
          padding: 20px;
        }
        .serve-card-big-title {
          font-family: var(--font-inter);
          font-size: 32px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.01em;
        }
        .serve-card-body {
          padding: 24px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 16px;
        }
        .serve-card-desc {
          font-family: var(--font-inter);
          font-size: 16px;
          line-height: 1.6;
          color: var(--color-text-body);
          text-align: justify;
        }
        .serve-card-btn {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--color-red-alt);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        /* What We Offer */
        .what-we-offer-section {
          padding: 96px 0;
          background-color: #ffffff;
        }
        .what-we-offer-container {
          width: 100%;
          max-width: var(--container-max-width);
          margin: 0 auto;
          padding: 0 48px;
        }
        .offer-header {
          max-width: 820px;
          margin-bottom: 48px;
        }
        .offer-title {
          font-family: var(--font-inter);
          font-size: 46px;
          font-weight: 900;
          color: var(--color-navy-deep);
          line-height: 1.2;
          margin-bottom: 12px;
        }
        .offer-motto-quote {
          font-family: var(--font-manrope), var(--font-inter), sans-serif;
          font-size: 20px;
          font-weight: 700;
          color: var(--color-red-alt);
          margin-bottom: 14px;
          letter-spacing: -0.01em;
        }
        .offer-desc {
          font-family: var(--font-inter);
          font-size: 18px;
          line-height: 1.6;
          color: var(--color-text-body);
          text-align: justify;
        }
        .offer-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 28px;
          margin-bottom: 48px;
        }
        .offer-card {
          background: #ffffff;
          border-left: 3.5px solid var(--color-red-alt);
          padding: 24px 24px 26px;
          border-radius: 6px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          box-shadow: 0 2px 14px rgba(0, 0, 0, 0.05);
          transition: transform var(--transition-fast), box-shadow var(--transition-fast), border-color var(--transition-fast);
          position: relative;
        }
        .offer-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.09);
        }
        .offer-card-top {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .offer-check-mark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: rgba(217, 27, 42, 0.1);
          color: var(--color-red-alt);
          font-weight: 800;
          font-size: 14px;
          flex-shrink: 0;
        }
        .offer-number-doodle {
          font-family: var(--font-doodle);
          font-size: 32px;
          font-weight: 700;
          color: #1e1e1e;
          line-height: 1;
        }
        .offer-card-content {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .offer-card-title {
          font-family: var(--font-inter);
          font-size: 18px;
          font-weight: 700;
          color: var(--color-navy-deep);
          line-height: 1.35;
        }
        .offer-card-desc {
          font-family: var(--font-inter);
          font-size: 15px;
          line-height: 1.6;
          color: var(--color-text-body);
          text-align: left;
        }

        /* Turnkey Feature Banner — Clean White Care4 Theme */
        .offer-turnkey-feature {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 20px;
          padding: 40px 44px;
          color: #0f1c2d;
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 36px;
          align-items: center;
          box-shadow: 0 10px 30px rgba(15, 28, 45, 0.06);
        }
        .turnkey-title {
          font-family: var(--font-heading), var(--font-inter), sans-serif;
          font-size: clamp(24px, 2.3vw, 32px);
          font-weight: 800;
          color: #0f1c2d;
          line-height: 1.22;
          margin-bottom: 16px;
          letter-spacing: -0.015em;
        }
        .turnkey-title-accent {
          color: var(--color-accent-red);
        }
        .turnkey-text {
          font-family: var(--font-inter);
          font-size: 16px;
          line-height: 1.65;
          color: #334155;
          margin: 0;
          text-align: left;
          max-width: 62ch;
        }
        .turnkey-text strong {
          color: #0f1c2d;
          font-weight: 700;
        }
        .turnkey-feature-right {
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 20px;
          padding-left: 36px;
          border-left: 1px solid #e2e8f0;
        }
        .turnkey-mini-pillars {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .turnkey-pillar-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .turnkey-pillar-item strong {
          display: block;
          font-family: var(--font-inter);
          font-size: 14.5px;
          font-weight: 700;
          color: #0f1c2d;
          line-height: 1.25;
        }
        .turnkey-pillar-item span {
          display: block;
          font-family: var(--font-inter);
          font-size: 13px;
          color: #475569;
          line-height: 1.4;
        }
        .turnkey-pillar-icon {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .turnkey-icon-blue {
          background: #eff6ff;
          color: var(--color-primary);
          border: 1px solid #bfdbfe;
        }
        .turnkey-icon-red {
          background: var(--color-red-badge-bg);
          color: var(--color-accent-red);
          border: 1px solid #fca5a5;
        }
        .turnkey-icon-navy {
          background: #f1f5f9;
          color: var(--color-navy-dark);
          border: 1px solid #cbd5e1;
        }
        .btn-turnkey-quote {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          background: var(--color-accent-red);
          color: #ffffff;
          font-family: var(--font-inter);
          font-weight: 700;
          font-size: 15.5px;
          padding: 14px 26px;
          border-radius: var(--radius-full);
          transition: background-color var(--transition-fast), transform var(--transition-fast), box-shadow var(--transition-fast);
          box-shadow: 0 4px 16px rgba(217, 27, 42, 0.28);
          cursor: pointer;
          white-space: nowrap;
          border: none;
        }
        .btn-turnkey-quote:hover {
          background-color: var(--color-accent-red-hover);
          transform: translateY(-2px);
          box-shadow: 0 6px 22px rgba(217, 27, 42, 0.38);
        }

        @media (max-width: 992px) {
          .our-story-container {
            grid-template-columns: 1fr;
          }
          .serve-cards-grid, .offer-cards-grid {
            grid-template-columns: 1fr;
          }
          .offer-turnkey-feature {
            grid-template-columns: 1fr;
            padding: 32px 28px;
            gap: 24px;
          }
          .turnkey-feature-right {
            justify-content: flex-start;
            border-left: none;
            padding-left: 0;
            border-top: 1px solid #e2e8f0;
            padding-top: 24px;
          }
        }
        @media (max-width: 600px) {
          .about-hero-section {
            min-height: 0;
            padding: 48px 0 28px 0;
          }
          .about-hero-container, .our-story-container, .who-we-serve-container, .what-we-offer-container {
            padding: 0 20px;
          }
          .about-hero-title {
            font-size: 42px;
          }
          .about-hero-bar {
            width: 220px;
            margin-bottom: 18px;
          }
          .about-hero-desc {
            font-size: 16px;
            margin-bottom: 24px;
          }
        }
      `}</style>
    </main>
  );
};
