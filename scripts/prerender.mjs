import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE_ORIGIN = 'https://care4associates.com';

const ROUTES = [
  {
    tab: 'home',
    path: '/',
    name: 'Home',
    title: 'Care4 Associates | Hospitality Supplies in Kerala',
    description:
      'Care4 Associates supplies hotels, resorts, restaurants and hospitals across Kerala with commercial kitchen equipment, crockery, housekeeping products and guest amenities.'
  },
  {
    tab: 'products',
    path: '/products/',
    name: 'Product Catalogue',
    title: 'Hospitality Supplies & Commercial Kitchen Equipment | Care4 Associates',
    description:
      'Browse commercial kitchen equipment, crockery, cutlery, linen, guest amenities, housekeeping supplies and cleaning products from Care4 Associates.'
  },
  {
    tab: 'about',
    path: '/about/',
    name: 'About Us',
    title: 'About Care4 Associates | Hospitality Supplier in Kerala',
    description:
      'Learn about Care4 Associates, a Thiruvananthapuram-based supplier of hospitality, housekeeping and commercial kitchen products across Kerala.'
  },
  {
    tab: 'privacy',
    path: '/privacy-policy/',
    name: 'Privacy Policy',
    title: 'Privacy Policy | Care4 Associates',
    description:
      'Read how Care4 Associates handles contact, quotation, cookie and analytics information on this website.'
  },
  {
    tab: 'terms',
    path: '/terms/',
    name: 'Terms of Use',
    title: 'Terms of Use | Care4 Associates',
    description:
      'Review the terms for using the Care4 Associates website and submitting product or quotation enquiries.'
  }
];

function buildRouteJsonLd(route) {
  const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
  const breadcrumbItems = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE_ORIGIN}/`
    }
  ];
  if (route.path !== '/') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: route.name,
      item: canonicalUrl
    });
  }

  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems
    }
  ];

  if (route.tab === 'products') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${canonicalUrl}#collection`,
      name: route.title,
      description: route.description,
      url: canonicalUrl,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` }
    });
  }

  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph
  })}</script>`;
}

const escapeHtmlText = value =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const escapeHtmlAttr = value =>
  escapeHtmlText(value).replace(/"/g, '&quot;');

async function run() {
  const rootDir = process.cwd();
  const distDir = resolve(rootDir, 'dist');
  const ssrDir = resolve(rootDir, 'dist-ssr');
  const templateHtml = await readFile(resolve(distDir, 'index.html'), 'utf8');
  const { render } = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href);

  for (const route of ROUTES) {
    const appHtml = render(route.tab);
    const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
    const routeLd = buildRouteJsonLd(route);
    const safeTitle = escapeHtmlText(route.title);
    const safeTitleAttr = escapeHtmlAttr(route.title);
    const safeDescAttr = escapeHtmlAttr(route.description);
    const safeUrlAttr = escapeHtmlAttr(canonicalUrl);

    let html = templateHtml
      .replace(/<title>[^<]*<\/title>/, () => `<title>${safeTitle}</title>`)
      .replace(/(<meta name="description" content=")[^"]*("\s*\/?>)/, (_, a, b) => `${a}${safeDescAttr}${b}`)
      .replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/, (_, a, b) => `${a}${safeUrlAttr}${b}`)
      .replace(/(<meta property="og:title" content=")[^"]*("\s*\/?>)/, (_, a, b) => `${a}${safeTitleAttr}${b}`)
      .replace(/(<meta property="og:description" content=")[^"]*("\s*\/?>)/, (_, a, b) => `${a}${safeDescAttr}${b}`)
      .replace(/(<meta property="og:url" content=")[^"]*("\s*\/?>)/, (_, a, b) => `${a}${safeUrlAttr}${b}`)
      .replace(/(<meta name="twitter:title" content=")[^"]*("\s*\/?>)/, (_, a, b) => `${a}${safeTitleAttr}${b}`)
      .replace(/(<meta name="twitter:description" content=")[^"]*("\s*\/?>)/, (_, a, b) => `${a}${safeDescAttr}${b}`)
      .replace('</head>', () => `  ${routeLd}\n  </head>`)
      .replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>`);

    if (route.path === '/') {
      await writeFile(resolve(distDir, 'index.html'), html);
    } else {
      const pageDir = resolve(distDir, route.path.slice(1));
      await mkdir(pageDir, { recursive: true });
      await writeFile(resolve(pageDir, 'index.html'), html);
    }
  }

  // Pre-render dedicated 404.html with noindex, follow
  const notFoundAppHtml = render('not-found');
  const notFoundTitle = 'Page Not Found | Care4 Associates';
  const notFoundDesc =
    'The requested page could not be found. Browse Care4 Associates hospitality supplies, commercial kitchen equipment, or contact our team.';
  const notFoundHtml = templateHtml
    .replace(/<title>[^<]*<\/title>/, `<title>${notFoundTitle}</title>`)
    .replace(/(<meta name="description" content=")[^"]*("\s*\/?>)/, `$1${notFoundDesc}$2`)
    .replace(/<meta name="robots" content="[^"]*"\s*\/?>/, '<meta name="robots" content="noindex, follow" />')
    .replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/, `$1${SITE_ORIGIN}/$2`)
    .replace(/(<meta property="og:title" content=")[^"]*("\s*\/?>)/, `$1${notFoundTitle}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*("\s*\/?>)/, `$1${notFoundDesc}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*("\s*\/?>)/, `$1${notFoundTitle}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*("\s*\/?>)/, `$1${notFoundDesc}$2`)
    .replace('<div id="root"></div>', `<div id="root">${notFoundAppHtml}</div>`);
  await writeFile(resolve(distDir, '404.html'), notFoundHtml);

  await rm(ssrDir, { recursive: true, force: true });
  console.log(`Pre-rendered ${ROUTES.length} static SEO routes + 404.html`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
