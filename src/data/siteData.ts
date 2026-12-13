import rawContent from './content.generated.json';
import type {
  BrandItem,
  CategoryItem,
  ContentData,
  LinenProductDetail,
  ProductCatalogCard,
  ProductDetailInfo,
  ProductHighlight,
  ProductRecord,
  CutleryLineup
} from './contentTypes';

export type {
  BrandItem,
  CategoryItem,
  CutleryLineup,
  LinenProductDetail,
  ProductCatalogCard,
  ProductDetailInfo,
  ProductHighlight,
  ProductRecord
};

export interface OfferItem {
  number: string;
  title: string;
  description: string;
}

export interface WhoWeServeItem {
  title: string;
  description: string;
  image: string;
}

const content = rawContent as unknown as ContentData;

/* ── Editable catalogue ─────────────────────────────────────────────────── */

export const CATEGORIES_DATA: CategoryItem[] = [...content.categories].sort(
  (a, b) => a.order - b.order
);

export const CATEGORY_FILTERS: string[] = CATEGORIES_DATA.map(category => category.catalogLabel);

export const BRANDS_ROWS: BrandItem[][] = content.brandRows;

/** Only visible products reach the public site. */
export const CATALOG_PRODUCTS: ProductCatalogCard[] = [...content.products]
  .filter(product => !product.hidden)
  .sort((a, b) => a.order - b.order)
  .map(product => ({
    id: product.id,
    title: product.title,
    subtitle: product.subtitle,
    details: product.details,
    image: product.image,
    category: product.category,
    brands: product.brands,
    industries: product.industries,
    factors: product.factors,
    brochure: product.brochure
  }));

const PRODUCT_RECORDS: ProductRecord[] = [...content.products].sort((a, b) => a.order - b.order);
const PRODUCT_BY_ID = new Map(PRODUCT_RECORDS.map(product => [product.id, product]));

const detailMapFor = (category: string): Record<string, LinenProductDetail> =>
  Object.fromEntries(
    PRODUCT_RECORDS.filter(product => product.category === category && product.detail).map(
      product => [product.id, product.detail as LinenProductDetail]
    )
  );

export const LINEN_PRODUCT_DETAILS = detailMapFor('Linen');
export const KITCHEN_PRODUCT_DETAILS = detailMapFor('Kitchen Equipments');
export const GUEST_PRODUCT_DETAILS = detailMapFor('Guest Amenities');
export const UTENSILS_PRODUCT_DETAILS = detailMapFor('Kitchen Utensils');
export const HOUSEKEEPING_PRODUCT_DETAILS = detailMapFor('House Keeping');
export const CHEMICAL_PRODUCT_DETAILS = detailMapFor('Cleaning Chemicals');
export const CUTLERY_PRODUCT_DETAILS = detailMapFor('Cutlery');
export const CROCKERY_PRODUCT_DETAILS = detailMapFor('Crockery');

export function linenDetailFor(productId: string): LinenProductDetail | null {
  return LINEN_PRODUCT_DETAILS[productId] ?? null;
}

/** Copy for any product, regardless of classification. */
export function productCopyFor(productId: string): LinenProductDetail | null {
  return PRODUCT_BY_ID.get(productId)?.detail ?? null;
}

export const PRODUCT_SPECS_MAP: Record<string, ProductDetailInfo> = Object.fromEntries(
  PRODUCT_RECORDS.filter(product => !product.hidden).map(product => {
    const galleryImages =
      product.galleryImages.length > 0 ? product.galleryImages : [product.image];

    return [
      product.id,
      {
        tagline: product.subtitle || product.title,
        galleryImages,
        highlights: [
          { label: 'Product', value: product.title },
          { label: 'Classification', value: product.category },
          ...product.brands.map(brand => ({ label: 'Brand', value: brand })),
          ...product.specs
        ],
        features: product.specs
      }
    ];
  })
);

export function buildCardDetail(product: ProductCatalogCard): ProductDetailInfo {
  const highlights: ProductHighlight[] = [
    { label: 'Product', value: product.title },
    { label: 'Classification', value: product.category },
    ...product.brands.map(brand => ({ label: 'Brand', value: brand }))
  ];

  return {
    tagline: product.title,
    galleryImages: [product.image],
    highlights
  };
}

/* ── Brand brochures (Product Catalogue PDFs, served from /brochures) ───── */
export const BRAND_BROCHURES: Record<string, string> = content.brandBrochures;

export function findBrochure(brands: string[]): string | null {
  for (const brand of brands) {
    const brochure = BRAND_BROCHURES[brand];
    if (brochure) return brochure;
  }
  return null;
}

/* ── Alternating brand-pill tones (blue / red) over all sorted brands ───── */
export type BrandTone = 'blue' | 'red';

export const BRAND_COLORS: Record<string, BrandTone> = (() => {
  const allBrands = Array.from(
    new Set(CATALOG_PRODUCTS.flatMap(product => product.brands))
  ).sort((a, b) => a.localeCompare(b));

  const tones: Record<string, BrandTone> = {};
  allBrands.forEach((brand, index) => {
    tones[brand] = index % 2 === 0 ? 'blue' : 'red';
  });
  return tones;
})();

export function brandColor(brand: string): BrandTone {
  return BRAND_COLORS[brand] ?? 'blue';
}

/* ── Static site copy (not editable in CMS v1) ─────────────────────────── */

export const HERO_SLIDES = [
  {
    id: 1,
    image: 'https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/heroimage_3f45b21f.webp',
    alt: 'Fine dining hospitality table setting'
  },
  {
    id: 2,
    image: 'https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/product_catalog_hero_bright.webp',
    alt: 'Hospitality tableware and equipment collection'
  },
  {
    id: 3,
    image: 'https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/FineDining.webp',
    alt: 'Hospitality catering and banquet'
  }
];

/* ── Section tagline + short write-up shown above the category grid ─────── */
export const SECTION_INTROS: Record<string, { tagline: string; writeup: string }> = {
  'Kitchen Equipments': {
    tagline: 'Built for the busiest kitchens.',
    writeup:
      'From heavy-duty cooking ranges and ovens to refrigeration, dishwashing and ventilation, we supply a complete commercial kitchen package — specified, delivered and supported across Kerala.'
  },
  'Guest Amenities': {
    tagline: 'Every detail your guests notice.',
    writeup:
      'A complete in-room collection — bathroom kits, glass covers, stationery, slippers and soaps — chosen for comfort, hygiene and quiet luxury.'
  }
};

export const ABOUT_STATS = [
  { value: '15+', label: 'Years of Experience' },
  { value: '500+', label: 'Happy Clients' },
  { value: '10000+', label: 'Products Supplied' }
];

export const WHO_WE_SERVE: WhoWeServeItem[] = [
  {
    title: 'Hotels',
    description:
      'Premium guest amenities, luxury linens and housekeeping hardware for boutique & chain hotels.',
    image: 'https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/who_we_serve_hotels.webp'
  },
  {
    title: 'Restaurants & Cafes',
    description:
      'Commercial tableware, cutlery, heavy cookware and hygiene solutions for dining operations.',
    image: 'https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/who_we_serve_restaurants.webp'
  },
  {
    title: 'Catering',
    description:
      'Reliable banquetware, chaffing systems, catering vessels and bulk logistics for large events.',
    image: 'https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/who_we_serve_catering.webp'
  }
];

export const WHAT_WE_OFFER: OfferItem[] = [
  {
    number: '1',
    title: 'One-Stop Solution',
    description:
      'From a teaspoon to a full kitchen project — complete hospitality operating supplies and equipment under one roof.'
  },
  {
    number: '2',
    title: 'Premium Brands & Quality Assured',
    description:
      'Authorized distribution of India’s and global leading brands with certified commercial durability and hygiene standards.'
  },
  {
    number: '3',
    title: 'Bulk Supply at Best Wholesale Price',
    description:
      'Direct institutional wholesale pricing, reliable volume supply, and transparent commercial procurement rates.'
  },
  {
    number: '4',
    title: 'Pan-Kerala Delivery & After-Sales Support',
    description:
      'Prompt logistics across Kerala and neighbouring states backed by dedicated service technicians and maintenance support.'
  },
  {
    number: '5',
    title: 'Complete Project Supply',
    description:
      'Full commercial kitchen equipment packages for new hotels, resorts, restaurants, and cloud kitchens — supplied, delivered, and backed by after-sales support.'
  },
  {
    number: '6',
    title: 'Expert Consultation for New Setups',
    description:
      'Professional layout planning, equipment sizing, and par-level budgeting for new hotels, resorts, restaurants, and cloud kitchens.'
  }
];

export const OFFER_TAGLINE =
  "We Don't Just Supply Equipment, We Build Kitchens that Perform.";

/** Industry segment choices shared by the contact + quote form dropdowns. */
export const INDUSTRY_OPTIONS: { value: string; label: string }[] = [
  { value: 'Hotels & Resorts', label: 'Hotels & Resorts' },
  { value: 'Restaurants & Cafes', label: 'Restaurants & Cafes' },
  { value: 'Cloud Kitchens', label: 'Cloud Kitchens' },
  { value: 'Catering', label: 'Catering Companies & Banquets' },
  { value: 'Hospitals', label: 'Hospitals & Healthcare' },
  { value: 'Industrial Canteens', label: 'Industrial & Institutional Canteens' },
  { value: 'Homestays & Retreats', label: 'Homestays & Retreat Centres' },
  { value: 'Other', label: 'Other' }
];

export const CONTACT_INFO = {
  company: 'Care4 Associates',
  addressLine1: 'Shanum, TC-26/1960, GPO Lane,',
  addressLine2: 'Statue, Thiruvananthapuram – 695 001,',
  addressLine3: 'Kerala, India.',
  fullAddress:
    'Care4 Associates, Shanum, TC-26/1960, GPO Lane, Statue, Thiruvananthapuram – 695 001, Kerala, India.',
  emails: ['care4associate@gmail.com', 'info@care4associates.com'],
  inquiryEmail: 'carefour2027@gmail.com',
  landlines: ['+91 471 245 0977', '+91 471 247 5111'],
  mobiles: ['+91 99954 65830', '+91 98470 11830'],
  whatsapp: '+91 99955 34830',
  whatsappUrl: 'https://wa.me/919995534830',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Care4+Associates,+GPO+Lane,+Statue,+Thiruvananthapuram,+Kerala+695001&t=&z=16&ie=UTF8&iwloc=&output=embed',
  mapDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Care4%20Associates%2C%20Shanum%2C%20TC-26%2F1960%2C%20GPO%20Lane%2C%20Statue%2C%20Thiruvananthapuram%20695001%2C%20Kerala%2C%20India'
};
