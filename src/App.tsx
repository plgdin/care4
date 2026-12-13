import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ProductPage } from './pages/ProductPage';
import { AboutPage } from './pages/AboutPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

const QuoteModal = lazy(() =>
  import('./components/QuoteModal').then(m => ({ default: m.QuoteModal }))
);
const ContactModal = lazy(() =>
  import('./components/ContactModal').then(m => ({ default: m.ContactModal }))
);

const SITE_ORIGIN = 'https://care4associates.com';
const PAGE_METADATA = {
  home: {
    path: '/',
    title: 'Care4 Associates | Hospitality Supplies in Kerala',
    description: 'Care4 Associates supplies hotels, resorts, restaurants and hospitals across Kerala with commercial kitchen equipment, crockery, housekeeping products and guest amenities.'
  },
  products: {
    path: '/products/',
    title: 'Hospitality Supplies & Commercial Kitchen Equipment | Care4 Associates',
    description: 'Browse commercial kitchen equipment, crockery, cutlery, linen, guest amenities, housekeeping supplies and cleaning products from Care4 Associates.'
  },
  about: {
    path: '/about/',
    title: 'About Care4 Associates | Hospitality Supplier in Kerala',
    description: 'Learn about Care4 Associates, a Thiruvananthapuram-based supplier of hospitality, housekeeping and commercial kitchen products across Kerala.'
  },
  privacy: {
    path: '/privacy-policy/',
    title: 'Privacy Policy | Care4 Associates',
    description: 'Read how Care4 Associates handles contact, quotation, cookie and analytics information on this website.'
  },
  terms: {
    path: '/terms/',
    title: 'Terms of Use | Care4 Associates',
    description: 'Review the terms for using the Care4 Associates website and submitting product or quotation enquiries.'
  },
  'not-found': {
    path: '/404.html',
    title: 'Page Not Found | Care4 Associates',
    description: 'The requested page could not be found. Browse Care4 Associates hospitality supplies, commercial kitchen equipment, or contact our team.'
  }
} as const;

export type PageTab = 'home' | 'products' | 'about' | 'privacy' | 'terms' | 'not-found';

interface AppProps {
  initialTab?: PageTab;
}

const LEGACY_REDIRECTS: Record<string, { tab: Exclude<PageTab, 'not-found'>; modal?: 'contact' | 'quote' }> = {
  '/home': { tab: 'home' },
  '/product': { tab: 'products' },
  '/catalogue': { tab: 'products' },
  '/catalog': { tab: 'products' },
  '/shop': { tab: 'products' },
  '/about-us': { tab: 'about' },
  '/company': { tab: 'about' },
  '/what-we-offer': { tab: 'about' },
  '/privacy': { tab: 'privacy' },
  '/privacy_policy': { tab: 'privacy' },
  '/terms-of-use': { tab: 'terms' },
  '/tos': { tab: 'terms' },
  '/contact': { tab: 'home', modal: 'contact' },
  '/contact-us': { tab: 'home', modal: 'contact' },
  '/quote': { tab: 'home', modal: 'quote' }
};

const normalizePathname = (pathname: string): string =>
  pathname.toLowerCase().replace(/\/+$/, '') || '/';

const routeForPath = (pathname: string): PageTab | null => {
  const normalizedPath = normalizePathname(pathname);
  const routeMap: Record<string, PageTab> = {
    '/': 'home',
    '/products': 'products',
    '/about': 'about',
    '/privacy-policy': 'privacy',
    '/terms': 'terms'
  };
  if (routeMap[normalizedPath]) return routeMap[normalizedPath];
  if (LEGACY_REDIRECTS[normalizedPath]) return LEGACY_REDIRECTS[normalizedPath].tab;
  return null;
};

const resolveInitialTab = (initialTab?: PageTab): PageTab => {
  if (initialTab) return initialTab;
  if (typeof window === 'undefined') return 'home';
  const pathRoute = routeForPath(window.location.pathname);
  if (pathRoute) return pathRoute;
  const hash = window.location.hash.replace('#', '');
  if (hash === 'products' || hash === 'about' || hash === 'privacy' || hash === 'terms') {
    return hash;
  }
  if (hash === 'what-we-offer' || hash === 'offer') return 'about';
  return 'not-found';
};

export const App: React.FC<AppProps> = ({ initialTab }) => {
  const [activeTab, setActiveTab] = useState<PageTab>(() => resolveInitialTab(initialTab));
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedQuoteProduct, setSelectedQuoteProduct] = useState<string | undefined>(undefined);
  const [productFilter, setProductFilter] = useState<string | undefined>(undefined);

  const handleOpenQuote = (productName?: string) => {
    setSelectedQuoteProduct(productName);
    setQuoteModalOpen(true);
  };

  const handleOpenContact = () => {
    setContactModalOpen(true);
  };

  // Sync with browser URL path, legacy redirects, and hash
  useEffect(() => {
    const syncRoute = () => {
      const normalized = normalizePathname(window.location.pathname);
      const legacy = LEGACY_REDIRECTS[normalized];
      if (legacy) {
        setActiveTab(legacy.tab);
        window.history.replaceState({}, '', PAGE_METADATA[legacy.tab].path);
        if (legacy.modal === 'contact') setContactModalOpen(true);
        if (legacy.modal === 'quote') setQuoteModalOpen(true);
        return;
      }

      const pathRoute = routeForPath(window.location.pathname);
      if (pathRoute && pathRoute !== 'home') {
        setActiveTab(pathRoute);
        return;
      }

      const hash = window.location.hash.replace('#', '');
      if (hash === 'products' || hash === 'about' || hash === 'privacy' || hash === 'terms') {
        setActiveTab(hash);
      } else if (hash === 'what-we-offer' || hash === 'offer') {
        setActiveTab('about');
        setTimeout(() => {
          const el = document.getElementById('what-we-offer');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else if (hash === 'contact') {
        setContactModalOpen(true);
      } else if (pathRoute) {
        setActiveTab(pathRoute);
      } else {
        setActiveTab('not-found');
      }
    };
    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const metadata = PAGE_METADATA[activeTab];
    const canonicalUrl = `${SITE_ORIGIN}${metadata.path}`;
    document.title = metadata.title;

    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.append(element);
      }
      element.content = content;
    };

    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      activeTab === 'not-found' ? 'noindex, follow' : 'index, follow, max-image-preview:large'
    );
    setMeta('meta[name="description"]', 'name', 'description', metadata.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', metadata.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', metadata.description);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', metadata.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', metadata.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;
  }, [activeTab]);

  const handleNavigate = (tab: string, anchorId?: string, categoryOrSector?: string) => {
    if (tab === 'contact') {
      setContactModalOpen(true);
      return;
    }
    if (tab === 'home' || tab === 'products' || tab === 'about' || tab === 'privacy' || tab === 'terms') {
      setActiveTab(tab);
      const route = PAGE_METADATA[tab];
      window.history.pushState({}, '', route.path);
      if (categoryOrSector && tab === 'products') {
        setProductFilter(categoryOrSector);
      }
      if (anchorId) {
        setTimeout(() => {
          const el = document.getElementById(anchorId);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="app-root">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar 
        activeTab={activeTab} 
        onNavigate={handleNavigate} 
        onOpenContact={handleOpenContact}
      />

      {activeTab === 'home' && (
        <HomePage 
          onNavigate={handleNavigate} 
          onOpenQuote={() => handleOpenQuote()} 
        />
      )}

      {activeTab === 'products' && (
        <ProductPage 
          onOpenQuote={(prod) => handleOpenQuote(prod)} 
          initialFilter={productFilter}
          onClearInitialFilter={() => setProductFilter(undefined)}
        />
      )}

      {activeTab === 'about' && (
        <AboutPage 
          onOpenQuote={() => handleOpenQuote()} 
        />
      )}

      {(activeTab === 'privacy' || activeTab === 'terms') && (
        <LegalPage type={activeTab} />
      )}

      {activeTab === 'not-found' && (
        <NotFoundPage
          attemptedPath={typeof window !== 'undefined' ? window.location.pathname : undefined}
          onNavigate={handleNavigate}
          onOpenContact={handleOpenContact}
        />
      )}

      <Footer 
        onNavigate={handleNavigate} 
        onOpenQuote={() => handleOpenQuote()} 
        onOpenContact={handleOpenContact}
      />

      {quoteModalOpen && (
        <Suspense fallback={null}>
          <QuoteModal
            isOpen={quoteModalOpen}
            onClose={() => setQuoteModalOpen(false)}
            initialProduct={selectedQuoteProduct}
          />
        </Suspense>
      )}

      {contactModalOpen && (
        <Suspense fallback={null}>
          <ContactModal
            isOpen={contactModalOpen}
            onClose={() => setContactModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export default App;
