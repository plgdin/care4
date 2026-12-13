import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  CATALOG_PRODUCTS,
  CATEGORY_FILTERS,
  CONTACT_INFO,
  BRAND_BROCHURES,
  BRAND_COLORS,
  brandColor,
  findBrochure,
  PRODUCT_SPECS_MAP,
  buildCardDetail,
  LINEN_PRODUCT_DETAILS,
  linenDetailFor,
  KITCHEN_PRODUCT_DETAILS,
  GUEST_PRODUCT_DETAILS,
  CROCKERY_PRODUCT_DETAILS,
  SECTION_INTROS,
  BRANDS_ROWS,
  CUTLERY_PRODUCT_DETAILS,
  productCopyFor
} from './siteData';

/** Brand names that must never appear anywhere on the site. */
const FORBIDDEN_BRANDS = ['Inscape', 'Pinnacle'];

/** Classifications the client asked to keep free of supplier brand names. */
const UNBRANDED_CATEGORIES = ['Linen', 'Guest Amenities', 'Kitchen Equipments'];

const isRemoteAsset = (value: string) => /^https?:\/\/.+\.webp(\?.*)?$/i.test(value);

describe('siteData catalog integrity', () => {
  it('ensures all catalog products belong to declared category filters', () => {
    expect(CATALOG_PRODUCTS.length).toBeGreaterThan(0);
    for (const product of CATALOG_PRODUCTS) {
      expect(CATEGORY_FILTERS).toContain(product.category);
      expect(product.id).toBeTruthy();
      expect(product.title).toBeTruthy();
      expect(product.image).toBeTruthy();
      expect(Array.isArray(product.brands)).toBe(true);
      expect(Array.isArray(product.industries)).toBe(true);
      expect(Array.isArray(product.factors)).toBe(true);
    }
  });

  it('keeps every card supplied with a visible description and brand-free title', () => {
    for (const product of CATALOG_PRODUCTS) {
      expect((product.subtitle || product.details).trim(), `${product.id} description`).toBeTruthy();
      for (const brand of product.brands) {
        // Brand badge carries this information; title should describe the item only.
        expect(product.title.toLowerCase(), `${product.id} title`).not.toContain(brand.toLowerCase());
      }
    }
    expect(CATALOG_PRODUCTS.find(p => p.id === 'housekeeping-kimberly')?.title)
      .toBe('Professional Paper Products & Dispensers');
  });

  it('never exposes disallowed supplier brand names on any card', () => {
    for (const product of CATALOG_PRODUCTS) {
      const haystack = [
        product.id,
        product.title,
        product.subtitle,
        product.details,
        ...product.brands
      ].join(' ').toLowerCase();

      for (const forbidden of FORBIDDEN_BRANDS) {
        expect(haystack).not.toContain(forbidden.toLowerCase());
      }
    }
  });

  it('keeps brand names off Linen, Guest Amenities and Kitchen Equipments listings', () => {
    for (const product of CATALOG_PRODUCTS) {
      if (UNBRANDED_CATEGORIES.includes(product.category)) {
        expect(product.brands, `${product.id} must not carry a brand`).toEqual([]);
      }
    }
  });

  it('keeps every linen listing generic, unbranded and free of hotel wording', () => {
    const linen = CATALOG_PRODUCTS.filter(p => p.category === 'Linen');
    expect(linen.length).toBeGreaterThan(0);

    for (const product of linen) {
      const copy = `${product.title} ${product.subtitle} ${product.details}`.toLowerCase();
      expect(copy, `${product.id} copy`).not.toContain('hotel');
      expect(product.brands, `${product.id} must not carry a brand`).toEqual([]);

      const detail = linenDetailFor(product.id);
      expect(detail, `${product.id} needs a tagline and write-up`).not.toBeNull();
      expect(detail?.tagline.trim(), `${product.id} tagline`).toBeTruthy();
      expect(detail?.writeup.length, `${product.id} write-up`).toBeGreaterThan(0);
      expect(detail?.writeup.join(' ').toLowerCase(), `${product.id} write-up`).not.toContain('hotel');
    }

    // Every linen card gets its own photo — no recycling within the range.
    expect(new Set(linen.map(p => p.image)).size).toBe(linen.length);
    expect(Object.keys(LINEN_PRODUCT_DETAILS).sort()).toEqual(linen.map(p => p.id).sort());
  });

  it('gives every listing outside the unbranded classifications a brand', () => {
    for (const product of CATALOG_PRODUCTS.filter(p => !UNBRANDED_CATEGORIES.includes(p.category))) {
      expect(
        product.brands.length,
        `${product.id} must carry exactly one brand`
      ).toBe(1);
    }
  });

  it('removed obsolete catalog cards entirely', () => {
    const ids = new Set(CATALOG_PRODUCTS.map(p => p.id));
    expect(ids.has('utensils-pinnacle-thermal')).toBe(false);
    expect(ids.has('utensils-venus-kitchen')).toBe(false);
    expect(ids.has('housekeeping-freshnfine')).toBe(false);
  });

  it('only sells Venus brand under the Cutlery classification', () => {
    const venusCards = CATALOG_PRODUCTS.filter(p => p.brands.includes('Venus'));
    expect(venusCards.length).toBeGreaterThan(0);
    for (const product of venusCards) {
      expect(product.category).toBe('Cutlery');
    }
  });

  it('keeps every brand list sorted alphabetically', () => {
    for (const product of CATALOG_PRODUCTS) {
      const sorted = [...product.brands].sort((a, b) => a.localeCompare(b));
      expect(product.brands).toEqual(sorted);
      expect(new Set(product.brands).size).toBe(product.brands.length);
    }
  });

  it('lists one brand per listing — same product may appear under many brands', () => {
    for (const product of CATALOG_PRODUCTS) {
      expect(
        product.brands.length,
        `${product.id} must carry at most one brand`
      ).toBeLessThanOrEqual(1);
    }

    // Same product across brands stays as separate listings
    const stemwareBrands = CATALOG_PRODUCTS
      .filter(p => p.title === 'Commercial Bar & Restaurant Stemware')
      .map(p => p.brands[0]);
    expect(stemwareBrands).toEqual(['Arcoroc', 'Borosil']);
  });

  it('reuses photos responsibly: max 2 categories and 4 uses per category', () => {
    const usesByImage = new Map<string, string[]>();
    for (const product of CATALOG_PRODUCTS) {
      const hits = usesByImage.get(product.image) ?? [];
      hits.push(product.category);
      usesByImage.set(product.image, hits);
    }

    for (const [image, categories] of usesByImage) {
      const uniqueCategories = new Set(categories);
      expect(uniqueCategories.size, `image ${image} spans too many categories`).toBeLessThanOrEqual(2);
      for (const category of uniqueCategories) {
        const usesInCategory = categories.filter(c => c === category).length;
        expect(usesInCategory, `image ${image} repeats in ${category}`).toBeLessThanOrEqual(4);
      }
    }
  });

  it('provides a Product Catalogue PDF for every mapped brochure brand', () => {
    const allBrands = new Set(CATALOG_PRODUCTS.flatMap(p => p.brands));

    for (const [brand, brochurePath] of Object.entries(BRAND_BROCHURES)) {
      expect(allBrands.has(brand), `${brand} must exist in the catalog`).toBe(true);
      const isRemoteUrl = /^https?:\/\/.+\.pdf(\?.*)?$/i.test(brochurePath);
      if (!isRemoteUrl) {
        expect(
          existsSync(resolve(process.cwd(), 'public', brochurePath.replace(/^\//, ''))),
          `${brochurePath} must exist on disk`
        ).toBe(true);
      }
    }

    // Mapped brands really resolve through the helper to bucket PDFs
    expect(findBrochure(['Dinewell'])).toMatch(/\/brochures\/dinewell-catalogue\.pdf$/);
    expect(findBrochure(['Claycraft'])).toMatch(/\/brochures\/claycraft-catalogue\.pdf$/);
    expect(findBrochure(['Ocean'])).toMatch(/\/brochures\/ocean-catalogue\.pdf$/);
    expect(findBrochure(['Union'])).toMatch(/\/brochures\/union-glass-catalogue\.pdf$/);
    expect(findBrochure(['Nobody Real'])).toBeNull();
  });

  it('alternates brand pill tones blue / red across the sorted brand roster', () => {
    const sortedBrands = Array.from(new Set(CATALOG_PRODUCTS.flatMap(p => p.brands)))
      .sort((a, b) => a.localeCompare(b));

    for (const [index, brand] of sortedBrands.entries()) {
      expect(BRAND_COLORS[brand]).toBe(index % 2 === 0 ? 'blue' : 'red');
      expect(brandColor(brand)).toBe(index % 2 === 0 ? 'blue' : 'red');
    }
    expect(brandColor('Unknown Extra Brand')).toBe('blue');
  });

  it('groups commercial kitchen equipment under the Kitchen Equipments classification', () => {
    expect(CATEGORY_FILTERS).toContain('Kitchen Equipments');
    expect(CATEGORY_FILTERS).not.toContain('Engineering Equipments');

    const equipment = CATALOG_PRODUCTS.filter(p => p.category === 'Kitchen Equipments');
    expect(equipment.length).toBeGreaterThan(0);
    expect(equipment.some(p => /range|oven|chiller|hood|exhaust|griddle|fryer/i.test(p.title))).toBe(true);
    for (const product of equipment) {
      expect(`${product.title} ${product.subtitle} ${product.details}`.toLowerCase())
        .not.toContain('engineering');
    }
  });

  it('provides specifications for all products', () => {
    for (const product of CATALOG_PRODUCTS) {
      const detail = PRODUCT_SPECS_MAP[product.id] || buildCardDetail(product);

      for (const row of detail.highlights) {
        expect(row.label.trim(), `${product.id} label`).toBeTruthy();
        expect(row.value.trim(), `${product.id} value`).toBeTruthy();
      }
      expect(detail.highlights.map(row => row.label)).toEqual(
        expect.arrayContaining(['Product', 'Classification'])
      );
    }

    expect(Object.keys(PRODUCT_SPECS_MAP)).toHaveLength(CATALOG_PRODUCTS.length);
  });

  it('ensures contact information is complete and free of outdated address markers', () => {
    expect(CONTACT_INFO.landlines.length).toBe(2);
    expect(CONTACT_INFO.mobiles.length).toBe(2);
    expect(CONTACT_INFO.landlines).toContain('+91 471 245 0977');
    expect(CONTACT_INFO.landlines).toContain('+91 471 247 5111');
    expect(CONTACT_INFO.landlines).not.toContain('+91 471 245 0978');
    expect(CONTACT_INFO.mobiles[0]).toBe('+91 99954 65830');
    expect(CONTACT_INFO.mobiles[1]).toBe('+91 98470 11830');
    expect(CONTACT_INFO.whatsapp).toBe('+91 99955 34830');
    expect(CONTACT_INFO.whatsappUrl).toBe('https://wa.me/919995534830');
    expect(CONTACT_INFO.fullAddress.toLowerCase()).not.toContain('pulimoodu');
    expect(CONTACT_INFO.addressLine1.toLowerCase()).not.toContain('pulimoodu');
    expect(CONTACT_INFO.mapDirectionsUrl).toBe('https://www.google.com/maps/search/?api=1&query=Care4%20Associates%2C%20Shanum%2C%20TC-26%2F1960%2C%20GPO%20Lane%2C%20Statue%2C%20Thiruvananthapuram%20695001%2C%20Kerala%2C%20India');
  });

  it('ensures every category filter has at least one associated product', () => {
    for (const cat of CATEGORY_FILTERS) {
      const matching = CATALOG_PRODUCTS.filter(p => p.category === cat);
      expect(matching.length).toBeGreaterThan(0);
    }
  });

  it('supplies taglines and write-ups for Kitchen Equipments and Guest Amenities', () => {
    const kitchen = CATALOG_PRODUCTS.filter(p => p.category === 'Kitchen Equipments');
    const guest = CATALOG_PRODUCTS.filter(p => p.category === 'Guest Amenities');

    for (const product of [...kitchen, ...guest]) {
      const detail = productCopyFor(product.id);
      // Every Guest Amenities item has a supplied write-up; the client documented
      // the first 10 Kitchen Equipments items ("10/25 nos only now").
      if (product.category === 'Guest Amenities') {
        expect(detail, `${product.id} needs a tagline and write-up`).not.toBeNull();
        expect(detail?.tagline.trim()).toBeTruthy();
        expect(detail?.writeup.length).toBeGreaterThan(0);
        expect(GUEST_PRODUCT_DETAILS[product.id]).toBeDefined();
      }
    }

    expect(Object.keys(KITCHEN_PRODUCT_DETAILS).length).toBe(24);
    expect(Object.keys(GUEST_PRODUCT_DETAILS).length).toBe(guest.length);
    for (const detail of Object.values({ ...KITCHEN_PRODUCT_DETAILS, ...GUEST_PRODUCT_DETAILS })) {
      expect(detail.tagline.trim()).toBeTruthy();
      expect(detail.writeup.length).toBeGreaterThan(0);
    }
  });

  it('renames Dosa Plates to Dosa Plate / Dosa Tawa', () => {
    const dosa = CATALOG_PRODUCTS.find(p => p.id === 'engineering-dosa-plates');
    expect(dosa?.title).toBe('Dosa Plate / Dosa Tawa');
    expect(KITCHEN_PRODUCT_DETAILS['engineering-dosa-plates']).toBeDefined();
  });

  it('gives Kitchen Equipments and Guest Amenities distinct photos', () => {
    const kitchen = CATALOG_PRODUCTS.filter(p => p.category === 'Kitchen Equipments');
    const guest = CATALOG_PRODUCTS.filter(p => p.category === 'Guest Amenities');
    expect(kitchen.find(p => p.id === 'engineering-dough-kneader')?.image)
      .not.toBe(kitchen.find(p => p.id === 'engineering-pulverizer')?.image);
    expect(new Set(guest.map(p => p.image)).size).toBe(guest.length);
  });

  it('ships section taglines and short write-ups for the two new sections', () => {
    for (const category of ['Kitchen Equipments', 'Guest Amenities']) {
      expect(SECTION_INTROS[category]?.tagline.trim()).toBeTruthy();
      expect(SECTION_INTROS[category]?.writeup.trim()).toBeTruthy();
    }
  });

  it('carries client feature/specification tables for the brand-free ranges', () => {
    const ids = [
      ...CATALOG_PRODUCTS.filter(p => p.category === 'Linen').map(p => p.id),
      ...CATALOG_PRODUCTS.filter(p => p.category === 'Guest Amenities').map(p => p.id),
      ...Object.keys(KITCHEN_PRODUCT_DETAILS)
    ];
    for (const id of ids) {
      const info = PRODUCT_SPECS_MAP[id];
      expect(info?.features, `${id} needs a features table`).toBeDefined();
      expect(info?.features?.length, `${id} features table`).toBeGreaterThan(0);
      for (const row of info?.features ?? []) {
        expect(row.label.trim()).toBeTruthy();
        expect(row.value.trim()).toBeTruthy();
      }
    }
  });

  it('removes discontinued brands and adds the requested preferred brands', () => {
    const allLogos = BRANDS_ROWS.flat().map(b => b.name);
    for (const removed of ['Rubbermaid', 'Tork', 'Betco', 'H&H']) {
      expect(allLogos).not.toContain(removed);
    }
    for (const added of ['Finware', 'Supreme', 'Venus', 'Poly Guard', 'Rudra', 'Sujata', 'Zanuff Corvus', 'KMW', 'Kenford', 'Varmora']) {
      expect(allLogos).toContain(added);
    }
    for (const row of BRANDS_ROWS) {
      expect(row.length).toBe(6);
      for (const brand of row) {
        if (!isRemoteAsset(brand.logo)) {
          expect(existsSync(resolve(process.cwd(), 'public', brand.logo.replace(/^\//, '')))).toBe(true);
        }
      }
    }
  });

  it('gives Cutlery brands distinct photos, copy, specifications, and Spoon/Fork/Knife lineups', () => {
    const cutlery = CATALOG_PRODUCTS.filter(p => p.category === 'Cutlery');
    expect(cutlery.map(p => p.id).sort()).toEqual([
      'cutlery-fns',
      'cutlery-shapes',
      'cutlery-supreme',
      'cutlery-venus'
    ]);

    expect(new Set(cutlery.map(p => p.image)).size).toBe(cutlery.length);
    for (const product of cutlery) {
      if (!isRemoteAsset(product.image)) {
        expect(
          existsSync(resolve(process.cwd(), 'public', product.image.replace(/^\//, ''))),
          `${product.image} must exist on disk`
        ).toBe(true);
      }

      const copy = productCopyFor(product.id);
      expect(copy, `${product.id} needs tagline & write-up`).not.toBeNull();
      expect(copy?.tagline.trim()).toBeTruthy();
      expect(copy?.writeup.length).toBeGreaterThan(0);
      expect(copy?.lineup?.spoons.length).toBeGreaterThan(0);
      expect(copy?.lineup?.forks.length).toBeGreaterThan(0);
      expect(copy?.lineup?.knives.length).toBeGreaterThan(0);
      expect(CUTLERY_PRODUCT_DETAILS[product.id]).toBeDefined();
    }
  });

  it('supplies revamped images, copy, and product portfolios for all Crockery brands', () => {
    const crockery = CATALOG_PRODUCTS.filter(p => p.category === 'Crockery');
    const crockeryBrands = new Set(crockery.flatMap(p => p.brands));
    expect(Array.from(crockeryBrands).sort()).toEqual([
      'Arcoroc',
      'Ariane',
      'Bharath Potteries',
      'Borosil',
      'Cello',
      'Claycraft',
      'Dinewell',
      'Finware',
      'JCPL',
      'Ocean',
      'Servewell',
      'Superware',
      'Union',
      'V4',
      'Yera'
    ]);

    for (const product of crockery) {
      if (!isRemoteAsset(product.image)) {
        expect(
          existsSync(resolve(process.cwd(), 'public', product.image.replace(/^\//, ''))),
          `${product.image} must exist on disk`
        ).toBe(true);
      }

      const copy = productCopyFor(product.id);
      expect(copy, `${product.id} needs tagline, write-up & portfolio`).not.toBeNull();
      expect(copy?.tagline.trim()).toBeTruthy();
      expect(copy?.writeup.length).toBeGreaterThan(0);
      expect(copy?.portfolio?.length).toBeGreaterThan(0);
      expect(CROCKERY_PRODUCT_DETAILS[product.id]).toBeDefined();
    }
  });

  it('updates Kitchen Utensils brands (Varmora, Nilkamal, Sujata; removes Anchor & Hem)', () => {
    const utensils = CATALOG_PRODUCTS.filter(p => p.category === 'Kitchen Utensils');
    const utensilBrands = new Set(utensils.flatMap(p => p.brands));
    expect(utensilBrands.has('Anchor Utensils')).toBe(false);
    expect(utensilBrands.has('Hem')).toBe(false);
    expect(utensilBrands.has('Cambro Nilkamal')).toBe(false);
    expect(utensilBrands.has('Varmora')).toBe(true);
    expect(utensilBrands.has('Nilkamal')).toBe(true);
    expect(utensilBrands.has('Sujata')).toBe(true);

    const utensilsAndHousekeeping = CATALOG_PRODUCTS.filter(
      p => p.category === 'Kitchen Utensils' || p.category === 'House Keeping'
    );
    for (const product of utensilsAndHousekeeping) {
      expect(product.details.toLowerCase(), `${product.id} placeholder details`).not.toContain('supports food preparation');
      const copy = productCopyFor(product.id);
      expect(copy, `${product.id} needs tagline, write-up & portfolio`).not.toBeNull();
      expect(copy?.portfolio?.length, `${product.id} portfolio`).toBeGreaterThan(0);

      const specs = PRODUCT_SPECS_MAP[product.id]?.features ?? [];
      expect(specs.length, `${product.id} specs`).toBeGreaterThan(0);
      expect(specs.some(row => /1,200 W|nominal thickness/i.test(row.value))).toBe(false);
    }
  });

});
