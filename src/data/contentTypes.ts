/** Shared content types used by the public site, the admin UI and the CMS API. */

export interface CategoryItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  /** The value stored on products (`product.category`). */
  catalogLabel: string;
  order: number;
}

export interface BrandItem {
  name: string;
  logo: string;
  scale?: number;
}

export interface ProductCatalogCard {
  id: string;
  title: string;
  subtitle: string;
  details: string;
  image: string;
  category: string;
  brands: string[];
  industries: string[];
  factors: string[];
  brochure?: string | null;
}

export interface CutleryLineup {
  spoons: string[];
  forks: string[];
  knives: string[];
}

export interface LinenProductDetail {
  tagline: string;
  writeup: string[];
  lineup?: CutleryLineup;
  portfolio?: string[];
}

export interface ProductHighlight {
  label: string;
  value: string;
}

export interface ProductDetailInfo {
  tagline: string;
  galleryImages: string[];
  highlights: ProductHighlight[];
  /** Item-only specification rows (no Product / Classification / Brand). */
  features?: ProductHighlight[];
}

export interface ProductRecord extends ProductCatalogCard {
  detail: LinenProductDetail | null;
  galleryImages: string[];
  specs: ProductHighlight[];
  brochure: string | null;
  hidden: boolean;
  order: number;
}

export interface ContentData {
  version: number;
  updatedAt: string;
  categories: CategoryItem[];
  brandRows: BrandItem[][];
  brandBrochures: Record<string, string>;
  products: ProductRecord[];
}
