import React, { useState, useMemo, useEffect, useLayoutEffect, useRef, useCallback, Suspense, lazy } from 'react';
import {
  Search,
  X,
  Grid3X3,
  FileText,
  RotateCcw,
  UtensilsCrossed,
  Utensils,
  Layers,
  Droplets,
  CookingPot,
  SprayCan,
  FlaskConical,
  Wrench,
  Package,
  Send,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Tag as TagIcon,
  Check,
  type LucideIcon
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CATEGORY_FILTERS,
  PRODUCT_SPECS_MAP,
  SECTION_INTROS,
  ProductCatalogCard,
  brandColor,
  findBrochure,
  productCopyFor
} from '../data/siteData';
import '../styles/product-page.css';
import { NorthStarBullet } from '../components/NorthStarBullet';
import { buildProductSearchEntry, scoreProductMatch } from '../utils/productSearch';

const PRODUCT_SEARCH_INDEX = new Map(
  CATALOG_PRODUCTS.map(product => [
    product.id,
    buildProductSearchEntry(product, PRODUCT_SPECS_MAP[product.id], productCopyFor(product.id))
  ])
);

const ProductDetailModal = lazy(() =>
  import('../components/ProductDetailModal').then(m => ({ default: m.ProductDetailModal }))
);
const CatalogueViewerModal = lazy(() =>
  import('../components/CatalogueViewerModal').then(m => ({ default: m.CatalogueViewerModal }))
);


// Category Icon Mapping
const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  'Crockery': UtensilsCrossed,
  'Cutlery': Utensils,
  'Linen': Layers,
  'Guest Amenities': Droplets,
  'Kitchen Utensils': CookingPot,
  'House Keeping': SprayCan,
  'Cleaning Chemicals': FlaskConical,
  'Kitchen Equipments': Wrench
};

const CategoryIcon: React.FC<{ category: string; size?: number }> = ({ category, size = 14 }) => {
  const IconComponent = CATEGORY_ICON_MAP[category] || Package;
  return <IconComponent size={size} />;
};

// Hero classification tabs (counts are static catalogue data)
const CATEGORY_TABS = [
  {
    key: 'All',
    label: 'All Products',
    count: CATALOG_PRODUCTS.length,
    icon: <Grid3X3 size={15} />
  },
  ...CATEGORY_FILTERS.map(category => ({
    key: category,
    label: category,
    count: CATALOG_PRODUCTS.filter(product => product.category === category).length,
    icon: <CategoryIcon category={category} size={15} />
  }))
];

// Paged pill carousel: shows only whole pills, stretches them to fill the row
// exactly (no dead space), and cross-fades pages when the arrows are used.
interface TabPage {
  start: number;
  end: number;
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function usePagedTabs(count: number) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLElement | null>(null);
  const [anchor, setAnchor] = useState(0);
  const [page, setPage] = useState<TabPage>({ start: 0, end: count });
  const [ghost, setGhost] = useState<TabPage | null>(null);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const animTimer = useRef<number | undefined>(undefined);

  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const items = Array.from(track.children) as HTMLElement[];
    if (!items.length) return;

    // Suspend stretching + page hiding so every pill reports its natural width
    track.classList.add('measuring');
    const naturals = items.map(item => item.offsetWidth);
    track.classList.remove('measuring');

    const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
    const avail = viewport.clientWidth;

    // Fit whole pills forward from the anchor, then extend backwards so the
    // row is always completely full (no empty space at either end).
    let used = 0;
    let end = Math.min(anchor, items.length);
    for (let i = anchor; i < items.length; i++) {
      const next = used === 0 ? naturals[i] : used + gap + naturals[i];
      if (next > avail + 0.5 && used > 0) break;
      used = next;
      end = i + 1;
    }

    let start = anchor;
    while (start > 0) {
      const next = used + gap + naturals[start - 1];
      if (next > avail + 0.5) break;
      used = next;
      start -= 1;
    }

    setPage({ start, end });
  }, [anchor, count]);

  useIsomorphicLayoutEffect(() => {
    measure();
    const viewport = viewportRef.current;
    if (!viewport) return;
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);

  useEffect(() => () => window.clearTimeout(animTimer.current), []);

  const canPrev = page.start > 0;
  const canNext = page.end < count;

  const goPrev = useCallback(() => {
    if (page.start <= 0) return;
    window.clearTimeout(animTimer.current);
    setDirection('prev');
    setGhost(page);
    setAnchor(Math.max(page.start - 1, 0));
    animTimer.current = window.setTimeout(() => setGhost(null), 480);
  }, [page]);

  const goNext = useCallback(() => {
    if (page.end >= count) return;
    window.clearTimeout(animTimer.current);
    setDirection('next');
    setGhost(page);
    setAnchor(page.end);
    animTimer.current = window.setTimeout(() => setGhost(null), 480);
  }, [page, count]);

  return { viewportRef, trackRef, page, ghost, direction, canPrev, canNext, goPrev, goNext };
}

// Scroll arrow button component
const ScrollArrow: React.FC<{
  direction: 'left' | 'right';
  disabled: boolean;
  onClick: () => void;
  variant?: 'light' | 'dark';
}> = ({ direction, disabled, onClick, variant = 'dark' }) => {
  return (
    <button
      type="button"
      className={`scroll-arrow-btn scroll-arrow-${direction} scroll-arrow-${variant}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={`Scroll ${direction}`}
    >
      {direction === 'left' ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
    </button>
  );
};

// Shared dropdown used by the sticky filter bar (category + brand pickers)
interface FilterDropdownProps {
  icon: React.ReactNode;
  allLabel: string;
  menuLabel: string;
  options: string[];
  value: string | null;
  onChange: (value: string | null) => void;
  renderOptionIcon?: (option: string) => React.ReactNode;
  emptyLabel?: string;
  badge?: number | string;
  getOptionBadge?: (option: string) => number | string | undefined;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({
  icon,
  allLabel,
  menuLabel,
  options,
  value,
  onChange,
  renderOptionIcon,
  emptyLabel,
  badge,
  getOptionBadge
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const handlePointer = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="lb-brand-select-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`lb-brand-select-btn ${value ? 'is-active' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="lb-brand-select-ico">{icon}</span>
        <span className={`lb-brand-select-value ${value ? 'picked' : ''}`}>
          {value ?? allLabel}
        </span>
        {badge !== undefined && (
          <span className="lb-brand-select-badge">{badge}</span>
        )}
        <ChevronDown size={14} className={`lb-brand-select-chev ${open ? 'open' : ''}`} />
      </button>

      {open && (
        <div className="lb-brand-menu" role="listbox" aria-label={menuLabel}>
          <button
            type="button"
            role="option"
            aria-selected={value === null}
            className={`lb-brand-option lb-brand-option-all ${value === null ? 'active' : ''}`}
            onClick={() => {
              onChange(null);
              setOpen(false);
            }}
          >
            <Grid3X3 size={14} />
            <span>{allLabel}</span>
            {getOptionBadge && (
              <span className="lb-brand-option-count">{getOptionBadge('All')}</span>
            )}
            {value === null && <Check size={14} className="lb-brand-check" />}
          </button>

          <div className="lb-brand-menu-list">
            {options.map(option => (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={value === option}
                className={`lb-brand-option ${value === option ? 'active' : ''}`}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
              >
                {renderOptionIcon
                  ? renderOptionIcon(option)
                  : <span className={`lb-brand-dot ${brandColor(option) === 'blue' ? 'dot-blue' : 'dot-red'}`} />}
                <span className="lb-brand-name" title={option}>{option}</span>
                {getOptionBadge && (
                  <span className="lb-brand-option-count">{getOptionBadge(option)}</span>
                )}
                {value === option && <Check size={14} className="lb-brand-check" />}
              </button>
            ))}
            {options.length === 0 && (
              <div className="lb-brand-none">{emptyLabel ?? 'No options available'}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Category dropdown — keeps classification filters reachable from the sticky bar
const CategorySelect: React.FC<{
  value: string;
  onChange: (category: string) => void;
}> = ({ value, onChange }) => {
  const isAll = value === 'All';
  const activeCount = useMemo(() => {
    if (isAll) return CATALOG_PRODUCTS.length;
    return CATALOG_PRODUCTS.filter(p => p.category === value).length;
  }, [isAll, value]);

  return (
    <FilterDropdown
      icon={isAll ? <Grid3X3 size={15} /> : <CategoryIcon category={value} size={15} />}
      allLabel="All Categories"
      menuLabel="Product classifications"
      options={CATEGORY_FILTERS}
      value={isAll ? null : value}
      onChange={category => onChange(category ?? 'All')}
      renderOptionIcon={category => <CategoryIcon category={category} size={14} />}
      emptyLabel="No classifications available"
      badge={activeCount}
      getOptionBadge={cat => {
        if (cat === 'All') return CATALOG_PRODUCTS.length;
        return CATALOG_PRODUCTS.filter(p => p.category === cat).length;
      }}
    />
  );
};

// Brand dropdown — scoped to the active classification
const BrandSelect: React.FC<{
  brands: string[];
  value: string | null;
  onChange: (brand: string | null) => void;
  activeCategory: string;
}> = ({ brands, value, onChange, activeCategory }) => {
  const badgeCount = useMemo(() => {
    if (!value) return brands.length;
    return CATALOG_PRODUCTS.filter(p =>
      p.brands.includes(value) && (activeCategory === 'All' || p.category === activeCategory)
    ).length;
  }, [brands.length, value, activeCategory]);

  return (
    <FilterDropdown
      icon={<TagIcon size={15} />}
      allLabel="All Brands"
      menuLabel="Brands"
      options={brands}
      value={value}
      onChange={onChange}
      emptyLabel="No brands in this classification"
      badge={badgeCount}
      getOptionBadge={brand => {
        if (brand === 'All') return brands.length;
        return CATALOG_PRODUCTS.filter(p =>
          p.brands.includes(brand) && (activeCategory === 'All' || p.category === activeCategory)
        ).length;
      }}
    />
  );
};

interface ProductPageProps {
  onOpenQuote: (productName?: string) => void;
  initialFilter?: string;
  onClearInitialFilter?: () => void;
}

export const ProductPage: React.FC<ProductPageProps> = ({
  onOpenQuote,
  initialFilter,
  onClearInitialFilter
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetailProduct, setSelectedDetailProduct] = useState<ProductCatalogCard | null>(null);
  const [brandCatalogueOpen, setBrandCatalogueOpen] = useState(false);

  // Paged pill carousel state (arrows + smooth slide)
  const tabs = usePagedTabs(CATEGORY_TABS.length);

  // Sync initial URL query params (?q=, ?category=, ?brand=) after hydration
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qParam = params.get('q');
    const catParam = params.get('category');
    const brandParam = params.get('brand');
    if (qParam) setSearchQuery(qParam);
    if (catParam) {
      const clean = (s: string) => s.toLowerCase().replace(/[-\s]+/g, '');
      const match = CATEGORY_FILTERS.find(c => clean(c) === clean(catParam));
      if (match) setActiveCategory(match);
    }
    if (brandParam) setSelectedBrand(brandParam);
  }, []);

  // Sync initial filter from navigation (supports both categories and footer industry links)
  useEffect(() => {
    if (initialFilter) {
      const INDUSTRY_CATEGORY_MAP: Record<string, string> = {
        hotels: 'Guest Amenities',
        restaurants: 'Crockery',
        cafes: 'Crockery',
        catering: 'Kitchen Equipments'
      };
      const normalizedFilter = initialFilter.toLowerCase().replace(/-/g, ' ');
      const clean = (s: string) => s.toLowerCase().replace(/[-\s]+/g, '');
      const mappedIndustryCat = INDUSTRY_CATEGORY_MAP[clean(initialFilter)];
      const matchedCat = CATEGORY_FILTERS.find(c =>
        c.toLowerCase() === initialFilter.toLowerCase() ||
        c.toLowerCase() === normalizedFilter ||
        clean(c) === clean(initialFilter)
      ) || mappedIndustryCat;
      if (matchedCat) {
        setActiveCategory(matchedCat);
      }
      if (onClearInitialFilter) onClearInitialFilter();
    }
  }, [initialFilter, onClearInitialFilter]);

  const brandCatalogueUrl = selectedBrand ? findBrochure([selectedBrand]) : null;

  // Keep URL query params (?category=, ?brand=, ?q=) and dynamic SEO meta tags synced
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.pathname.startsWith('/products')) return;

    const params = new URLSearchParams();
    if (activeCategory !== 'All') params.set('category', activeCategory);
    if (selectedBrand) params.set('brand', selectedBrand);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    const qs = params.toString();
    const nextUrl = qs ? `/products/?${qs}` : '/products/';
    window.history.replaceState({}, '', nextUrl);

    const SITE_ORIGIN = 'https://care4associates.com';
    const DEFAULT_TITLE = 'Hospitality Supplies & Commercial Kitchen Equipment | Care4 Associates';
    const DEFAULT_DESC =
      'Browse commercial kitchen equipment, crockery, cutlery, linen, guest amenities, housekeeping supplies and cleaning products from Care4 Associates.';

    let dynamicTitle = DEFAULT_TITLE;
    let dynamicDesc = DEFAULT_DESC;

    if (selectedDetailProduct) {
      const brandPrefix = selectedDetailProduct.brands[0] ? `${selectedDetailProduct.brands[0]} ` : '';
      dynamicTitle = `${brandPrefix}${selectedDetailProduct.title} | ${selectedDetailProduct.category} | Care4 Associates`;
      dynamicDesc =
        selectedDetailProduct.subtitle ||
        selectedDetailProduct.details ||
        SECTION_INTROS[selectedDetailProduct.category]?.tagline ||
        DEFAULT_DESC;
    } else if (searchQuery.trim()) {
      const scope = activeCategory !== 'All' ? ` in ${activeCategory}` : '';
      dynamicTitle = `Search "${searchQuery.trim()}"${scope} | Care4 Associates`;
      dynamicDesc = `Search results for ${searchQuery.trim()}${scope} across Care4 Associates hospitality and commercial kitchen supplies.`;
    } else if (selectedBrand && activeCategory !== 'All') {
      dynamicTitle = `${selectedBrand} — ${activeCategory} | Care4 Associates`;
      dynamicDesc = `Explore ${selectedBrand} ${activeCategory.toLowerCase()} products supplied by Care4 Associates across Kerala.`;
    } else if (selectedBrand) {
      dynamicTitle = `${selectedBrand} Hospitality Products | Care4 Associates`;
      dynamicDesc = `Browse ${selectedBrand} commercial hospitality, kitchen and housekeeping products from Care4 Associates.`;
    } else if (activeCategory !== 'All') {
      dynamicTitle = `${activeCategory} | Hospitality Supplies | Care4 Associates`;
      dynamicDesc =
        SECTION_INTROS[activeCategory]?.writeup ||
        SECTION_INTROS[activeCategory]?.tagline ||
        `Browse ${activeCategory} products for hotels, resorts, restaurants and hospitals from Care4 Associates.`;
    }

    const canonicalParams = new URLSearchParams();
    if (activeCategory !== 'All') canonicalParams.set('category', activeCategory);
    if (selectedBrand) canonicalParams.set('brand', selectedBrand);
    const canonicalQs = canonicalParams.toString();
    const canonicalUrl = canonicalQs ? `${SITE_ORIGIN}/products/?${canonicalQs}` : `${SITE_ORIGIN}/products/`;

    document.title = dynamicTitle;
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attribute, key);
        document.head.append(el);
      }
      el.content = content;
    };
    setMeta('meta[name="description"]', 'name', 'description', dynamicDesc);
    setMeta('meta[property="og:title"]', 'property', 'og:title', dynamicTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', dynamicDesc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', dynamicTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', dynamicDesc);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;
  }, [activeCategory, selectedBrand, searchQuery, selectedDetailProduct]);

  // Handle classification change
  const handleSelectCategory = (cat: string) => {
    setActiveCategory(cat);
    setSelectedBrand(null);
    setBrandCatalogueOpen(false);
  };

  // Brand pills for the active classification (sorted A→Z)
  const availableBrands = useMemo(() => {
    const brands = CATALOG_PRODUCTS
      .filter(product => activeCategory === 'All' || product.category === activeCategory)
      .map(product => product.brands[0])
      .filter((brand): brand is string => Boolean(brand));
    return Array.from(new Set(brands)).sort((a, b) => a.localeCompare(b));
  }, [activeCategory]);

  // Filter by classification, brand pill & search, then group brands A→Z (relevance first when searching)
  const filteredProducts = useMemo(() => {
    const hasQuery = Boolean(searchQuery.trim());
    return CATALOG_PRODUCTS
      .map(product => {
        if (activeCategory !== 'All' && product.category !== activeCategory) return null;
        if (selectedBrand && !product.brands.includes(selectedBrand)) return null;

        const score = hasQuery
          ? scoreProductMatch(
              PRODUCT_SEARCH_INDEX.get(product.id) ??
                buildProductSearchEntry(product, PRODUCT_SPECS_MAP[product.id], productCopyFor(product.id)),
              searchQuery
            )
          : 1;
        if (score <= 0) return null;
        return { product, score };
      })
      .filter((entry): entry is { product: ProductCatalogCard; score: number } => entry !== null)
      .sort((a, b) => {
        if (hasQuery && b.score !== a.score) return b.score - a.score;
        const aName = a.product.brands[0] ?? a.product.title;
        const bName = b.product.brands[0] ?? b.product.title;
        const byName = aName.localeCompare(bName);
        return byName !== 0 ? byName : a.product.title.localeCompare(b.product.title);
      })
      .map(entry => entry.product);
  }, [activeCategory, selectedBrand, searchQuery]);

  // One card per brand.
  const displayProducts = useMemo(() => {
    const groups = new Map<string, ProductCatalogCard[]>();
    for (const product of filteredProducts) {
      const key = product.brands[0]
        ? `brand:${product.brands[0].toLowerCase()}`
        : `item:${product.id}`;
      const group = groups.get(key);
      if (group) group.push(product);
      else groups.set(key, [product]);
    }

    return Array.from(groups.values()).map(group => group[0]);
  }, [filteredProducts]);

  return (
    <div className="lookbook-page-root">
      {/* ==================== 1. PRODUCT HERO HEADER ==================== */}
      <section className="product-hero-section">
        <div className="product-hero-bg-overlay" />
        <div className="product-hero-container">
          <div className="product-hero-left">
            <h1 className="product-hero-title">Our Products</h1>
            <div className="product-hero-bar" />
            <p className="product-hero-desc">
              Care4 Associates supplies the essentials for hotels, restaurants, cafes and catering businesses — all the way from a spoon to commercial kitchen equipment, guest amenities and housekeeping solutions.
            </p>
            <button
              type="button"
              className="btn-browse-catalog"
              onClick={() => {
                const el = document.getElementById('catalog-main-search-input');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  el.focus();
                }
              }}
            >
              <span>Search Products</span>
              <Search size={18} />
            </button>
          </div>

          <div className="product-hero-right">
            <div className="product-hero-image-card">
              <img
                src="https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/product_catalog_hero_bright.webp"
                alt="Hospitality Tableware & Equipment Collection"
                className="product-hero-img"
                decoding="async"
                ref={img => {
                  if (img) img.setAttribute('fetchpriority', 'high');
                }}
              />
              <div className="product-hero-img-gradient" />
            </div>
          </div>
        </div>

        {/* 2026 Product Classification Master Navigation Bar */}
        <div className="product-hero-tabs-wrap">
          <div className="product-hero-tabs-container scroll-arrow-wrapper">
            <ScrollArrow direction="left" disabled={!tabs.canPrev} onClick={tabs.goPrev} variant="light" />
            <div className="classification-tabs-viewport" ref={tabs.viewportRef}>
              {tabs.ghost && (() => {
                const ghostPage = tabs.ghost;
                return (
                <nav
                  className={`classification-tabs-bar tabs-ghost tabs-exit-${tabs.direction}`}
                  aria-hidden="true"
                >
                  {CATEGORY_TABS.map((tab, index) => {
                    const inGhost = index >= ghostPage.start && index < ghostPage.end;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        tabIndex={-1}
                        className="classification-tab-btn"
                        style={{ display: inGhost ? undefined : 'none' }}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                        <span className="tab-count-badge">{tab.count}</span>
                      </button>
                    );
                  })}
                </nav>
                );
              })()}
              <nav
                className={`classification-tabs-bar${tabs.ghost ? ` tabs-enter-${tabs.direction}` : ''}`}
                ref={tabs.trackRef as React.RefObject<HTMLElement>}
                aria-label="Official Product Classifications"
              >
                {CATEGORY_TABS.map((tab, index) => {
                  const inPage = index >= tabs.page.start && index < tabs.page.end;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      className={`classification-tab-btn ${activeCategory === tab.key ? 'active' : ''}`}
                      onClick={() => handleSelectCategory(tab.key)}
                      style={{ display: inPage ? undefined : 'none' }}
                      aria-hidden={!inPage}
                      tabIndex={inPage ? undefined : -1}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                      <span className="tab-count-badge">{tab.count}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <ScrollArrow direction="right" disabled={!tabs.canNext} onClick={tabs.goNext} variant="light" />
          </div>
        </div>
      </section>

      {/* ==================== 2. STICKY SEARCH BAR ==================== */}
      <div className="lookbook-subnav-bar">
        <div className="lookbook-subnav-inner">
          <div className="lookbook-search-toggle-wrap">
            <div className="lookbook-search-controls">
              <div className="lookbook-search-input-wrap">
                <Search size={16} className="lookbook-search-icon" />
                <input
                  id="catalog-main-search-input"
                  type="text"
                  aria-label="Search products and brands"
                  placeholder={`Search ${CATALOG_PRODUCTS.length} products & brands...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    className="lookbook-search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Category Dropdown — change classification without scrolling back to the hero */}
              <CategorySelect
                value={activeCategory}
                onChange={handleSelectCategory}
              />

              {/* Brand Dropdown — pick the brand inside the selected classification */}
              {availableBrands.length > 0 && (
                <BrandSelect
                  brands={availableBrands}
                  value={selectedBrand}
                  onChange={setSelectedBrand}
                  activeCategory={activeCategory}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== 3. MAIN CONTENT AREA ==================== */}
      <main id="main-content" className="lookbook-content-layout">
        {SECTION_INTROS[activeCategory] && (
          <div className="category-intro">
            <p className="category-intro-tagline">
              <NorthStarBullet size={20} className="category-tagline-star" />
              <span>{SECTION_INTROS[activeCategory].tagline}</span>
            </p>
            <p className="category-intro-copy">{SECTION_INTROS[activeCategory].writeup}</p>
          </div>
        )}

        <div className="lookbook-results-header">
          <div className="lookbook-results-count">
            Showing <strong>{displayProducts.length}</strong> {displayProducts.length === 1 ? 'listing' : 'listings'}
            {filteredProducts.length !== displayProducts.length && (
              <span> ({filteredProducts.length} items)</span>
            )}
            {activeCategory !== 'All' ? (
              <span> in <strong>{activeCategory}</strong></span>
            ) : (
              <span> across <strong>All {CATEGORY_FILTERS.length} Classifications</strong></span>
            )}
            {selectedBrand && <span> · Brand: <strong>{selectedBrand}</strong></span>}
            {searchQuery && <span> · Matching "<strong>{searchQuery}</strong>"</span>}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {brandCatalogueUrl && selectedBrand && (
              <button
                type="button"
                className="btn-clear-all-filters"
                style={{
                  background: '#102843',
                  color: '#ffffff',
                  borderColor: '#102843'
                }}
                onClick={() => setBrandCatalogueOpen(true)}
              >
                <FileText size={13} />
                <span>Search {selectedBrand} Catalogue (PDF)</span>
              </button>
            )}
            {(activeCategory !== 'All' || selectedBrand || searchQuery) && (
              <button
                type="button"
                className="btn-clear-all-filters"
                onClick={() => {
                  setActiveCategory('All');
                  setSelectedBrand(null);
                  setSearchQuery('');
                  setBrandCatalogueOpen(false);
                }}
              >
                <RotateCcw size={13} />
                <span>Reset All Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* ==================== HIGH-IMPACT CARDS GRID OR PROCURE LEDGER ==================== */}

        {/* ==================== EMPTY / NO-MATCH STATE ==================== */}
        {filteredProducts.length === 0 ? (
          <div className="catalog-empty-view">
            <div className="empty-icon-box">
              <Search size={32} />
            </div>
            <h3 className="empty-heading">Uh-oh — that combination is not in our catalogue</h3>
            <p className="empty-desc">
              What you're looking for is not currently listed here. No problem — our sales team
              sources products like this for clients. Try contacting our sales desk and we will get it for you.
            </p>
            <div className="empty-actions">
              <button
                type="button"
                className="btn-reset-filters-cta"
                onClick={() => {
                  setActiveCategory('All');
                  setSelectedBrand(null);
                  setSearchQuery('');
                }}
              >
                <RotateCcw size={15} />
                <span>Reset Search & Filters</span>
              </button>
              <button
                type="button"
                className="btn-contact-sales-cta"
                onClick={() => onOpenQuote()}
              >
                <Send size={15} />
                <span>Contact Our Sales Team</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="lookbook-cards-grid">
            {displayProducts.map((product) => {
              return (
              <article key={product.id} className="lb-product-card">
                <div
                  className="lb-card-media"
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${product.brands[0] ? `${product.brands[0]} ${product.title}` : product.title}`}
                  onClick={() => setSelectedDetailProduct(product)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedDetailProduct(product);
                    }
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.title}
                    className="lb-card-img"
                    width={640}
                    height={400}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="lb-card-cat-badge">
                    <CategoryIcon category={product.category} size={13} />
                    <span>{product.category}</span>
                  </div>
                </div>

                <div className="lb-card-body">
                  {product.brands[0] ? (
                    <>
                      <h3 className="lb-card-brand">
                        {product.brands[0]}
                      </h3>
                      <p className="lb-card-product-name">
                        {product.title}
                        {product.subtitle && (
                          <span className="lb-card-product-sub">
                            <NorthStarBullet size={13} className="lb-tagline-star" />
                            <span>{product.subtitle}</span>
                          </span>
                        )}
                      </p>
                    </>
                  ) : (
                    <>
                      <h3 className="lb-card-title">
                        {product.title}
                      </h3>
                      <p className="lb-card-desc">
                        <NorthStarBullet size={13} className="lb-tagline-star" />
                        <span className="lb-card-desc-text">
                          {product.subtitle || productCopyFor(product.id)?.tagline || product.details}
                        </span>
                      </p>
                    </>
                  )}

                  <div className="lb-card-actions">
                    <button
                      type="button"
                      className="btn-lb-catalog"
                      onClick={() => setSelectedDetailProduct(product)}
                    >
                      <FileText size={15} />
                      <span>View Details</span>
                    </button>

                    <button
                      type="button"
                      className="btn-lb-quote"
                      onClick={() => onOpenQuote(product.title)}
                    >
                      <Send size={15} />
                      <span>Request Quote</span>
                    </button>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        )}
      </main>

      {/* ==================== 5. PRODUCT DETAIL MODAL ==================== */}
      {selectedDetailProduct && (
        <Suspense fallback={null}>
          <ProductDetailModal
            product={selectedDetailProduct}
            activeCategory={activeCategory}
            onClose={() => setSelectedDetailProduct(null)}
            onInquire={(prodName) => {
              setSelectedDetailProduct(null);
              onOpenQuote(prodName);
            }}
          />
        </Suspense>
      )}
      {brandCatalogueOpen && Boolean(brandCatalogueUrl) && (
        <Suspense fallback={null}>
          <CatalogueViewerModal
            isOpen={brandCatalogueOpen && Boolean(brandCatalogueUrl)}
            url={brandCatalogueUrl}
            title={selectedBrand ? `${selectedBrand} — Product Catalogue` : 'Product Catalogue'}
            onClose={() => setBrandCatalogueOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default ProductPage;
