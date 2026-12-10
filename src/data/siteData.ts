export interface CategoryItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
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
}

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


export const HERO_SLIDES = [
  {
    id: 1,
    image: '/images/heroimage_3f45b21f.webp',
    alt: 'Fine dining hospitality table setting'
  },
  {
    id: 2,
    image: '/images/product_catalog_hero_bright.webp',
    alt: 'Hospitality tableware and equipment collection'
  },
  {
    id: 3,
    image: '/images/FineDining.webp',
    alt: 'Hospitality catering and banquet'
  }
];

export const CATEGORIES_DATA: CategoryItem[] = [
  {
    id: 'crockery',
    title: 'Crockery',
    subtitle: 'Dining essentials, bone china & melamine collections.',
    image: '/images/crockery_category_tableware.webp'
  },
  {
    id: 'cutlery',
    title: 'Cutlery',
    subtitle: 'Mirror & satin finished stainless steel flatware.',
    image: '/images/cutlery_category_flatware.webp'
  },
  {
    id: 'linen',
    title: 'Linen',
    subtitle: 'Luxury combed cotton bath towels, bed sheets & drapes.',
    image: '/images/luxury_hotel_linen.webp'
  },
  {
    id: 'guest-amenities',
    title: 'Guest Amenities',
    subtitle: 'In-room soaps, slippers, dental kits & comforts.',
    image: '/images/hotel_bath_slippers.webp'
  },
  {
    id: 'kitchen-utensils',
    title: 'Kitchen Utensils',
    subtitle: 'Heavy-gauge commercial cookware, chef knives & prep tools.',
    image: '/images/kitchen_utensils_category.webp'
  },
  {
    id: 'housekeeping',
    title: 'Housekeeping',
    subtitle: 'Janitorial hardware, carts, bins, tissue & room care.',
    image: '/images/category_housekeeping.webp'
  },
  {
    id: 'cleaning-chemicals',
    title: 'Cleaning Chemicals',
    subtitle: 'ISO concentrated degreasers, floor care & sanitizers.',
    image: '/images/commercial_cleaning_chemicals.webp'
  },
  {
    id: 'kitchen-equipments',
    title: 'Kitchen Equipments',
    subtitle: 'Heavy duty commercial cooking ranges, chillers, ovens, fresh air & exhaust systems, industrial hood, griddles, fryers etc.',
    image: '/images/commercial_kitchen_equipment.webp'
  }
];

export const BRANDS_ROWS: BrandItem[][] = [
  [
    { name: 'Dinewell', logo: '/images/dinewell_logo_clean.webp', scale: 0.92 },
    { name: 'Borosil', logo: '/images/borosil_logo_clean.svg', scale: 0.95 },
    { name: 'Ariane', logo: '/images/ariane_logo_clean.svg', scale: 1.0 },
    { name: 'Bharath Potteries', logo: '/images/bharath_potteries_logo_clean.webp', scale: 1.05 },
    { name: 'MILTON', logo: '/images/milton_logo_clean.webp', scale: 0.9 },
    { name: 'Prestige', logo: '/images/prestige_logo_clean.svg', scale: 0.95 }
  ],
  [
    { name: 'Varmora', logo: '/images/varmora_logo_clean.svg', scale: 1.0 },
    { name: 'Diversey', logo: '/images/diversey_logo_clean.svg', scale: 1.0 },
    { name: 'Ocean', logo: '/images/ocean_logo_clean.svg', scale: 0.95 },
    { name: 'Nilkamal', logo: '/images/cambro_logo_clean.svg', scale: 0.92 },
    { name: 'FRESH N FINE', logo: '/images/fresh_n_fine_clean.webp', scale: 0.92 },
    { name: 'SAC Chemicals', logo: '/images/sac_chemicals_logo_clean.webp', scale: 0.95 }
  ],
  [
    { name: 'CONTA', logo: '/images/conta_logo_clean.webp', scale: 0.92 },
    { name: 'Kimberly-Clark', logo: '/images/kimberly_clark_logo_clean.webp', scale: 0.92 },
    { name: '3M', logo: '/images/3m_logo_clean.webp', scale: 0.85 },
    { name: 'Finware', logo: '/images/finware_logo_clean.svg', scale: 1.0 },
    { name: 'Supreme', logo: '/images/supreme_logo_clean.svg', scale: 1.0 },
    { name: 'Venus', logo: '/images/venus_logo_clean.svg', scale: 1.0 }
  ],
  [
    { name: 'Poly Guard', logo: '/images/poly_guard_logo_clean.svg', scale: 1.0 },
    { name: 'Rudra', logo: '/images/rudra_logo_clean.svg', scale: 1.0 },
    { name: 'Sujata', logo: '/images/sujata_logo_clean.svg', scale: 1.0 },
    { name: 'Zanuff Corvus', logo: '/images/zanuff_corvus_logo_clean.svg', scale: 1.0 },
    { name: 'KMW', logo: '/images/kmw_logo_clean.svg', scale: 1.0 },
    { name: 'Kenford', logo: '/images/kenford_logo_clean.svg', scale: 1.0 }
  ]
];

export const CATALOG_PRODUCTS: ProductCatalogCard[] = [
  {
    id: 'crockery-ariane',
    title: 'Fine Porcelain Tableware',
    subtitle: 'Designed for Hospitality',
    details: '100% vegetarian, bone-ash-free fine porcelain engineered for chip-resistant commercial strength from casual dining to luxury banquets.',
    image: '/images/crockery_ariane.webp',
    category: 'Crockery',
    brands: ['Ariane'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-arcoroc',
    title: 'Tableware & Drinkware',
    subtitle: 'Commercial-Grade Glassware, Made Everyday Proof',
    details: 'Fully tempered commercial-grade glassware, tumblers, jugs, and durable tableware engineered for daily high-turnover HORECA service.',
    image: '/images/crockery_arcoroc_tableware.webp',
    category: 'Crockery',
    brands: ['Arcoroc'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-stemware-arcoroc',
    title: 'Commercial Bar & Restaurant Stemware',
    subtitle: 'Commercial-Grade Glassware, Made Everyday Proof',
    details: 'Commercial-grade tempered barware, wine and champagne stemware, beer glasses, decanters, and everyday-proof hospitality drinkware.',
    image: '/images/crockery_arcoroc_stemware.webp',
    category: 'Crockery',
    brands: ['Arcoroc'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-stemware-borosil',
    title: 'Commercial Bar & Restaurant Stemware',
    subtitle: 'Solutions for Everyday Living',
    details: '100% pure borosilicate glassware resisting extreme thermal shock from freezer to microwave or direct flame — non-porous, stain-resistant, and BPA-free.',
    image: '/images/crockery_borosil_stemware.webp',
    category: 'Crockery',
    brands: ['Borosil'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-bharat',
    title: 'Commercial Crockery',
    subtitle: 'Refined Bone China Tableware, Trusted by Top Hotels & Caterers',
    details: 'Lightweight, translucent fine bone china by Bharat Potteries Ltd., engineered for commercial hospitality from classic whites to banquet-ready designs.',
    image: '/images/crockery_bharath.webp',
    category: 'Crockery',
    brands: ['Bharath Potteries'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-borosil',
    title: 'Glassware & Opalware',
    subtitle: 'Solutions for Everyday Living',
    details: '100% pure borosilicate glassware, bottles, tumblers, carafes, and storage jars — thermal shock resistant, non-porous, stain-resistant, and BPA-free.',
    image: '/images/crockery_borosil.webp',
    category: 'Crockery',
    brands: ['Borosil'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-cello',
    title: 'Hospitality Tableware',
    subtitle: 'Chip-Resistant Food-Grade Melamine',
    details: 'Lightweight, shatterproof, stackable melamine dinnerware in White, Black, Onyx, Terracotta, Muddy & Walnut for high-traffic HoReCa dining.',
    image: '/images/crockery_cello.webp',
    category: 'Crockery',
    brands: ['Cello'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-claycraft',
    title: 'Fine Tableware',
    subtitle: 'Artistry in Every Serve — A Synonym for Quality Tableware',
    details: 'Lead- and cadmium-free commercial ceramic tableware with reinforced edges, stackable silhouettes, and scratch-resistant glaze for hotels and banquets.',
    image: '/images/crockery_claycraft.webp',
    category: 'Crockery',
    brands: ['Claycraft'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-dinewell',
    title: 'Dinnerware Collection',
    subtitle: 'Elegance On Every Table',
    details: 'Premium melamine and ceramic crockery trusted by HORECA for elegant design, durable quality, and refined presentation across every table and event.',
    image: '/images/dinewell_melamine_platters.webp',
    category: 'Crockery',
    brands: ['Dinewell'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-finware',
    title: '100% Melamine Collection',
    subtitle: 'Modern Style. Unbreakable Strength — Tough, Light, Refined',
    details: '100% food-grade, BPA-free melamine tableware combining upscale designer styling with shatterproof, stain-resistant, stackable, dishwasher-safe durability.',
    image: '/images/crockery_finware.webp',
    category: 'Crockery',
    brands: ['Finware'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-jcpl',
    title: 'Commercial Dinnerware',
    subtitle: 'Crafted Perfection — Fine Porcelain Tableware',
    details: 'Commercial-grade fine porcelain by Jaipur Ceramics — from crisp classic whiteware to handcrafted reactive glazes, microwave-, oven-, and dishwasher-safe.',
    image: '/images/crockery_jcpl.webp',
    category: 'Crockery',
    brands: ['JCPL'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-ocean',
    title: 'Commercial Glassware & Stemware',
    subtitle: 'Cheers to Beyond Ordinary Everyday',
    details: 'Thailand-based commercial glassware delivering brilliant clarity, timeless poise, and heavy-duty durability for luxury dining and premier hospitality.',
    image: '/images/crockery_ocean.webp',
    category: 'Crockery',
    brands: ['Ocean'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-servewell',
    title: 'Melamine Tableware',
    subtitle: 'Come, Serve Happiness',
    details: '100% food-grade melamine dinnerware & displayware — chip- and stain-resistant, dishwasher-safe, built for hot and cold service across hotels and caterers.',
    image: '/images/crockery_servewell.webp',
    category: 'Crockery',
    brands: ['Servewell'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-superware',
    title: 'Heavy-Duty Buffetware',
    subtitle: 'Quality the World Trusts — 100% Pure Melamine',
    details: 'Global 100% food-grade melamine tableware engineered to resist breaking, cracking, and chipping — dishwasher-safe and heat-resistant up to 140°C.',
    image: '/images/crockery_superware.webp',
    category: 'Crockery',
    brands: ['Superware'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-union',
    title: 'Hospitality Glassware',
    subtitle: 'Made for Everyday Dining and Shared Moments',
    details: 'High-quality food-safe glassware with crystal-clear finish, lightweight balance, and daily-wear strength for busy hotels, banquets, cafes, and restaurants.',
    image: '/images/commercial_union_glassware.webp',
    category: 'Crockery',
    brands: ['Union'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-v4',
    title: 'Banquet & Catering Tableware',
    subtitle: 'Experience Innovation — Strong. Safe. Smart',
    details: 'Unbreakable 100% food-grade recyclable polycarbonate (PC) & polypropylene (PP) commercial kitchenware and tableware for HoReCa venues.',
    image: '/images/crockery_v4.webp',
    category: 'Crockery',
    brands: ['V4'],
    industries: [],
    factors: []
  },
  {
    id: 'crockery-yera',
    title: 'Commercial Foodservice Glassware',
    subtitle: 'Rooted in Science, Crafted for Life — Celebrate Every Day with Yera',
    details: 'Food-safe Indian glassware crafted with brilliant clarity and lasting shine — from drinkware and tumblers to airtight storage jars and dispenser sets.',
    image: '/images/crockery_yera.webp',
    category: 'Crockery',
    brands: ['Yera'],
    industries: [],
    factors: []
  },
  {
    id: 'cutlery-fns',
    title: 'Luxury Cutlery Collection',
    subtitle: 'Where Elegance Meets Everyday Dining',
    details: 'Heavy-gauge 2.5mm–5mm stainless steel flatware with a lifetime rust-proof guarantee, in mirror, matte, PVD, and 24K gold finishes.',
    image: '/images/cutlery_fns_distinct.jpg',
    category: 'Cutlery',
    brands: ['FNS'],
    industries: [],
    factors: []
  },
  {
    id: 'cutlery-shapes',
    title: 'Commercial Flatware',
    subtitle: 'Designed to Shine, Crafted to Endure',
    details: 'Heavy-gauge HORECA spoons, forks, and knives in mirror, satin, and brushed finishes with custom branding across 7 signature collections.',
    image: '/images/cutlery_shapes_horeca.webp',
    category: 'Cutlery',
    brands: ['Shapes'],
    industries: [],
    factors: []
  },
  {
    id: 'cutlery-supreme',
    title: 'Foodservice Cutlery',
    subtitle: 'Quality is What Makes a Difference.',
    details: 'Heavy-duty mirror-polished 202 and 304 food-grade stainless steel flatware across classic Elegance, Olympus, Hammered, and Marino lines.',
    image: '/images/cutlery_supreme_foodservice.webp',
    category: 'Cutlery',
    brands: ['Supreme'],
    industries: [],
    factors: []
  },
  {
    id: 'cutlery-venus',
    title: 'Hospitality Cutlery',
    subtitle: 'Setting the Gold Standard in Luxury Hotel Dining.',
    details: 'Heavy-gauge stainless steel hotel flatware in mirror, satin, and luxury PVD gold, rose-gold, or black finishes across 19 signature series.',
    image: '/images/cutlery_venus_hotelware.webp',
    category: 'Cutlery',
    brands: ['Venus'],
    industries: [],
    factors: []
  },
  {
    id: 'linen-bath-mats',
    title: 'Bath Mats',
    subtitle: 'Naturally dry. Effortlessly clean.',
    details: 'Plush, quick-drying bath mats with a non-slip grip that keep bathroom floors dry, safe and comfortable.',
    image: '/images/linen/linen-bath-mats.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-bath-towels',
    title: 'Bath Towels',
    subtitle: 'Purely absorbent. Naturally soft.',
    details: 'Fast-absorbing, quick-drying bath towels woven for everyday comfort and lasting freshness.',
    image: '/images/linen/linen-bath-towels.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-bed-covers',
    title: 'Bed Covers',
    subtitle: 'Smooth, breathable luxury designed for deep rest.',
    details: 'Smooth, breathable bed covers with cool, airy weaves for comfortable sleep in every season.',
    image: '/images/linen/linen-bed-covers.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-bed-sheets',
    title: 'Bed Sheets',
    subtitle: 'Pure comfort, for restful sleep.',
    details: 'Cool, crisp bed sheets woven from long-staple fibres for breathable softness and enduring strength.',
    image: '/images/linen/linen-bed-sheets.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-carpets',
    title: 'Carpets',
    subtitle: 'Unmatched durability underfoot.',
    details: 'Plush, commercial-grade carpets that balance underfoot softness with enduring resilience.',
    image: '/images/linen/linen-carpets.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-curtains',
    title: 'Curtains',
    subtitle: 'Draped in elegance. Designed for comfort.',
    details: 'Gracefully draped curtains with blackout and sheer options for privacy, light control and quiet comfort.',
    image: '/images/linen/linen-curtains.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-cushions',
    title: 'Decorative Cushions',
    subtitle: 'Handpicked textures, crafted for everyday living.',
    details: 'Textured decorative cushions that bring warmth, personality and soft support to every seating area.',
    image: '/images/linen/linen-cushions.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-decorative-throws',
    title: 'Decorative Throws',
    subtitle: 'Woven for warmth. Styled for living.',
    details: 'Softly textured throws that add warmth, colour and an inviting layer to beds, sofas and reading corners.',
    image: '/images/linen/linen-decorative-throws.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-duvets',
    title: 'Duvets',
    subtitle: 'Soft. Plush. Perfect.',
    details: 'Lofty, plush duvets that give every bed a neat, inviting finish and a perfect night’s sleep.',
    image: '/images/linen/linen-duvets.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-face-towels',
    title: 'Face Towels',
    subtitle: 'Softness your skin deserves.',
    details: 'Ultra-soft face towels woven for gentle comfort and reliable absorbency against delicate skin.',
    image: '/images/linen/linen-face-towels.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-hand-towels',
    title: 'Hand Towels',
    subtitle: 'Gentle care in every touch.',
    details: 'Soft, highly absorbent hand towels that dry quickly and stay fresh between uses.',
    image: '/images/linen/linen-hand-towels.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-mattress-protectors',
    title: 'Mattress Protectors',
    subtitle: 'Invisible protection, total comfort.',
    details: 'Fitted, machine-washable mattress protectors that shield every mattress from spills, allergens and daily wear.',
    image: '/images/linen/linen-mattress-protectors.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-pillow-covers',
    title: 'Pillow Covers',
    subtitle: 'Pure white, perfect sleep.',
    details: 'Crisp white pillow covers with strong stitching that stay bright, wash after wash.',
    image: '/images/linen/linen-pillow-covers.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-pillows',
    title: 'Pillows',
    subtitle: 'Sleep better. Wake happier.',
    details: 'Supportive pillows in soft, medium and firm options, filled to stay plump night after night.',
    image: '/images/linen/linen-pillows.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-pool-towels',
    title: 'Pool Towels',
    subtitle: 'Soft. Thick. Poolside perfect.',
    details: 'Extra-large, super-absorbent pool towels in solid colours and stripes, made for poolside, beach and spa.',
    image: '/images/linen/linen-pool-towels.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'linen-rugs',
    title: 'Rugs',
    subtitle: 'Step into luxury.',
    details: 'Warm, elegant rugs in classic and modern designs, built for daily use and heavy foot traffic.',
    image: '/images/linen/linen-rugs.webp',
    category: 'Linen',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-toilet-rolls-wcbands',
    title: 'Toilet Rolls & WC Bands',
    subtitle: '',
    details: 'toilet rolls and wc bands provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/toilet_rolls_wc_bands.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-glass-covers-coasters',
    title: 'Glass Covers & Glass Coasters',
    subtitle: '',
    details: 'glass covers and glass coasters provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/glass_covers_coasters.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-bathroom-kits',
    title: 'Bathroom Guest Kits',
    subtitle: '',
    details: 'bathroom guest kits provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/bathroom_guest_kit.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-sewing-medical-kits',
    title: 'Sewing & Medical Kits',
    subtitle: '',
    details: 'sewing and medical kits provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/sewing_medical_kits.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-guest-stationery',
    title: 'Guest Stationery & Folders',
    subtitle: '',
    details: 'guest stationery and folders provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/guest_stationery_and_folders.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-table-sundries',
    title: 'Table & Guest Sundries',
    subtitle: '',
    details: 'table and guest sundries provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/table_guest_sundries.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-liquids-soaps',
    title: 'Liquid Amenities & Soaps',
    subtitle: '',
    details: 'liquid amenities and soaps provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/liquid_amenities_and_soap.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-hygiene-laundry-essentials',
    title: 'Hygiene Bags & Laundry Essentials',
    subtitle: '',
    details: 'hygiene bags and laundry essentials provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/hygiene_bag_and_laundry_essentials.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'amenities-bath-slippers',
    title: 'Bath Slippers',
    subtitle: '',
    details: 'bath slippers provides a useful in-room or bathroom item for hotel guests.',
    image: '/images/hotel_bath_slippers.webp',
    category: 'Guest Amenities',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-alltime-ingredient-bins',
    title: 'Ingredient Storage Bins',
    subtitle: 'Smart Storage. Smart Living.',
    details: 'High-quality, BPA-free, food-grade plastic storage bins and kitchenware by Alltime Plastics designed for strong, durable daily commercial use.',
    image: '/images/alltime_ingredient_bins.webp',
    category: 'Kitchen Utensils',
    brands: ['All Time'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-alltime-storage',
    title: 'Food Storage Containers',
    subtitle: 'Smart Storage. Smart Living.',
    details: 'Strong, durable, and food-safe BPA-free plastic containers, colanders, scoops, and kitchen storage solutions built for daily hospitality service.',
    image: '/images/alltime_food_storage.webp',
    category: 'Kitchen Utensils',
    brands: ['All Time'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-varmora',
    title: 'Food Storage Containers & Insulated Kitchenware',
    subtitle: '100% Virgin, Food-Grade, BPA-Free Kitchenware',
    details: 'Food-grade, BPA-free modular airtight storage containers, insulated casseroles, and kitchen utility ware by Varmora Plastech for commercial kitchens.',
    image: '/images/varmora_kitchenware.webp',
    category: 'Kitchen Utensils',
    brands: ['Varmora'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-bakers',
    title: 'Culinary Prep & Pastry Tools',
    subtitle: 'World-Class Equipment for Modern Hospitality',
    details: 'Professional culinary prep and pastry tools: stainless steel whisks, dough scrapers, silicone spatulas, baking sheets, pastry nozzles and cake rings.',
    image: '/images/commercial_bakery_pastry_tools.webp',
    category: 'Kitchen Utensils',
    brands: ['Bakers'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-cambro-gn-pans',
    title: 'GN Food Pans',
    subtitle: 'Move Smart. Stack Strong. Store Safe.',
    details: 'Durable, value-for-money plastic moulded crates, modular bins, ice boxes, and food storage utilities engineered by Nilkamal for busy kitchens.',
    image: '/images/cambro_food_pans.webp',
    category: 'Kitchen Utensils',
    brands: ['Nilkamal'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-cambro-ingredient-bins',
    title: 'Ingredient Bins',
    subtitle: 'Move Smart. Stack Strong. Store Safe.',
    details: 'Heavy-duty moulded crates, modular storage bins, pallets, and utility carts built by Nilkamal for safe, long-lasting kitchen storage.',
    image: '/images/cambro_ingredient_bins.webp',
    category: 'Kitchen Utensils',
    brands: ['Nilkamal'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-chafing-mosaic',
    title: 'Commercial Roll-Top Chafing Dishes & Buffet Stations',
    subtitle: 'Curated Stainless Steel Kitchen, Dining & Bar Essentials',
    details: 'Curated high-grade stainless steel dining, bar, serving platters, and cutlery essentials engineered by Mosaic Houseware for HORECA kitchens.',
    image: '/images/mosaic.webp',
    category: 'Kitchen Utensils',
    brands: ['Mosaic'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-chafing-pradeep',
    title: 'Commercial Roll-Top Chafing Dishes & Buffet Stations',
    subtitle: 'Built for Durability — Engineered in Detail.',
    details: 'End-to-end stainless steel chafing dishes, buffet warmers, urns, and cookpots engineered by Pradeep Stainless for speed, hygiene, and durability.',
    image: '/images/pradeep_chafing_dishes.webp',
    category: 'Kitchen Utensils',
    brands: ['Pradeep'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-godrej-cartini',
    title: 'Professional Knives',
    subtitle: 'Every Cut Is A Creation — Sharp. Strong. Stylish.',
    details: 'High-quality stainless steel knives and culinary scissors with sharp, long-lasting blades and ergonomic handles trusted by Godrej Cartini.',
    image: '/images/professional_knives_godrej.webp',
    category: 'Kitchen Utensils',
    brands: ['Godrej Cartini'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-haccp-boards-alltime',
    title: 'HACCP Color-Coded Commercial Cutting Boards',
    subtitle: 'Smart Storage. Smart Living.',
    details: 'High-quality, BPA-free, food-grade chopping boards and prep essentials by Alltime Plastics designed for safe, hygienic daily kitchen use.',
    image: '/images/alltime_cutting_board.webp',
    category: 'Kitchen Utensils',
    brands: ['All Time'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-haccp-boards-cambro',
    title: 'HACCP Color-Coded Commercial Cutting Boards',
    subtitle: 'Move Smart. Stack Strong. Store Safe.',
    details: 'Commercial plastic moulded prep utilities, utility carts, and storage solutions by Nilkamal crafted for comfortable, long-lasting kitchen service.',
    image: '/images/commercial_cutting_boards.webp',
    category: 'Kitchen Utensils',
    brands: ['Nilkamal'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-indigo',
    title: 'Commercial Kitchenware',
    subtitle: 'Excellence in Hotelware, Houseware and Beyond',
    details: 'Precision-crafted commercial metalware, buffetware, sizzlers, bakeware, and serving solutions by Indigo Metalware built for enduring HORECA performance.',
    image: '/images/commercial_kitchenware_indigo.webp',
    category: 'Kitchen Utensils',
    brands: ['Indigo'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-kenford',
    title: 'Kitchen Prep Accessories',
    subtitle: 'Where Elegance Meets Durability',
    details: 'Commercial food-grade polycarbonate, melamine, PP, and ABS GN pans, dough storage boxes, glass racks, and kitchen prep supplies by Kenford.',
    image: '/images/kitchen_prep_accessories.webp',
    category: 'Kitchen Utensils',
    brands: ['Kenford'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-kmw',
    title: 'Hospitality Metalware & Bakeware',
    subtitle: 'Trusted by the World’s Finest Kitchens — The Global Standard in Hospitality Metalware.',
    details: 'Heavy-duty, precision-made steel and metal cookware, bakeware, barware, and pizzaware with rust-proof coating by KMW Metal.',
    image: '/images/kmw_metalware.webp',
    category: 'Kitchen Utensils',
    brands: ['KMW'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-milton',
    title: 'Commercial Kitchenware',
    subtitle: 'Thermosteel Innovation for Kitchen, Dining & Service',
    details: 'Food-grade SS 304, leak-proof, BPA-free kitchenware, flasks, insulated casseroles, and Thermosteel vacuum-insulated containers by Milton.',
    image: '/images/commercial_kitchenware_milton.webp',
    category: 'Kitchen Utensils',
    brands: ['Milton'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-mosaic',
    title: 'Commercial Kitchen Vessels',
    subtitle: 'Curated Stainless Steel Kitchen, Dining & Bar Essentials',
    details: 'High-grade stainless steel cookware, colanders, cutlery holders, and serving essentials designed by Mosaic Houseware for modern HORECA kitchens.',
    image: '/images/commercial_stockpots.webp',
    category: 'Kitchen Utensils',
    brands: ['Mosaic'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-polyguard-containers',
    title: 'Food Containers',
    subtitle: 'Unbreakable Trust',
    details: '100% food-grade, BPA-free virgin plastic airtight containers, jars, and kitchen essentials built strong, unbreakable, and easy to clean by Polyguard.',
    image: '/images/commercial_food_storage_containers.webp',
    category: 'Kitchen Utensils',
    brands: ['Polyguard'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-polyguard-bins',
    title: 'Brooms, Dust Pans & Cleaning Tools',
    subtitle: 'Unbreakable Trust',
    details: 'Strong, unbreakable, lightweight virgin plastic brooms, dust pans, toilet brushes, wipers, boxes, and dustbins designed by Polyguard for daily commercial use.',
    image: '/images/polyguard_cleaning_tools.webp',
    category: 'Kitchen Utensils',
    brands: ['Polyguard'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-pradeep',
    title: 'Catering Degchis & Vessels',
    subtitle: 'Built for Durability — Engineered in Detail.',
    details: 'End-to-end stainless steel stockpots, cookpots, tri-ply cookware, steamers, and milk boilers built by Pradeep Stainless for institutional kitchens.',
    image: '/images/pradeep_catering_degchis.webp',
    category: 'Kitchen Utensils',
    brands: ['Pradeep'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-prestige',
    title: 'Cookware & Kitchen Appliances',
    subtitle: 'The Heart of Every Indian Kitchen',
    details: 'Pressure cookers, cooktops, electric kettles, grills, coffee makers, and smart kitchen appliances by Prestige built for lasting performance and energy efficiency.',
    image: '/images/prestige_commercial_cookware.webp',
    category: 'Kitchen Utensils',
    brands: ['Prestige'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-rena',
    title: 'Professional Knives & Prep Blades',
    subtitle: 'A Cut Above The Rest — Make Every Chop Effortless',
    details: 'Hardened and tempered high-grade rust-resistant stainless steel chef knives, choppers, slicers, and ergonomic prep blades by Rena.',
    image: '/images/rena_commercial_knives.webp',
    category: 'Kitchen Utensils',
    brands: ['Rena'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-rudra',
    title: 'Commercial Kitchenware',
    subtitle: 'Cook. Serve. Store. In Style',
    details: 'Commercial-grade stainless steel triply cookware, multi kadais, insulated carriers, and canisters crafted by Rudra Kitchen World for continuous heavy service.',
    image: '/images/rudra_commercial_kitchenware.webp',
    category: 'Kitchen Utensils',
    brands: ['Rudra'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-sujata',
    title: 'Commercial Mixers & Blenders',
    subtitle: 'Power. Performance. Perfection',
    details: 'Heavy-duty juicers, mixer grinders, hand blenders, and commercial kitchen appliances renowned for Sujata reliability and performance.',
    image: '/images/commercial_mixers_blenders.webp',
    category: 'Kitchen Utensils',
    brands: ['Sujata'],
    industries: [],
    factors: []
  },
  {
    id: 'utensils-zanuff',
    title: 'Commercial Cookware & GN Pans',
    subtitle: 'Back-of-House & Front-of-House HoReCa Cookware Partner',
    details: 'Heavy-duty commercial non-stick frying pans, cook pots, GN pans, chafing dishes, and buffet solutions by Zanuff-Corvus for hotels and caterers.',
    image: '/images/zanuff_corvus_cookware.webp',
    category: 'Kitchen Utensils',
    brands: ['Zanuff Corvus'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-cambro',
    title: 'Housekeeping Trolleys',
    subtitle: 'Store Safe. Serve Smart. Stay Ready.',
    details: 'Commercial hospitality carts and trolleys built for food preparation, serving, bussing, and housekeeping transport.',
    image: '/images/housekeeping_service_cart.webp',
    category: 'House Keeping',
    brands: ['Nilkamal'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-conta',
    title: 'Utility Bins & Segregation',
    subtitle: 'Your Cleaning & Hygiene Partner',
    details: 'Quality cleaning and hygiene products catering to housekeeping teams, facility managers, hotels, hospitals, and offices.',
    image: '/images/housekeeping_conta_bins.webp',
    category: 'House Keeping',
    brands: ['Conta'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-dabur',
    title: 'Facility Hygiene & Air Fresheners',
    subtitle: 'Complete Hygiene & Freshness with Dabur Home Care',
    details: 'Effective germ protection and long-lasting fragrances to keep homes, offices, and institutional facilities clean, safe, and welcoming.',
    image: '/images/dabur.webp',
    category: 'House Keeping',
    brands: ['Dabur'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-familyplastic',
    title: 'Buckets, Basins, Bins & Utility Ware',
    subtitle: 'Strength in Every Shape',
    details: 'Durable, virgin-grade buckets, basins, bins, cloth hangers, crates, and utility essentials with practical, ergonomic designs built for daily commercial use.',
    image: '/images/housekeeping_familyplastic_utility.webp',
    category: 'House Keeping',
    brands: ['Family Plastic'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-gala',
    title: 'Professional Cleaning Tools',
    subtitle: 'Built To Clean, Made To Last.',
    details: 'Innovative brooms, mops, brushes, wipers, and cleaning tools designed to save time and effort across daily housekeeping.',
    image: '/images/housekeeping_gala_tools.webp',
    category: 'House Keeping',
    brands: ['Gala'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-hit',
    title: 'Commercial Pest & Insect Solutions',
    subtitle: 'Kill Pests, Kill Diseases — Protection That Never Misses.',
    details: 'Instant, dependable pest control across mosquito, cockroach, crawling insect, and rodent solutions for cleaner, safer spaces.',
    image: '/images/pest_control_and_pesticides.webp',
    category: 'House Keeping',
    brands: ['Hit'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-kimberly',
    title: 'Professional Paper Products & Dispensers',
    subtitle: 'Better Care For A Better World.',
    details: 'Touch-free dispenser systems paired with high-absorbency paper and wiping technologies to elevate washroom and facility hygiene.',
    image: '/images/paper_products_dispensers.webp',
    category: 'House Keeping',
    brands: ['Kimberly'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-premier',
    title: 'Commercial Tissues & Dispensers',
    subtitle: 'Real Comfort. Real Hygiene',
    details: 'Premium facial tissues, toilet rolls, kitchen towels, hand towels, and value-added tissue products for hospitality and institutions.',
    image: '/images/commercial_tissues_dispensers.webp',
    category: 'House Keeping',
    brands: ['Premier'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-fresh-n-fine',
    title: 'Tissues & Dispensers',
    subtitle: 'Strength you can feel, softness you’ll love',
    details: 'High-performance tissue paper, food packaging, and washroom hygiene products made from 100% virgin fibre for high-traffic venues.',
    image: '/images/fresh_n_fine_tissues_and_dispensers.webp',
    category: 'House Keeping',
    brands: ['Fresh N Fine'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-reckitt-sanitation',
    title: 'Professional Infection Control & Disinfection',
    subtitle: 'Protect, Heal And Nurture.',
    details: 'Trusted germ-protection, disinfection, and surface hygiene brands supporting cleaner, healthier hospitality and institutional spaces.',
    image: '/images/reckitt.webp',
    category: 'House Keeping',
    brands: ['Reckitt'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-roots',
    title: 'Commercial Floor Machines & Tools',
    subtitle: 'The Complete Cleaning Solutions',
    details: 'World-class janitorial equipment and floor care machines engineered for maximum productivity, durability, and return on investment.',
    image: '/images/roots_floor_machines.webp',
    category: 'House Keeping',
    brands: ['Roots'],
    industries: [],
    factors: []
  },
  {
    id: 'housekeeping-skylark-floorcare',
    title: 'Executive Filing & Presentation Accessories',
    subtitle: 'Smart Filing. Sharp Impressions.',
    details: 'Skylark Industries supplies executive filing solutions, hospitality presentation accessories, and display products built for modern offices, institutions, hotels, and restaurants.',
    image: '/images/housekeeping_skylark_filing.jpg',
    category: 'House Keeping',
    brands: ['Skylark'],
    industries: [],
    factors: []
  },
  {
    id: 'chemicals-diversey',
    title: 'Professional Cleaning Concentrates',
    subtitle: 'Building a safer & healthier world through sustainable innovation…',
    details: 'Biological, enzyme-based, and plant-derived eco-friendly cleaning lines for commercial kitchens, hospitality, healthcare, and facility management across India.',
    image: '/images/chemicals_diversey.webp',
    category: 'Cleaning Chemicals',
    brands: ['Diversey'],
    industries: [],
    factors: []
  },
  {
    id: 'chemicals-sac',
    title: 'Commercial Hygiene Chemicals',
    subtitle: 'Provide Innovative Solutions, to satisfy Customer needs…',
    details: 'Commercial housekeeping, healthcare infection-control, and industrial cleaning solutions, offering a budget-friendly domestic alternative to multinational brands.',
    image: '/images/chemicals_sac.webp',
    category: 'Cleaning Chemicals',
    brands: ['SAC'],
    industries: [],
    factors: []
  },
  {
    id: 'chemicals-biotic',
    title: 'Eco-Enzyme & Kitchen Hygiene Concentrates',
    subtitle: 'Creating Culture for Greener Environment...',
    details: '100% enzyme-based, eco-safe range of housekeeping products that deliver high performance without toxic residues — ideal for homes, offices, and hospitality sectors.',
    image: '/images/chemicals_biotic.webp',
    category: 'Cleaning Chemicals',
    brands: ['Biotic'],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-commercial-gas-ranges',
    title: 'Commercial Gas Ranges',
    subtitle: '',
    details: 'commercial gas ranges is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/gas_range.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-induction-cookers',
    title: 'Induction Cookers',
    subtitle: '',
    details: 'induction cookers is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_induction_cookers.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-dosa-plates',
    title: 'Dosa Plate / Dosa Tawa',
    subtitle: '',
    details: 'A heavy cast-iron dosa plate built for even heat and crisp, golden dosas in commercial kitchens.',
    image: '/images/commercial_dosa_plates.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-griddles',
    title: 'Griddles',
    subtitle: '',
    details: 'griddles is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/griddles.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-commercial-refrigerators',
    title: 'Commercial Refrigerators',
    subtitle: '',
    details: 'commercial refrigerators is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_refrigeration_units.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-deep-freezers',
    title: 'Deep Freezers',
    subtitle: '',
    details: 'deep freezers is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/deep_freezer.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-undercounter-chillers',
    title: 'Undercounter Chillers',
    subtitle: '',
    details: 'undercounter chillers is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/undercounter_chillers.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-display-counters',
    title: 'Display Counters',
    subtitle: '',
    details: 'display counters is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/display_counter.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-shawarma-machine',
    title: 'Shawarma Machine',
    subtitle: '',
    details: 'shawarma machine is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_shawarma_machine_v2.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-chicken-grill-machine',
    title: 'Chicken Grill Machine',
    subtitle: '',
    details: 'chicken grill machine is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/chicken_grill_machine.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-dough-kneader',
    title: 'Dough Kneader',
    subtitle: '',
    details: 'dough kneader is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/dough_kneader.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-vegetable-cutter',
    title: 'Vegetable Cutter',
    subtitle: '',
    details: 'vegetable cutter is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_vegetable_cutter.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-pulverizer',
    title: 'Pulverizer',
    subtitle: '',
    details: 'pulverizer is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_pulverizer.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-meat-mincer',
    title: 'Meat Mincer',
    subtitle: '',
    details: 'meat mincer is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_meat_mincer_v2.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-planetary-mixer',
    title: 'Planetary Mixer',
    subtitle: '',
    details: 'planetary mixer is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_planetary_mixer_v2.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-deck-oven',
    title: 'Deck Oven',
    subtitle: '',
    details: 'deck oven is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/deck_oven.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-convection-oven',
    title: 'Convection Oven',
    subtitle: '',
    details: 'convection oven is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/convection_oven.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-pizza-oven',
    title: 'Pizza Oven',
    subtitle: '',
    details: 'pizza oven is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_pizza_oven_v2.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-dishwasher',
    title: 'Dishwasher',
    subtitle: '',
    details: 'dishwasher is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/dishwasher.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-water-cooler',
    title: 'Water Cooler',
    subtitle: '',
    details: 'water cooler is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_water_cooler_v2.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-ice-cube-machine',
    title: 'Ice Cube Machine',
    subtitle: '',
    details: 'ice cube machine is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_ice_cube_machine.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-industrial-hood',
    title: 'Industrial Hood',
    subtitle: '',
    details: 'industrial hood is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/industrial_hood.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-fresh-air-exhaust',
    title: 'Fresh Air & Exhaust Systems',
    subtitle: '',
    details: 'fresh air and exhaust systems is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/commercial_exhaust_hood.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-ss-tables-sinks',
    title: 'SS Tables & Sinks',
    subtitle: '',
    details: 'ss tables and sinks is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/KitchenEquipment.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  },
  {
    id: 'engineering-fryers',
    title: 'Fryers',
    subtitle: '',
    details: 'fryers is equipment used to support food preparation, storage, cooking, or ventilation in commercial kitchens.',
    image: '/images/fryers.webp',
    category: 'Kitchen Equipments',
    brands: [],
    industries: [],
    factors: []
  }
];


export interface CutleryLineup {
  spoons: string[];
  forks: string[];
  knives: string[];
}

/* ── Linen: one tagline + short write-up per item (no brands, no catalogues) ── */
export interface LinenProductDetail {
  tagline: string;
  writeup: string[];
  lineup?: CutleryLineup;
  portfolio?: string[];
}

export const LINEN_PRODUCT_DETAILS: Record<string, LinenProductDetail> = {
  'linen-bath-mats': {
    tagline: 'Naturally dry. Effortlessly clean.',
    writeup: [
      'Quickly soaks up moisture to keep your bathroom floors dry and puddle-free.',
      'Features a non-slip grip to prevent slips and falls on wet tiles.',
      'Offers a soft, warm surface for your feet the moment you step out of the shower.',
      'Crafted to blend seamlessly with any bathroom decor.',
      'Designed for everyday durability and easy maintenance.'
    ]
  },
  'linen-bath-towels': {
    tagline: 'Purely absorbent. Naturally soft.',
    writeup: [
      'Quickly soaks up moisture to leave you dry and refreshed after every shower.',
      'Dries fast between uses, staying fresh and free from musty odours.',
      'Crafted from sustainable fibres that feel gentle on your skin.'
    ]
  },
  'linen-bed-covers': {
    tagline: 'Smooth, breathable luxury designed for deep rest.',
    writeup: [
      'Designed to elevate your everyday sleep.',
      'Cool, airy weaves provide comfortable sleep across every season.',
      'Classic whites and calming neutrals pair easily with any bedding.'
    ]
  },
  'linen-bed-sheets': {
    tagline: 'Pure comfort, for restful sleep.',
    writeup: [
      'Redefine your nightly rest with the cool, crisp elegance of a luxury suite.',
      'Woven from long-staple fibres that balance breathable softness with enduring strength.'
    ]
  },
  'linen-carpets': {
    tagline: 'Unmatched durability underfoot.',
    writeup: [
      'Brings plush comfort and enduring sophistication to your interiors.',
      'Crafted to balance underfoot softness with commercial-grade resilience, each piece anchors your room with quiet elegance.'
    ]
  },
  'linen-curtains': {
    tagline: 'Draped in elegance. Designed for comfort.',
    writeup: [
      'Transform any room into a calm, private retreat.',
      'Tailored for a graceful drape and superior light control, adding effortless style and quiet comfort to your windows.',
      'Available in room-darkening blackout weaves for restful sleep and airy sheers for soft, diffused daylight.',
      'Offered in calming neutrals, subtle linens and lustrous weaves to complement your bedding and carpets.'
    ]
  },
  'linen-cushions': {
    tagline: 'Handpicked textures, crafted for everyday living.',
    writeup: [
      'Thoughtfully designed to blend everyday comfort with effortless style, each piece brings warmth, texture and personality to your home.',
      'Crafted for both beauty and relaxation, these cushions offer soft back and neck support whether you are reading or unwinding.'
    ]
  },
  'linen-decorative-throws': {
    tagline: 'Woven for warmth. Styled for living.',
    writeup: [
      'Woven to balance visual appeal with cosy comfort, each piece invites you to relax in style.'
    ]
  },
  'linen-duvets': {
    tagline: 'Soft. Plush. Perfect.',
    writeup: [
      'Creates rooms that feel luxurious, look neat, and are made for comfort, durability and a perfect night’s sleep.',
      'Gives beds a neat, plush, inviting look.',
      'Available in Single, Double, Queen and King sizes, in a range of GSM and fill options.'
    ]
  },
  'linen-face-towels': {
    tagline: 'Softness your skin deserves.',
    writeup: [
      'Elevate your daily skincare and cleansing routine with a collection of ultra-soft face towels.',
      'Skilfully woven for gentle comfort and reliable absorbency, each towel feels soothing against delicate skin.'
    ]
  },
  'linen-hand-towels': {
    tagline: 'Gentle care in every touch.',
    writeup: [
      'Woven for gentle comfort and quick absorbency.',
      'Wicks away moisture effortlessly and dries fresh between uses.',
      'Upgrade your everyday cleansing ritual with ultra-soft hand towels.'
    ]
  },
  'linen-mattress-protectors': {
    tagline: 'Invisible protection, total comfort.',
    writeup: [
      'Commercial-grade mattress protectors act as an invisible shield against spills, sweat, allergens and daily wear, keeping every room fresh, hygienic and guest-ready.',
      'Fitted style, easy to put on and remove, and machine washable for daily use.'
    ]
  },
  'linen-pillow-covers': {
    tagline: 'Pure white, perfect sleep.',
    writeup: [
      'Gives a finishing touch to a perfectly made bed.',
      'Fresh white covers stay bright, wash after wash.',
      'Strong stitching, easy to wash and long-lasting.',
      'Available in Standard and King sizes, in cotton and polycotton options to suit every room.'
    ]
  },
  'linen-pillows': {
    tagline: 'Sleep better. Wake happier.',
    writeup: [
      'Designed to give guests the perfect balance of softness and support.',
      'High-quality fill that doesn’t go flat.',
      'Available in soft, medium and firm options, in Standard and King sizes to suit every room and every guest.',
      'Comfort they remember, and the sleep they deserve.'
    ]
  },
  'linen-pool-towels': {
    tagline: 'Soft. Thick. Poolside perfect.',
    writeup: [
      'Extra large and thick for full coverage.',
      'Super absorbent, dries fast and easy to wash.',
      'Available in solid colours and striped designs, in 100% cotton and cotton-rich options.',
      'Perfect for poolside, beach and spa.'
    ]
  },
  'linen-rugs': {
    tagline: 'Step into luxury.',
    writeup: [
      'Adds warmth, elegance and a premium feel to every room.',
      'Durable for daily use and heavy foot traffic.',
      'Available in different sizes, colours and designs — from classic to modern — to match rooms, corridors and lobbies.'
    ]
  }
};

export function linenDetailFor(productId: string): LinenProductDetail | null {
  return LINEN_PRODUCT_DETAILS[productId] ?? null;
}

/* ── Kitchen Equipments: client tagline + short write-up per item ───────── */
export const KITCHEN_PRODUCT_DETAILS: Record<string, LinenProductDetail> = {
  'engineering-chicken-grill-machine': {
    tagline: 'Grill it right. Every time.',
    writeup: [
      'Even heat, golden crisp and juicy perfection, crafted for professional kitchens.',
      'A motorised rotisserie turns every bird evenly for consistent colour and succulence.',
      'Food-grade stainless steel body, built for high-volume service and easy daily cleaning.'
    ]
  },
  'engineering-commercial-gas-ranges': {
    tagline: 'High flame. Fast cooking.',
    writeup: [
      'Engineered to outlast the busiest shift.',
      'Cook more. Serve faster. Taste better.',
      'High-pressure brass burners deliver a fast, even flame with gas safety built in.'
    ]
  },
  'engineering-commercial-refrigerators': {
    tagline: 'Freshness that never fades.',
    writeup: [
      'Powerful cooling, spacious storage and hygienic design, built to keep every ingredient fresh.',
      'Fan-assisted cooling holds an even temperature across every shelf, with adjustable digital control.',
      'A heavy-duty compressor and food-grade stainless steel body stand up to daily kitchen use.'
    ]
  },
  'engineering-convection-oven': {
    tagline: 'Built for culinary excellence.',
    writeup: [
      'Uniform hot airflow for flawless baking, perfect results every time.',
      'A reversible fan circulates heat evenly across every tray for consistent colour and rise.',
      'Toughened glass view windows and adjustable digital control keep every batch easy to manage.'
    ]
  },
  'engineering-deck-oven': {
    tagline: 'Bake like a master.',
    writeup: [
      'Stone deck base for crispy crust, even baking and authentic flavour in every bake.',
      'Top and bottom heating gives breads, pizzas and pastries a professional finish.',
      'Heavy-duty stainless steel construction with toughened glass doors and easy-clean decks.'
    ]
  },
  'engineering-deep-freezers': {
    tagline: 'Stock up with confidence.',
    writeup: [
      'Powerful, uniform cooling for long-lasting freshness, fast freezing and safe storage.',
      'Thick insulation holds temperature through busy service and power fluctuations.',
      'A lockable, easy-clean interior keeps bulk stock organised and hygienic.'
    ]
  },
  'engineering-dishwasher': {
    tagline: 'Spotless wash. Every time.',
    writeup: [
      'Powerful hot-water wash and hygienic rinse leave dishes sparkling clean.',
      'Fast, easy cycles keep glassware, crockery and cutlery moving through busy service.',
      'Stainless steel construction and simple controls make daily operation effortless.'
    ]
  },
  'engineering-display-counters': {
    tagline: 'Display that sells.',
    writeup: [
      'Crystal-clear glass display, perfect temperature and elegant design showcase your food beautifully.',
      'Even, fan-assisted cooling keeps pastries, desserts and savouries fresh through the day.',
      'Slim stainless steel body with easy-glide glass doors and bright, even presentation lighting.'
    ]
  },
  'engineering-dosa-plates': {
    tagline: 'Seasoned for perfection, made for generations.',
    writeup: [
      'Heavy cast iron with even heat distribution and a smooth finish, built for crispy, golden dosas.',
      'The thick plate holds heat steadily, so every dosa cooks evenly from centre to edge.',
      'A traditional, durable workhorse for breakfast service, canteens and live counters.'
    ]
  },
  'engineering-dough-kneader': {
    tagline: 'Perfect dough, in minutes.',
    writeup: [
      'Heavy-duty motor, stainless steel bowl and uniform kneading deliver a perfectly consistent texture, batch after batch.',
      'A spiral hook mixes and kneads evenly, cutting preparation time in a busy bakery.',
      'Sturdy construction and simple controls make daily dough production reliable and repeatable.'
    ]
  },
  'engineering-fresh-air-exhaust': {
    tagline: 'Smart ventilation, sustainable comfort.',
    writeup: [
      'High suction, low noise and energy saving, built for a smoke-free, cool and fresh kitchen.'
    ]
  },
  'engineering-fryers': {
    tagline: 'Everyday favorites, fried smarter.',
    writeup: [
      'Commercial fryer with precision temperature control, fast and even heating for golden, crispy and delicious frying.'
    ]
  },
  'engineering-griddles': {
    tagline: 'Even heat across every inch.',
    writeup: [
      'Fast and even heating with a smooth plate for perfect dosa, burger, sandwich and grill.'
    ]
  },
  'engineering-ice-cube-machine': {
    tagline: 'Chill perfect. Serve cool.',
    writeup: [
      'Premium automatic ice cube machine with quick freezing and pure crystal cubes for fresh, hygienic and chilled drinks.'
    ]
  },
  'engineering-induction-cookers': {
    tagline: 'Heat fast. Cook smart.',
    writeup: [
      'Engineered for the intense demands of commercial kitchens, delivering instant high-wattage heat directly to your cookware for rapid service and maximum energy efficiency.',
      'Its flameless, cool-touch design keeps your back-of-house safer and cooler with precise temperature control and lower electricity bills.'
    ]
  },
  'engineering-industrial-hood': {
    tagline: 'Clear air. Clean kitchen.',
    writeup: [
      'Smoke and heat removal with powerful suction and stainless steel baffle filters for a fresh, hygienic kitchen any time.'
    ]
  },
  'engineering-meat-mincer': {
    tagline: 'Grind fast. Taste fresh.',
    writeup: [
      'Built for speed and hygiene in busy commercial kitchens, delivering consistent high-volume grinding for fresh sausages, burgers and custom blends.',
      'Durable stainless steel construction, precision-engineered blades and easy-to-disassemble parts ensure reliable performance and effortless end-of-day cleaning.'
    ]
  },
  'engineering-pizza-oven': {
    tagline: 'Bake perfect. Every slice.',
    writeup: [
      'Heavy-duty pizza oven with a stone base that delivers rapid, even heat distribution for perfectly blistered crusts and consistent bakes during peak rush hours.',
      'Built with durable stainless steel and precision temperature controls to maximise hourly throughput while retaining heat for superior energy efficiency.'
    ]
  },
  'engineering-planetary-mixer': {
    tagline: 'Mix with precision. Whip with power.',
    writeup: [
      'Heavy-duty commercial planetary mixer engineered for bakeries, hotels and restaurants — effortlessly kneading dough, whipping cream and blending batters.',
      'Built with a food-grade stainless steel bowl, safety guard, multi-speed gear drive and three interchangeable attachments (whisk, flat beater and dough hook).'
    ]
  },
  'engineering-pulverizer': {
    tagline: 'Flawless consistency.',
    writeup: [
      'Turn whole spices, grains and pulses into ultra-fine, aromatic powder in seconds while retaining aroma.',
      'Ideal for commercial kitchens and food processing units.'
    ]
  },
  'engineering-shawarma-machine': {
    tagline: 'Pure heat, pure flavour.',
    writeup: [
      'Serve succulent, evenly roasted shawarma non-stop with high-efficiency burners and smooth 360-degree rotation that locks in flavour and juiciness.',
      'Built with heavy-duty food-grade stainless steel, adjustable skewer distance and a removable grease tray for easy cleaning every time.'
    ]
  },
  'engineering-ss-tables-sinks': {
    tagline: 'Organized workspaces for high-speed kitchens.',
    writeup: [
      'Food-grade stainless steel tables and sinks engineered for heavy-duty daily preparation and effortless cleaning, resisting rust, stains and heavy impact.',
      'Features reinforced undershelves, deep-drawn basins and smooth curved corners to keep your back-of-house organised, hygienic and compliant.'
    ]
  },
  'engineering-undercounter-chillers': {
    tagline: 'Compact chill. Everything fresh, right where you prepare.',
    writeup: [
      'Acts as both worktop and storage, keeping fresh ingredients chilled right at arm’s reach during peak service.',
      'Built with food-grade stainless steel, precision digital temperature controls and energy-efficient cooling to withstand non-stop commercial shifts.'
    ]
  },
  'engineering-water-cooler': {
    tagline: 'Safe, clean, and chilled water, for every workplace.',
    writeup: [
      'Delivers chilled drinking water non-stop for high-footfall workplaces, schools and commercial kitchens.',
      'Built with a food-grade stainless steel tank, rapid-cooling compressor and energy-efficient insulation for safe, refreshing water all day long.'
    ]
  }
};

/* ── Guest Amenities: client tagline + short write-up per item ───────────── */
export const GUEST_PRODUCT_DETAILS: Record<string, LinenProductDetail> = {
  'amenities-toilet-rolls-wcbands': {
    tagline: 'Fresh. Sealed. Perfect.',
    writeup: [
      'Soft rolls and sealed bands make every bathroom feel brand new, every time.',
      'Soft, strong tissue with a clean, hygienic finish that guests notice.',
      'WC bands show the room has been sanitised and is ready for the next guest.'
    ]
  },
  'amenities-glass-covers-coasters': {
    tagline: 'A cleaner table. A classier stay.',
    writeup: [
      'Keep every glass and cup dust-free, and every table spotless.',
      'Glass covers protect in-room glassware between services, while absorbent coasters protect polished surfaces.',
      'Washable, reusable and finished in calm, neutral tones.'
    ]
  },
  'amenities-bathroom-kits': {
    tagline: 'Complete care. One perfect kit.',
    writeup: [
      'From shampoo to shaving kit, everything your guest needs, freshly packed.',
      'A single, neatly presented kit keeps the bathroom stocked and guest-ready.',
      'Available with gentle, aloe vera or herbal formulations to suit your property.'
    ]
  },
  'amenities-sewing-medical-kits': {
    tagline: 'Ready for every little need.',
    writeup: [
      'A quick fix for every little emergency, and first-aid essentials that are safe and ready.',
      'Compact, travel-friendly kits packed in tamper-proof pouches or boxes.',
      'A thoughtful in-room detail that guests appreciate exactly when they need it.'
    ]
  },
  'amenities-guest-stationery': {
    tagline: 'Small paper. Big impression.',
    writeup: [
      'Letterhead, notepad and folder — everything your guest needs, neatly placed.',
      'Premium paper and durable folders present your property with quiet professionalism.',
      'Plain, printed or embossed with your hotel identity.'
    ]
  },
  'amenities-table-sundries': {
    tagline: 'Thoughtful details. Effortless comfort.',
    writeup: [
      'Curated table and guest sundries, crafted for refined stays and unmatched comfort.',
      'Napkins, coasters, paper mats and condiments finish the table; grooming essentials finish the room.',
      'Hygienic, disposable and neatly presented for daily service.'
    ]
  },
  'amenities-liquids-soaps': {
    tagline: 'Gentle care. Lasting freshness.',
    writeup: [
      'Soft on skin, rich in fragrance, fresh and relaxing.',
      'pH-balanced, paraben-free formulations in guest bottles or dispensers.',
      'Available in mild, herbal, lavender and jasmine fragrances to match your property.'
    ]
  },
  'amenities-hygiene-laundry-essentials': {
    tagline: 'Clean. Fresh. Cared for.',
    writeup: [
      'Discreet disposal and fresh clothes for a perfect stay.',
      'Hygiene bags and laundry forms are individually packed for hygiene and easy handling.',
      'Drawstring laundry bags and hanger tags keep the guest laundry process simple and neat.'
    ]
  },
  'amenities-bath-slippers': {
    tagline: 'Grip, every step.',
    writeup: [
      'A non-slip grip sole, fast-draining waterproof EVA and an ergonomic cushioned footbed.',
      'Ultra-lightweight and comfortable for bathrooms, showers, pools and spas.',
      'Open-toe or closed-toe styles, finished in clean hotel neutrals.'
    ]
  }
};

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

/* ── Kitchen Utensils: client tagline, write-up & portfolio per brand ─────── */
const ALLTIME_DETAIL: LinenProductDetail = {
  tagline: 'Smart Storage. Smart Living.',
  writeup: [
    'Alltime Plastics is a leading Indian brand in plastic houseware and kitchenware, offering strong, durable, and food-safe products for kitchen, home, and daily use.',
    'Made from high-quality, BPA-free, food-grade plastic designed to be safe, easy to use, and built to last.'
  ],
  portfolio: [
    'Butter Dishes', 'Chopping Boards', 'Colanders',
    'Containers', 'Dinnerware Sets', 'Graters',
    'Ice Cube Trays', 'Lunch Boxes', 'Measuring Cups',
    'Mixing Bowls', 'Refrigerator Bottles', 'Salt & Pepper Shakers',
    'Scoops', 'Serving Trays', 'Spoons',
    'Strainers', 'Tumblers'
  ]
};

const NILKAMAL_DETAIL: LinenProductDetail = {
  tagline: 'Move Smart. Stack Strong. Store Safe.',
  writeup: [
    'Nilkamal is India’s largest and most trusted furniture and plastic moulded products brand.',
    'Made with world-class technology and durable materials, every Nilkamal product is designed to be comfortable, long-lasting, and value-for-money.'
  ],
  portfolio: [
    'Banquet Seating', 'Cafeteria Tables', 'Crates',
    'Housekeeping Trolleys', 'Ice Boxes', 'Modular Storage Bins',
    'Outdoor Lounge Furniture', 'Pallets', 'Pedal Dustbins',
    'Plastic Chairs', 'Utility Carts', 'Wheeled / Non-Wheeled Waste Bins'
  ]
};

const MOSAIC_DETAIL: LinenProductDetail = {
  tagline: 'Curated Stainless Steel Kitchen, Dining & Bar Essentials',
  writeup: [
    'Mosaic Houseware offers a curated range of high-grade stainless steel kitchen, dining, and bar essentials designed for the modern Indian home and HORECA kitchens.',
    'From space-saving cutlery holders and precision spice grinders to insulated flasks and elegant serving platters, every piece is engineered for durability, safety, and everyday convenience.'
  ],
  portfolio: [
    'Bakeware', 'Barware', 'Baskets',
    'Colanders', 'Cookware', 'Cutlery',
    'Cutlery Holder', 'Dinnerware', 'Dust Bins',
    'Kitchenware', 'Pizza Ware', 'Salt & Pepper',
    'Serving', 'Signages', 'Table Mats',
    'Table Tops', 'Tea & Coffee'
  ]
};

const POLYGUARD_DETAIL: LinenProductDetail = {
  tagline: 'Unbreakable Trust',
  writeup: [
    'Polyguard has stood for uncompromising quality in home and kitchen essentials made from 100% food-grade, BPA-free virgin plastic materials.',
    'Strong, unbreakable, lightweight, and easy to clean — built to handle daily rough use in kitchens, homes, shops, and offices.'
  ],
  portfolio: [
    'Air-Tight Containers', 'Boxes & Baskets', 'Brooms & Dust Pans',
    'Brushes', 'Chopping Board', 'Cloth Hanger',
    'Dustbins', 'Fruit Plucker', 'Jars',
    'Jugs', 'Kadai', 'Kitchen Knives',
    'Mops', 'Mugs', 'Non-Stick Cookware',
    'Pressure Cooker', 'Puttu Maker', 'Sauce Pan',
    'Scissors', 'Sharpeners', 'Soap Dishes',
    'Stools', 'Tawa', 'Toilet Brushes',
    'Wiper'
  ]
};

const PRADEEP_DETAIL: LinenProductDetail = {
  tagline: 'Built for Durability — Engineered in Detail.',
  writeup: [
    'Pradeep Stainless India Pvt. Ltd. delivers end-to-end equipment solutions for hotels, restaurants, cafés, and institutional kitchens.',
    'Designed for speed, hygiene, and effortless maintenance, Pradeep Stainless empowers hospitality professionals to serve with confidence.'
  ],
  portfolio: [
    'Brewer (Automated)', 'Casseroles', 'Chafing Dishes',
    'Colanders', 'Conical Pans', 'Conveyor Toasters',
    'Cookpots', 'Electric Deep Fryers (Single/Double)', 'Electric Soup Kettles / Urns',
    'Electrical Steamers', 'Frying Pans', 'Liquid Warmers',
    'PUF-Insulated Milk Boilers', 'Saucepans', 'Single & Double Food Warmers',
    'Steamers', 'Stockpots', 'Strainers',
    'Tea / Coffee Urns', 'Tri-Ply Cookware', 'Water Boilers'
  ]
};

export const UTENSILS_PRODUCT_DETAILS: Record<string, LinenProductDetail> = {
  'utensils-alltime-ingredient-bins': ALLTIME_DETAIL,
  'utensils-alltime-storage': ALLTIME_DETAIL,
  'utensils-haccp-boards-alltime': ALLTIME_DETAIL,
  'utensils-bakers': {
    tagline: 'World-Class Equipment for Modern Hospitality',
    writeup: [
      'Bakers empowers hospitality and foodservice businesses with world-class, reliable, and cost-effective equipment — helping commercial kitchens operate faster, safer, and more efficiently.'
    ],
    portfolio: [
      'Anti-Skid Serving Trays', 'Bar Caddies', 'Blenders',
      'Bottle Pourers', 'Chafing Dishes (Round & Rectangular)', 'Cotton Candy Makers',
      'Cutlery Racks', 'Deep Fryers', 'Electric Bain-Maries',
      'Electric Bone Saw Machines', 'Electric Coffee Stoves', 'Electric Coffee Warmers',
      'Gas Fryers', 'GN Pans', 'Ice Cream Cone Makers',
      'Induction Cookers', 'Juice Dispensers', 'Meat Mincers',
      'Multi-Tray Food Dehydrators', 'Planetary Mixers', 'Popcorn Machines',
      'Salt & Sugar Rimmers', 'Service Organizers', 'Single & Double Sandwich Grillers',
      'Soup Kettles', 'Spiral Dough Mixers', 'Waffle Makers'
    ]
  },
  'utensils-cambro-gn-pans': NILKAMAL_DETAIL,
  'utensils-cambro-ingredient-bins': NILKAMAL_DETAIL,
  'utensils-haccp-boards-cambro': NILKAMAL_DETAIL,
  'utensils-godrej-cartini': {
    tagline: 'Every Cut Is A Creation — Sharp. Strong. Stylish.',
    writeup: [
      'Godrej Cartini brings world-class kitchen expertise with a premium range of knives designed for precision, comfort, and everyday cooking.',
      'Crafted from high-quality stainless steel with sharp, long-lasting blades and ergonomic handles for effortless cutting, chopping, slicing, and dicing.'
    ],
    portfolio: [
      'All-Purpose Scissors', 'Bamboo Chopping Boards', 'Bread Knife',
      'Carving Knife', 'Catering Scissors', 'Chef Knife',
      'Chopping Knife', 'Cleaver Knife', 'Cutting Knife',
      'Dicing Knife', 'Heavy-Duty Tailoring Scissors', 'Kitchen Scissors',
      'Leaf Cutting Scissors', 'Multifunctional Kitchen Scissors', 'Paring Knife',
      'Peeler', 'Pizza Slicer', 'Slicing Knife',
      'Vegetable Knife'
    ]
  },
  'utensils-indigo': {
    tagline: 'Excellence in Hotelware, Houseware and Beyond',
    writeup: [
      'Indigo Metalware is a premier Indian manufacturer committed to excellence in metal fabrication and design.',
      'Blending innovative engineering with uncompromising quality control, Indigo delivers reliable, precision-crafted solutions built for enduring performance across homes, hotels, and restaurants.'
    ],
    portfolio: [
      'Bakeware', 'Barware', 'Bowls & Colanders',
      'Buffetware', 'Kitchenware', 'Pizzaware',
      'Platters', 'Sizzlers & Cast Iron', 'Tableware',
      'Tea Urn & Hot Case', 'Tongs', 'Wire & Serving'
    ]
  },
  'utensils-kmw': {
    tagline: 'Trusted by the World’s Finest Kitchens — The Global Standard in Hospitality Metalware.',
    writeup: [
      'KMW Metal is a trusted name in strong, durable, and precision-made metal products crafted from high-quality steel & metal with rust-proof coating, sturdy build, and long-lasting performance.',
      'Designed for heavy-duty use and made to last, KMW Metal combines strength, smart design, and value-for-money pricing — Built Strong. Built To Last.'
    ],
    portfolio: [
      'Bakeware', 'Barware', 'Bowls',
      'Colanders', 'Cookware', 'Cutlery',
      'Kitchen Tools', 'Kitchenware', 'Pizzaware',
      'Tableware', 'Tongs'
    ]
  },
  'utensils-kenford': {
    tagline: 'Where Elegance Meets Durability',
    writeup: [
      'Kenford manufactures commercial food-grade polymer (polycarbonate, melamine, PP, and ABS) hospitality and foodservice supplies.',
      'Made from high-quality, food-safe plastic that is durable, easy to clean, and built for daily use with modern colours and smart designs.'
    ],
    portfolio: [
      'Acrylic Cruets', 'Bar & Snacks', 'Bar Accessories',
      'Bowls', 'Bowls & Pans', 'Compart Trays',
      'Dinnerware', 'Dough Storage Boxes', 'Food Covers',
      'Food Ingredient Bins', 'Food Service Trolley', 'Food Storage Boxes',
      'G.N. Pans', 'Glass Racks', 'Insulated Product Series',
      'Organizers & Cup Holders', 'Platters & Boards', 'Salad Platters',
      'Salad Spinner', 'Snacks / Chaat Crockery', 'Storage Containers',
      'Tableware', 'Tongs & Ladles', 'Trays',
      'Tumblers'
    ]
  },
  'utensils-milton': {
    tagline: 'Thermosteel Innovation for Kitchen, Dining & Service',
    writeup: [
      'With Thermosteel Technology, Food-Grade SS 304 Stainless Steel, Leak-Proof Design & BPA-Free Material, Milton products are built for everyday reliability.',
      'The flagship Thermosteel range is engineered with double-walled vacuum insulation and inner copper coatings to lock in temperatures for up to 24 hours.'
    ],
    portfolio: [
      'Air-Tight Storage Containers', 'Bakeware', 'Biryani Pots',
      'Bowls', 'Brooms', 'Buckets',
      'Dustbins', 'Electric Kettles', 'Flasks',
      'Glass Bottles', 'Glass Jars', 'Hand Blender',
      'Hot Pots', 'Induction Cooktop', 'Insulated Casseroles',
      'Insulated Tiffins', 'Jugs', 'Kadhai',
      'Mops', 'PET Jars', 'Pressure Cookers',
      'Sandwich Griller', 'Sippers', 'Sports Bottles',
      'Stainless Steel Bottles', 'Steel Casseroles', 'Steel Jars',
      'Steel Tiffins', 'Tawa & Pans', 'Thermosteel Bottles',
      'Tumblers', 'Water Bottles'
    ]
  },
  'utensils-chafing-mosaic': MOSAIC_DETAIL,
  'utensils-mosaic': MOSAIC_DETAIL,
  'utensils-polyguard-containers': POLYGUARD_DETAIL,
  'utensils-polyguard-bins': POLYGUARD_DETAIL,
  'utensils-chafing-pradeep': PRADEEP_DETAIL,
  'utensils-pradeep': PRADEEP_DETAIL,
  'utensils-prestige': {
    tagline: 'The Heart of Every Indian Kitchen',
    writeup: [
      'Prestige has been India’s most trusted kitchen companion — from pressure cookers to today’s smart kitchen appliances.',
      'Prestige Cookware and Home Appliances are built for lasting performance, energy efficiency, and everyday ease.'
    ],
    portfolio: [
      'Air Fryers', 'Air Purifier', 'Barbeque',
      'Chimneys', 'Cleaning Appliances', 'Coffee Maker',
      'Cook Center', 'Electric Grills', 'Electric Kettles',
      'Electric Rice Cookers', 'Gas Stoves', 'Induction Cooktops',
      'Irons', 'Juicers', 'Multi Cookers',
      'Oven Toaster Grillers', 'Pop Up Toaster', 'Pressure Cookers',
      'Roti Maker', 'Sandwich Toasters', 'Vacuum Cleaner',
      'Waffle Maker'
    ]
  },
  'utensils-rena': {
    tagline: 'A Cut Above The Rest — Make Every Chop Effortless',
    writeup: [
      'Made from high-grade, rust-resistant stainless steel using precision grinding technology, every blade is hardened and tempered for long-lasting sharpness.',
      'Paired with ergonomic, anti-slip handles, Rena brings professional-grade control and durability to daily meal preparation.'
    ],
    portfolio: [
      'Bread Slicing Knives', 'Chef Knives', 'Choppers',
      'Curlers', 'Decorating Knives', 'Garnishing Knives',
      'Kitchen Knives', 'Magnetic Knife Racks', 'Mincing Knives',
      'Paring Knives', 'Peelers', 'Pizza Cutters',
      'Sharpening Rods', 'Shawarma Knives', 'Steak Knives',
      'Utility Knives', 'V-Knife Sharpeners'
    ]
  },
  'utensils-rudra': {
    tagline: 'Cook. Serve. Store. In Style',
    writeup: [
      'Rudra Kitchen World offers commercial-grade stainless steel kitchenware and hospitality essentials.',
      'Engineered for the relentless pace of hotels, restaurants, banquet halls, and large-scale catering operations without compromising on finish or hygiene.'
    ],
    portfolio: [
      'Air-Tight Storage Drums', 'Canisters', 'Casseroles',
      'Coffee Pots', 'Dining Thalis', 'Dry Fruit Sets',
      'Insulated Food Carriers', 'Milk Boilers', 'Multi Kadais',
      'Oil Dispensers', 'Puttu Makers', 'See-Through Containers',
      'Steam Tops', 'Tea Kettles', 'Tea Urns',
      'Triply Cookware'
    ]
  },
  'utensils-sujata': {
    tagline: 'Power. Performance. Perfection',
    writeup: [
      'Sujata Appliances is an Indian home and commercial appliance brand renowned for heavy-duty engineering, reliability, and performance.',
      'Trusted across kitchens for powerful, long-lasting juicers, mixer grinders, and food prep appliances.'
    ],
    portfolio: [
      'Air Fryers', 'Ceiling Fans', 'Dry Iron',
      'Electric Kettle', 'Hand Blender', 'Juicer',
      'Juicer Mixer Grinder', 'Mixer Blender', 'Mixer Grinder',
      'Multi Purpose Grill', 'Pop-Up Toaster', 'Sandwich Maker'
    ]
  },
  'utensils-varmora': {
    tagline: '100% Virgin, Food-Grade, BPA-Free Kitchenware',
    writeup: [
      'Varmora Plastech is a leading Indian manufacturer of modern, food-grade household and kitchenware products.',
      'Made from 100% Virgin, Food-Grade, BPA-Free Plastic — FDA Approved, Non-Toxic, Airtight, Leak-Proof, Microwave Safe, Deep Freezer Safe, Dishwasher Safe, Strong & Durable.'
    ],
    portfolio: [
      'Bowls', 'Buckets', 'Canisters',
      'Chopping Boards', 'Dinner Sets', 'Flasks',
      'Flip-Top Sports Bottles', 'Insulated Bottles', 'Insulated Tiffins',
      'Jugs', 'Manual Choppers', 'Masala Box',
      'Microwave Oven', 'Mugs', 'Oil Dispensers (Oil Can)',
      'Partition Plates', 'Plastic Bottles', 'Soap Cases',
      'Soup Bowls', 'Stainless Steel', 'Stainless Steel Tumblers',
      'Thermal Water Jugs', 'Tumblers', 'Utility Bins'
    ]
  },
  'utensils-zanuff': {
    tagline: 'Back-of-House & Front-of-House HoReCa Cookware Partner',
    writeup: [
      'Zanuff-Corvus is a premier Indian manufacturer specializing in commercial foodservice equipment and heavy-duty cookware for the HoReCa industry.',
      'Uniting buffet and kitchen-prep innovations with high-performance professional cookware for luxury hotels, cloud kitchens, institutional canteens, and banquet caterers.'
    ],
    portfolio: [
      'Buffet Solutions', 'Chafing Dishes', 'Coffee Knock Box',
      'Combi-Fry Baskets', 'Commercial Non-Stick Frying Pans', 'Cook Pot',
      'Dhokla Trays', 'GN Pans', 'Gelato Pans',
      'Grill Trays', 'High Sauce Pan', 'Ice Cream Pans',
      'Idli Trays', 'Kebab Skewers', 'Low Sauce Pan',
      'Masala Trays', 'Perforated Baking Trays', 'SS Frying Pan',
      'SS Grill Pan', 'Soup Kettle', 'Spike Trays',
      'Steaming Racks'
    ]
  }
};

/* ── Housekeeping: client tagline, write-up & portfolio per brand ─────────── */
export const HOUSEKEEPING_PRODUCT_DETAILS: Record<string, LinenProductDetail> = {
  'housekeeping-cambro': {
    tagline: 'Store Safe. Serve Smart. Stay Ready.',
    writeup: [
      'Nilkamal brings over seven decades of global foodservice innovation directly to Indian commercial kitchens.',
      'Manufactured locally in India across key product lines, they deliver international durability, food-grade safety, and faster nationwide availability.',
      'Nilkamal trolleys are commercial hospitality carts built for food preparation, serving, bussing, and kitchen transport in hotels, restaurants, and catering units.'
    ],
    portfolio: [
      'Cafeteria & Fast-Food Trays', 'Camracks', 'Compartment Trays',
      'Food Containers in PC', 'Glass Racks', 'GN Pans in PC & SS',
      'Housekeeping Bins', 'Ingredient Bins', 'Insulated Food Carriers',
      'Pedal Waste Bins', 'Premium Shelving Series', 'Service Trolleys',
      'Utility Bins', 'Utility Trolleys', 'Washcrates'
    ]
  },
  'housekeeping-conta': {
    tagline: 'Your Cleaning & Hygiene Partner',
    writeup: [
      'Continental Hygiene Concepts (CONTA) is a trusted manufacturer and supplier of quality cleaning and hygiene products.',
      'Its extensive product range caters to the diverse requirements of housekeeping teams, facility managers, hotels, hospitals, offices, industries, and other establishments.'
    ],
    portfolio: [
      'Cleaning Appliances', 'Cotton Mops', 'Floor Cleaning Brushes',
      'Guest Amenities & Toiletries', 'Hand Dryers', 'Housekeeping & Cleaning Accessories',
      'Information Signage', 'Mop Buckets', 'Mop Wringer Trolleys',
      'Mopping Systems', 'Safety Signage'
    ]
  },
  'housekeeping-dabur': {
    tagline: 'Complete Hygiene & Freshness with Dabur Home Care',
    writeup: [
      'Dabur is one of India’s most reliable names in household and commercial hygiene.',
      'Backed by decades of consumer trust, Dabur’s Home Care range combines effective germ protection with long-lasting fragrances to keep homes, offices, and institutional facilities clean, safe, and welcoming.'
    ],
    portfolio: [
      'Air Fresheners (Odonil)', 'Dishwashing & Kitchen Care (Odopic)',
      'Floor & Surface Cleaners (Dazzl)', 'Hand Wash (Fem)',
      'Toilet & Washroom Cleaners (Sanifresh)'
    ]
  },
  'housekeeping-familyplastic': {
    tagline: 'Strength in Every Shape',
    writeup: [
      'Family Plastic is one of South India’s most trusted names in quality household plasticware and utility essentials.',
      'Backed by decades of manufacturing excellence, Family Plastic combines durable, virgin-grade materials with practical, ergonomic designs built for daily Indian living.'
    ],
    portfolio: [
      'Buckets', 'Basins', 'Baskets',
      'Bins', 'Bowls', 'Cloth Hangers',
      'Comb', 'Containers', 'Crates',
      'Cutlery Stand', 'Jugs', 'Lunch Boxes',
      'Mugs', 'Pencil Box', 'Serving Plates',
      'Soap Boxes', 'Table Mats / Dust Pans', 'Trays',
      'Tumbler', 'Water Bottle'
    ]
  },
  'housekeeping-fresh-n-fine': {
    tagline: 'Strength you can feel, softness you’ll love',
    writeup: [
      'Fresh N Fine delivers a comprehensive range of high-performance tissue paper, food packaging, and washroom hygiene products tailored for hotels, restaurants, healthcare facilities, corporate offices, and institutional buyers.',
      'Manufactured at an ISO-certified facility using 100% virgin fibre and elemental chlorine-free processes, every product is built to handle high-traffic commercial demands without compromising on softness or safety.'
    ],
    portfolio: [
      'Dining & Table Napkins', 'Dispenser Systems', 'Facial Tissue Boxes',
      'Folded Hand Towels', 'Jumbo Rolls', 'Kitchen Towels',
      'Paper Napkins', 'Pocket Tissues', 'Toilet Rolls',
      'Wet Wipes', 'Wraps & Foils'
    ]
  },
  'housekeeping-gala': {
    tagline: 'Built To Clean, Made To Last.',
    writeup: [
      'Gala is India’s most loved home cleaning brand, trusted in millions of homes for making everyday cleaning simple, smart, and effective.',
      'From brooms and mops to brushes, wipers, and kitchen tools, Gala brings innovative designs that save time, save effort, and give a spotless, sparkling space every day.',
      'Whether it is dusting, mopping, scrubbing, or wiping, Gala makes cleaning faster, easier, and more enjoyable across daily hospitality and facility care.'
    ],
    portfolio: [
      'Brooms', 'Cloth Brushes', 'Dust Pan',
      'Floor Scrubbing Brushes', 'Floor Wiper', 'Garbage Bags',
      'Mops', 'Scrub Pads', 'Sponge Wipe',
      'Toilet Brushes', 'Window Washer'
    ]
  },
  'housekeeping-hit': {
    tagline: 'Kill Pests, Kill Diseases — Protection That Never Misses.',
    writeup: [
      'HIT safeguards homes and workplaces against disease-carrying pests.',
      'From Kala HIT mosquito sprays and anti-mosquito racquets to Lal HIT cockroach sprays, odourless anti-roach gels, chalks, and rat traps, HIT delivers instant, dependable pest control for cleaner, healthier, and safer spaces every day.'
    ],
    portfolio: [
      'Cockroach Control (Lal HIT & Anti-Roach Gel)',
      'Crawling Insect Control (HIT Chalk)',
      'Mosquito & Fly Control (Kala HIT)',
      'Rodent Control (HIT Rat Glue Pads & HIT Rat Cubes)'
    ]
  },
  'housekeeping-kimberly': {
    tagline: 'Better Care For A Better World.',
    writeup: [
      'Elevate hygiene standards across offices, hotels, hospitals, and industrial facilities with Kimberly-Clark, a global pioneer in washroom, wiping, and personal care solutions.',
      'Pairs innovative, touch-free dispenser systems with high-absorbency paper and wiping technologies to reduce cross-contamination and keep modern spaces cleaner, safer, and more productive.'
    ],
    portfolio: [
      'Air Care', 'Facial Tissue Solutions', 'Personal Wiping Solutions',
      'Roll Towel Solutions', 'Single Sheet Paper Towel Solutions', 'Skin Care Solutions',
      'Toilet Tissue Solutions'
    ]
  },
  'housekeeping-premier': {
    tagline: 'Real Comfort. Real Hygiene',
    writeup: [
      'Premier Tissues India Ltd. offers a complete range of premium tissue products including facial tissues, toilet rolls, kitchen towels, hand towels, and value-added items under the trusted PREMIER brand.',
      'Committed to quality, innovation, operational excellence, and sustainable manufacturing across India and international markets.'
    ],
    portfolio: [
      'Aluminium Foil', 'Cling Film', 'Compostable Garbage Bags',
      'Face Tissue', 'Kitchen Towel', 'Tissue Napkins',
      'Toilet Rolls', 'Wet Wipes'
    ]
  },
  'housekeeping-reckitt-sanitation': {
    tagline: 'Protect, Heal And Nurture.',
    writeup: [
      'Reckitt Benckiser (India) is dedicated to protecting, healing, and nurturing households and institutions for over seven decades with innovative hygiene solutions.',
      'From keeping spaces germ-free to supporting personal wellness, Reckitt brands bring global expertise, quality, sustainability, and trusted care to everyday spaces.'
    ],
    portfolio: [
      'Air Wick', 'Cherry Blossom', 'Colin',
      'Dettol', 'Finish', 'Harpic',
      'Lizol', 'Mortein', 'Robin',
      'Vanish'
    ]
  },
  'housekeeping-roots': {
    tagline: 'The Complete Cleaning Solutions',
    writeup: [
      'Roots Multiclean Ltd. is one of India’s premier manufacturers of commercial and industrial cleaning solutions.',
      'Delivers a world-class range of janitorial equipment engineered for maximum productivity, durability, and return on investment across corporate campuses, healthcare facilities, hospitality chains, retail spaces, and plants.'
    ],
    portfolio: [
      'Caddy Baskets', 'Caution Sign Boards', 'Cleaning Detergents',
      'Dust Control Mops', 'High-Pressure Washers', 'Industrial Vacuum Cleaners',
      'Janitorial Brushes', 'Janitorial Wash Trolleys', 'Microfiber Flat Mops',
      'Multifunctional Housekeeping Carts', 'Scrubber-Driers', 'Single & Double Bucket Wringer Trolleys',
      'Single-Disc Floor Scrubbers', 'Telescopic Poles', 'Waste Bins',
      'Wet Mops', 'Window Squeegees', 'Wipers'
    ]
  },
  'housekeeping-skylark-floorcare': {
    tagline: 'Smart Filing. Sharp Impressions.',
    writeup: [
      'Skylark Industries is a premier supplier of executive filing solutions, hospitality presentation accessories, and display products built for modern offices, institutions, hotels, and restaurants.'
    ],
    portfolio: [
      'Bill Folders', 'Box & Document Files', 'Certificate & Presentation Holders',
      'Cheque Book Holders', 'Conference Folders', 'Menu Folders',
      'Name Plates & Holders', 'QR Code Stands', 'Tissue Paper Holders',
      'Transparent Acrylic Display Boards & Stands'
    ]
  }
};

/* ── Cleaning Chemicals: client tagline + write-up per brand ────────────── */
export const CHEMICAL_PRODUCT_DETAILS: Record<string, LinenProductDetail> = {
  'chemicals-diversey': {
    tagline: 'Building a safer & healthier world through sustainable innovation…',
    writeup: [
      'Diversey India offers biological, enzyme-based, and plant-derived eco-friendly cleaning lines for commercial kitchens, hospitality, healthcare, and facility management across India.',
      'Lower Cost-in-Use: Ultra-concentrated formulas and precision dosing eliminate chemical wastage and reduce per-litre cleaning costs.',
      'Enhanced Staff Safety: Colour-coded, numbered labels and closed-loop dispensers prevent dilution errors and minimize chemical exposure.',
      'Full Audit Compliance: Backed by complete MSDS / TDS documentation to meet FSSAI, HACCP, and healthcare hygiene standards.',
      'Surface & Asset Protection: pH-balanced, material-safe formulations prevent corrosion on stainless steel, stone floors, and plumbing.'
    ],
    portfolio: [
      'Cleaning Tools', 'Equipments', 'Fabric Care',
      'Floor Care', 'House Keeping Solutions', 'Infection Prevention',
      'Kitchen Care', 'Personal Care', 'Pest Management Services'
    ]
  },
  'chemicals-sac': {
    tagline: 'Provide Innovative Solutions, to satisfy Customer needs…',
    writeup: [
      'SAC Chemicals (Surfactants And Allied Chemicals Pvt. Ltd.) is a leading manufacturer of commercial housekeeping, healthcare infection-control, and industrial cleaning solutions.',
      'Offers a comprehensive, budget-friendly domestic alternative to multinational brands across housekeeping, kitchen, laundry, stone care, and disinfection.'
    ],
    portfolio: [
      'Bleaching Agents', 'Carpet & Upholstery Care', 'Carwash Shampoo',
      'Detergents', 'EPND & Silver Care', 'Floor Cleaning & Disinfection',
      'Food Source Disinfection', 'Glass Cleaners', 'Hand Wash',
      'Heavy Metal & Stain Removers', 'Hoods Cleaning', 'Insect Control',
      'Machine Dishwashing', 'Natural Stone Care', 'Neutralising Agents',
      'Rest Room & Shop Floor Cleaning', 'Room Fresheners', 'Softeners',
      'Surface & Utensil Cleaners', 'Whitening Agents'
    ]
  },
  'chemicals-biotic': {
    tagline: 'Creating Culture for Greener Environment...',
    writeup: [
      'Biotic offers a 100% enzyme-based, eco-safe range of housekeeping products that deliver high performance without toxic residues — ideal for homes, offices, and hospitality sectors.',
      'Effectively removes dirt, stains, grease, and odours using natural enzymes; biodegradable and non-toxic with zero water or soil contamination.',
      'Improves indoor air quality with natural fragrance, reduces allergic reactions and chemical sensitivities, and supports green building certifications.'
    ],
    portfolio: [
      'Bath Room Cleaner & Sanitizer', 'Degreasing Solution', 'Descaling Solutions',
      'Dish Washer', 'Floor Cleaner & Sanitizer', 'Furniture Polish',
      'Glass Cleaner', 'Laundry Liquid Detergents', 'Liquid Hand Wash',
      'Multipurpose Cleaner', 'Organic Air Freshener', 'Stain Remover',
      'Stainless Steel Polish', 'Toilet Bowl Cleaner'
    ]
  }
};

/* ── Cutlery: client tagline, write-up & lineup per brand ─────────────────── */
export const CUTLERY_PRODUCT_DETAILS: Record<string, LinenProductDetail> = {
  'cutlery-fns': {
    tagline: 'Where Elegance Meets Everyday Dining',
    writeup: [
      'Recognized as India’s leading cutlery brand, FnS Hospitality manufactures heavy-gauge 2.5mm–5mm stainless steel flatware backed by a lifetime rust-proof guarantee.',
      'Available in mirror, matte, PVD, and 24K gold finishes with custom logo engraving, their spoons, forks, and knives elevate luxury hotels, restaurants, and banquets.'
    ],
    lineup: {
      spoons: [
        'Table Spoon',
        'Dinner Spoon',
        'Dessert Spoon',
        'Soup Spoon',
        'Tea Spoon',
        'Coffee / Demitasse Spoon',
        'Iced Tea / Parfait Spoon',
        'Ice Cream Spoon',
        'Baby Spoon',
        'Serving / Service Spoon'
      ],
      forks: [
        'Table Fork',
        'Dinner Fork',
        'Dessert Fork',
        'Fish Fork',
        'Fruit Fork',
        'Cake / Pastry Fork',
        'Baby Fork',
        'Serving Fork'
      ],
      knives: [
        'Table Knife',
        'Dinner Knife',
        'Steak Knife',
        'Fish Knife',
        'Dessert Knife',
        'Butter Knife',
        'Cheese Knife'
      ]
    }
  },
  'cutlery-shapes': {
    tagline: 'Designed to Shine, Crafted to Endure',
    writeup: [
      'Backed by over 35 years of manufacturing excellence, Shapes Cutlery supplies heavy-gauge, commercial-grade spoons, forks, and knives to leading hotels, restaurants, and caterers. They offer mirror, satin, and brushed finishes with custom branding options.',
      'Shapes’ signature HORECA cutlery collections can be explored under Oslo, Rio, Zodi, Delta, Silk, Gracia, and Orbit.'
    ],
    lineup: {
      spoons: [
        'Table / Dinner Spoon',
        'Dessert (A.P.) Spoon',
        'Soup Spoon',
        'Tea Spoon',
        'Coffee / Demitasse Spoon',
        'Parfait / Sundae Spoon',
        'Baby Spoon',
        'Table Service / Serving Spoon'
      ],
      forks: [
        'Table / Dinner Fork',
        'Dessert (A.P.) Fork',
        'Fish Fork',
        'Cake / Pastry Fork',
        'Table Service / Serving Fork'
      ],
      knives: [
        'Table / Dinner Knife',
        'Steak Knife',
        'Fish Knife',
        'Dessert / Butter Knife'
      ]
    }
  },
  'cutlery-supreme': {
    tagline: 'Quality is What Makes a Difference.',
    writeup: [
      'Trusted across kitchens, catering events, and luxury hospitality, Supreme Cutlery offers heavy-duty, mirror-polished spoons, forks, and knives crafted from 202 and 304 food-grade stainless steel.',
      'Discover Supreme’s extensive HORECA flatware collections—from classic ‘Elegance’ and ‘Olympus’ lines to modern ‘Hammered’ and ‘Marino’ designs tailored for every dining style.'
    ],
    lineup: {
      spoons: [
        'Coffee Spoon',
        'Tea Spoon',
        'Ice Cream Spoon',
        'Baby Dessert Spoon',
        'Baby Dessert Soup Spoon',
        'Dessert Spoon / A.P. Spoon',
        'Dessert Soup / Soup Spoon',
        'Table Spoon / Service Spoon',
        'Parfait Spoon'
      ],
      forks: [
        'Fruit Fork',
        'Baby Dessert Fork',
        'Dessert Fork / A.P. Fork',
        'Table Fork / Service Fork'
      ],
      knives: [
        'Butter Knife',
        'Dessert Knife / A.P. Knife'
      ]
    }
  },
  'cutlery-venus': {
    tagline: 'Setting the Gold Standard in Luxury Hotel Dining.',
    writeup: [
      'Crafted by India’s pioneering hotelware manufacturers, Venus Cutlery delivers heavy-gauge stainless steel spoons, forks, and knives built for high-end hospitality. Available in classic mirror, satin, and luxury PVD gold, rose-gold, or black finishes.',
      'The Venus cutlery is available under the following series: Montreal, Mapple, Ace, Elite, Accent, Alice, Baguette, Dune, Empire, Empress, Eva, Olga, Diamond, Emily, Imperial, Italiano, Profile, Opera, and Hexagon.'
    ],
    lineup: {
      spoons: [
        'Table / Dinner Spoon',
        'Dessert (A.P.) Spoon',
        'Soup Spoon',
        'Tea Spoon',
        'Coffee / Demitasse Spoon',
        'Parfait / Sundae Spoon',
        'Baby Spoon',
        'Table Service / Serving Spoon'
      ],
      forks: [
        'Table / Dinner Fork',
        'Dessert (A.P.) Fork',
        'Fish Fork',
        'Cake / Pastry Fork',
        'Table Service / Serving Fork'
      ],
      knives: [
        'Table / Dinner Knife',
        'Steak Knife',
        'Fish Knife',
        'Dessert / Butter Knife'
      ]
    }
  }
};

const ARCOROC_DETAIL: LinenProductDetail = {
  tagline: 'Commercial-Grade Glassware, Made Everyday Proof',
  writeup: [
    'Crafted with European glassmaking heritage and commercial-grade strength, Arcoroc delivers fully tempered, everyday-proof glassware and tableware built for busy HORECA service.',
    'Engineered for superior shock resistance, crystal clarity, and high-turnover commercial dishwashing across hotels, bars, restaurants, and banquets.'
  ],
  portfolio: [
    'Barware', 'Beer Glasses', 'Bowls',
    'Carafe', 'Champagne Glass', 'Cocktail Glasses',
    'Decanters', 'Ice Cream Cups', 'Jars',
    'Plates', 'Shot Glass', 'Stemware',
    'Tea & Coffee Mugs', 'Tumblers', 'Water Jug',
    'Wine Glasses'
  ]
};

const BOROSIL_DETAIL: LinenProductDetail = {
  tagline: 'Solutions for Everyday Living',
  writeup: [
    'Crafted from 100% pure borosilicate glass, Borosil glassware resists extreme thermal shock, moving seamlessly from the freezer to the microwave oven or direct flame.',
    'Non-porous, stain-resistant, and completely BPA-free, keeping every meal pure, fresh, and spotless.'
  ],
  portfolio: [
    'Barware & Accessories', 'Beer Mugs', 'Carafes',
    'Glass Bottle with SS Lids', 'Glass Bottles', 'Glass Tumblers',
    'Jigger', 'Jugs', 'Katoris',
    'Mugs', 'Plates', 'Shot Glasses',
    'Storage Jars', 'Tea & Coffee Cups', 'Wooden Tray'
  ]
};

/* ── Crockery: client tagline, write-up & product portfolio per brand ─────── */
export const CROCKERY_PRODUCT_DETAILS: Record<string, LinenProductDetail> = {
  'crockery-arcoroc': ARCOROC_DETAIL,
  'crockery-stemware-arcoroc': ARCOROC_DETAIL,
  'crockery-ariane': {
    tagline: 'Designed for Hospitality',
    writeup: [
      'Where culinary creativity meets commercial strength, Ariane Fine Porcelain crafts 100% vegetarian, bone-ash-free tableware built to endure.',
      'Backed by chip-resistant durability, its versatile collections frame every dish from casual dining to luxury banquets.'
    ],
    portfolio: [
      'Bowls', 'Bud Vases', 'Butter Dish',
      'Coffee Mugs', 'Hollowware', 'Milk/Cream Pitchers',
      'Plates', 'Platters', 'Salt & Pepper Shaker',
      'Saucers', 'Tea Cup', 'Tea Pots',
      'Toothpick Holder'
    ]
  },
  'crockery-bharat': {
    tagline: 'Refined Bone China Tableware, Trusted by Top Hotels & Caterers.',
    writeup: [
      'India’s trusted name in fine bone china, Bharat Potteries Ltd. crafts lightweight, translucent crockery engineered for commercial hospitality.',
      'From classic whites to banquet-ready designs, every piece pairs timeless elegance with everyday durability.'
    ],
    portfolio: [
      'Bowls', 'Casserole with Lids', 'Chutney/Pickle Dishes',
      'Coffee Pot', 'Hollowware', 'Katoris',
      'Milk Creamer', 'Plates', 'Platters',
      'Salt & Pepper Shaker', 'Soup Bowl', 'Sugar Pots',
      'Tea Pot', 'Tea/Coffee Cups', 'Thali/Snack Plates'
    ]
  },
  'crockery-borosil': BOROSIL_DETAIL,
  'crockery-stemware-borosil': BOROSIL_DETAIL,
  'crockery-cello': {
    tagline: 'Chip-Resistant Food-Grade Melamine Dinnerware',
    writeup: [
      'Built to withstand both busy family meals and high-traffic HoReCa dining, Cello Melamine offers chip-resistant, food-grade dinnerware in White, Black, Onyx, Terracotta, Muddy & Walnut.',
      'Delivers the elegance of fine ceramic in lightweight, shatterproof, and space-saving stackable designs.'
    ],
    portfolio: [
      'Bowls', 'Bread Basket', 'Bucket with Handle',
      'Buffet Bowls', 'Chaat Bowls', 'Cups',
      'Fork', 'Handi', 'Kadai',
      'Kullad', 'Mugs', 'Napkin Holder',
      'Pickle Bowl', 'Pickle Trays', 'Plates',
      'Platters', 'Risers', 'Salt & Pepper Set',
      'Scoop', 'Serving Bowls', 'Serving Pan',
      'Soup Bowl', 'Soup Liner', 'Soup Spoon',
      'Spice Jar', 'Spoon', 'Sugar Sachet',
      'Trays'
    ]
  },
  'crockery-claycraft': {
    tagline: 'Artistry in Every Serve — A Synonym for Quality Tableware',
    writeup: [
      'Designed for hotels, restaurants, and large-scale banquets, Clay Craft’s commercial ceramic collection delivers restaurant-grade strength without compromising on elegance.',
      'Featuring reinforced edges, stackable silhouettes, and a scratch-resistant glaze, every lead- and cadmium-free piece is built to endure daily high-turnover service.'
    ],
    portfolio: [
      'Ash Tray', 'Bowls', 'Budvase',
      'Butter Dish', 'Chip & Dip', 'Coaster',
      'Condiment Dish', 'Creamer', 'Cruet Set',
      'Egg Cup', 'Gravy Boat', 'Gravy Sauce Boat',
      'Grill Plate', 'Handi', 'Ice Cream Cup',
      'Kadai', 'Katori', 'Kettle',
      'Monkey Dish', 'Mug', 'Napkin Holder',
      'Pickle Tray Set', 'Pizza Pan', 'Plates',
      'Platters', 'Salt & Pepper Set', 'Saucer',
      'Soap Dish', 'Soup Bowls', 'Spoons',
      'Straw Holder', 'Sugar Sachet Holder', 'Tea Cup',
      'Tea Pot', 'Thali Platter', 'Toothpick Holder',
      'Yin Yan Dish'
    ]
  },
  'crockery-dinewell': {
    tagline: 'Elegance On Every Table.',
    writeup: [
      'Dinewell Melamine & Ceramic Crockery is trusted by HORECA for premium melamine and ceramic dinnerware, combining elegant design, durable quality, and a refined finish for every table and event.'
    ],
    portfolio: [
      'Bowl', 'Chip & Dip', 'Cruet Set',
      'Cups', 'Fondue Pot', 'Handi',
      'Kadhai', 'Milk Creamer', 'Mugs',
      'Pickle Set', 'Plates', 'Platters',
      'Saucer', 'Serving Spoon', 'Soup Spoon',
      'Sugar Sachet'
    ]
  },
  'crockery-finware': {
    tagline: 'Modern Style. Unbreakable Strength — Tough, Light, Refined.',
    writeup: [
      'Finware’s 100% food-grade melamine tableware combines the upscale look of designer crockery with shatterproof durability.',
      'Stain-resistant, stackable, and dishwasher-safe, these BPA-free pieces keep food presentation sharp while eliminating breakage costs.'
    ],
    portfolio: [
      'Bowls', 'Casseroles', 'Cups',
      'Glass Tumblers', 'Handis', 'Katoris',
      'Ladles', 'Mugs', 'Plates',
      'Platters', 'Serving Trays', 'Spoons'
    ]
  },
  'crockery-jcpl': {
    tagline: 'Crafted Perfection — Fine Porcelain Tableware.',
    writeup: [
      'From classic crisp whiteware to handcrafted reactive glazes, JCPL (Jaipur Ceramics) equips modern chefs and hospitality teams with commercial-grade fine porcelain designed to elevate every serve.',
      'Its crisp white collection suits any table setting with simplicity and functionality — chip-resistant, stackable, and safe for microwaves, ovens, and commercial dishwashers, with lead- and cadmium-free glazes.'
    ],
    portfolio: [
      'Bowls', 'Coffee Mugs', 'Coffee Pot',
      'Creamer', 'Donga with Lid', 'Handi',
      'Monkey Dish', 'Pickle Trays', 'Plates',
      'Platters', 'Soup Spoon', 'Tea Cups',
      'Tea Pot'
    ]
  },
  'crockery-ocean': {
    tagline: 'Cheers to Beyond Ordinary Everyday',
    writeup: [
      'Ocean Glassware is a Thailand-based glass tableware brand bringing refined elegance and commercial-grade durability to luxury dining and premier hospitality venues.',
      'Crafted with brilliant clarity and timeless poise, its wide range of glasses elevates fine table service and memorable guest experiences.'
    ],
    portfolio: [
      'Ash Trays', 'Beer Glasses', 'Carafes',
      'Champagne Glasses', 'Coasters', 'Cocktail Glasses',
      'Coffee Cup', 'Dessert Bowl', 'Double Walled Glasses',
      'Drinking Glasses', 'Ice Cream Bowl', 'Pitchers',
      'Tea Cup', 'Tumblers', 'Water Jugs',
      'Wine Glass'
    ]
  },
  'crockery-servewell': {
    tagline: 'Come, Serve Happiness',
    writeup: [
      'Servewell brings a wide and exciting premium range of 100% food-grade melamine dinnerware and displayware that is chip- and stain-resistant, dishwasher-safe, and built for hot and cold food service.',
      'Widely trusted by hotels, restaurants, food service operators, supermarkets, and caterers, Servewell adds operational flexibility across every cuisine.'
    ],
    portfolio: [
      'Ash Trays', 'Biryani Bowls', 'Bowls',
      'Casserole', 'Chip & Dip', 'Coasters',
      'Condiment Sets', 'Cups', 'Gastronomy Pans',
      'Handi', 'Kadai', 'Katoris',
      'Miniatures', 'Mugs', 'Partition Plates',
      'Pickle', 'Plates', 'Platters',
      'Riser', 'Salt & Pepper Sets', 'Scoop',
      'Skillet', 'Soup Bowl', 'Soup Liners',
      'Soup Spoon', 'Spoons', 'Tissue Holder',
      'Trays', 'Tumblers'
    ]
  },
  'crockery-superware': {
    tagline: 'Quality the World Trusts — 100% Pure Melamine',
    writeup: [
      'Superware is a global melamine tableware brand widely recognized for producing 100% food-grade melamine dishes, serving ware, and kitchenware.',
      'With unique, exclusive designs built to resist breaking, cracking, and chipping for everyday or commercial dining, Superware is dishwasher-safe and heat-resistant up to 140°C.'
    ],
    portfolio: [
      'Bowls', 'Chip & Dip', 'Coasters',
      'Coffee Mugs', 'Condiment Set', 'Egg Holder',
      'Handi Bowl', 'Handy Pans', 'Ice Cream Bowl',
      'Kadai', 'Katori', 'Kullad',
      'Ladle', 'Napkin Holder', 'Nappy Bowl',
      'Partition Plates', 'Pickle Bowl', 'Pitchers',
      'Plates', 'Platters', 'Salt & Pepper Set',
      'Sandwich Plate', 'Sauce Dish', 'Slant Bowls',
      'Slant Platter', 'Soup Bowl', 'Soup Spoon',
      'Tea Cup', 'Tray', 'Tumblers'
    ]
  },
  'crockery-union': {
    tagline: 'Made for Everyday Dining and Shared Moments',
    writeup: [
      'Union Glassware is where clarity meets craftsmanship — made from high-quality, food-safe glass with a brilliant crystal-clear finish that keeps every table looking bright and clean.',
      'Lightweight, balanced, and engineered for daily wear, it is tough and durable for busy hotels, banquets, cafes, restaurants, and home dining alike.'
    ],
    portfolio: [
      'Ashtrays', 'Barware', 'Beer Mugs',
      'Coasters', 'Coffee Cups', 'Glass Bowls',
      'Juice Tumblers', 'Saucers', 'Tea Cup',
      'Water Glass'
    ]
  },
  'crockery-v4': {
    tagline: 'Experience Innovation — Strong. Safe. Smart',
    writeup: [
      'V4 is an Indian commercial kitchenware and unbreakable tableware brand.',
      'Operating a portfolio of 250 to 300 in-house products, V4 serves domestic and HoReCa venues with 100% food-grade, recyclable polycarbonate (PC) and polypropylene (PP) items.'
    ],
    portfolio: [
      'Bar Strip', 'Bar Candy', 'Bar Mat',
      'Beer Mugs', 'Bowls', 'Dome Cover',
      'Chilli Shaker', 'Chopping Board', 'Color Glass',
      'Condiment Rack', 'Cups', 'Cutlery Rack',
      'Display Trays', 'Glass Rack', 'Ice Cream Cups',
      'Jigger', 'Katori', 'Muddler',
      'PC Glass Tumblers', 'Pepper Shaker', 'Plate Rack',
      'Platter', 'Pyramid Series Squeeze Bottle', 'Rock Glass',
      'Salt Shaker', 'Shot Glass', 'Squeeze Bottle',
      'Storage Containers', 'Storer & Pourer', 'Tissue Dispenser',
      'Trays', 'Wine Glass'
    ]
  },
  'crockery-yera': {
    tagline: 'Rooted in Science, Crafted for Life — Celebrate Every Day with Yera.',
    writeup: [
      'Yera Glassware is crafted from premium food-safe glass with brilliant clarity, comfort, and durability — lightweight yet strong, easy to clean, and built to retain its shine through daily hotel, cafe, and banquet service.',
      'Pioneering durable Indian glassware, Yera blends decades of craftsmanship with modern designs from sleek airtight storage jars to stylish drinkware and carafe sets.'
    ],
    portfolio: [
      'Carafe Sets', 'Coffee Mugs', 'Dip/Sauce Bowls',
      'Dispenser Jars', 'Glass Bottles', 'Ice Cream Bowls',
      'Juice Glass', 'Mason Jars', 'Mixing Bowls',
      'Pudding Sets', 'Saucers', 'Serving Bowls',
      'Stackable Jars', 'Storage Jars', 'Tea Cups',
      'Tumblers', 'Water Glass', 'Whiskey Glass'
    ]
  }
};

/** Copy for Crockery, brand-free ranges, Cleaning Chemicals, and Cutlery. */
export function productCopyFor(productId: string): LinenProductDetail | null {
  return (
    CROCKERY_PRODUCT_DETAILS[productId] ??
    LINEN_PRODUCT_DETAILS[productId] ??
    GUEST_PRODUCT_DETAILS[productId] ??
    KITCHEN_PRODUCT_DETAILS[productId] ??
    UTENSILS_PRODUCT_DETAILS[productId] ??
    HOUSEKEEPING_PRODUCT_DETAILS[productId] ??
    CHEMICAL_PRODUCT_DETAILS[productId] ??
    CUTLERY_PRODUCT_DETAILS[productId] ??
    null
  );
}


export const CATEGORY_FILTERS = [
  'Crockery',
  'Cutlery',
  'Linen',
  'Guest Amenities',
  'Kitchen Utensils',
  'House Keeping',
  'Cleaning Chemicals',
  'Kitchen Equipments'
];

export const ABOUT_STATS = [
  { value: '15+', label: 'Years of Experience' },
  { value: '500+', label: 'Happy Clients' },
  { value: '10000+', label: 'Products Supplied' }
];

export const WHO_WE_SERVE: WhoWeServeItem[] = [
  {
    title: 'Hotels',
    description: 'Premium guest amenities, luxury linens and housekeeping hardware for boutique & chain hotels.',
    image: '/images/who_we_serve_hotels.webp'
  },
  {
    title: 'Restaurants & Cafes',
    description: 'Commercial tableware, cutlery, heavy cookware and hygiene solutions for dining operations.',
    image: '/images/who_we_serve_restaurants.webp'
  },
  {
    title: 'Catering',
    description: 'Reliable banquetware, chaffing systems, catering vessels and bulk logistics for large events.',
    image: '/images/who_we_serve_catering.webp'
  }
];

export const WHAT_WE_OFFER: OfferItem[] = [
  {
    number: '1',
    title: 'One-Stop Solution',
    description: 'From a teaspoon to a full kitchen project — complete hospitality operating supplies and equipment under one roof.'
  },
  {
    number: '2',
    title: 'Premium Brands & Quality Assured',
    description: 'Authorized distribution of India’s and global leading brands with certified commercial durability and hygiene standards.'
  },
  {
    number: '3',
    title: 'Bulk Supply at Best Wholesale Price',
    description: 'Direct institutional wholesale pricing, reliable volume supply, and transparent commercial procurement rates.'
  },
  {
    number: '4',
    title: 'Pan-Kerala Delivery & After-Sales Support',
    description: 'Prompt logistics across Kerala and neighbouring states backed by dedicated service technicians and maintenance support.'
  },
  {
    number: '5',
    title: 'Complete Project Supply',
    description: 'Full commercial kitchen equipment packages for new hotels, resorts, restaurants, and cloud kitchens — supplied, delivered, and backed by after-sales support.'
  },
  {
    number: '6',
    title: 'Expert Consultation for New Setups',
    description: 'Professional layout planning, equipment sizing, and par-level budgeting for new hotels, resorts, restaurants, and cloud kitchens.'
  }
];

export const OFFER_TAGLINE = "We Don't Just Supply Equipment, We Build Kitchens that Perform.";

/** Industry segment choices shared by the contact + quote form dropdowns.
 *  Mirrors the served sectors shown in ClientMarquee (SERVED_SECTORS). */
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

/**
 * Client-supplied "Features / Specifications" for Linen, Guest Amenities and
 * the Kitchen Equipments items documented so far. These replace the draft
 * specs generated below, and are shown in their own table in the modal.
 */
const SPEC_OVERRIDES: Record<string, ProductHighlight[]> = {
  /* ── Linen ─────────────────────────────────────────────────────────── */
  'linen-bath-mats': [
    { label: 'Size', value: 'Extra Large' },
    { label: 'Colour', value: 'Clean White / Soft Colours — fresh & neat' },
    { label: 'Fabric', value: '100% Cotton / Cotton Rich — soft on skin, gentle for all guests' },
    { label: 'Feel', value: 'Thick & Plush — soft, cushioned feel underfoot' },
    { label: 'Fit', value: 'Non-slip backing — stays in place, safe for guests' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel washing' },
    { label: 'Maintenance', value: 'Easy to wash, dry & fold — no fading, no shrinking' },
    { label: 'Look', value: 'Clean, fresh & luxury finish' }
  ],
  'linen-bath-towels': [
    { label: 'Size', value: 'Extra Large' },
    { label: 'Colour', value: 'Pure White / Soft Colours' },
    { label: 'Fabric', value: '100% Cotton / Cotton Rich — soft, smooth & breathable' },
    { label: 'Feel', value: 'Thick & Plush — soft and fluffy, gentle on skin' },
    { label: 'Fit', value: 'Full body coverage — wraps fully after bath or shower' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel washing' },
    { label: 'Maintenance', value: 'Easy to wash, dry & fold — no fading, no shrinking' },
    { label: 'Look', value: 'Clean, fresh & neat' }
  ],
  'linen-bed-covers': [
    { label: 'Size', value: 'Single, Double, Queen & King' },
    { label: 'Colour', value: 'Pure White / Soft Colours / Prints' },
    { label: 'Fabric', value: '100% Cotton / Cotton Percale — soft, smooth & breathable' },
    { label: 'Feel', value: 'Cool & comfortable — soft on skin, gentle for all guests' },
    { label: 'Fit', value: 'Perfect fit — covers the bed fully, no slipping, tucked neatly' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel washing' },
    { label: 'Maintenance', value: 'Easy to wash & iron — quick dry, no fading, no shrinking' },
    { label: 'Look', value: 'Clean, fresh & neat — gives the bed a luxury finish' }
  ],
  'linen-bed-sheets': [
    { label: 'Size', value: 'Single, Double, Queen & King — flat & fitted' },
    { label: 'Colour', value: 'Pure White / Crisp White — bright white that stays white' },
    { label: 'Fabric', value: '100% Cotton / Cotton Percale' },
    { label: 'Feel', value: 'Cool & comfortable — soft on skin, gentle for all guests' },
    { label: 'Fit', value: 'Deep-pocket fitted or flat sheet that tucks neatly, no slipping' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel washing' },
    { label: 'Maintenance', value: 'Easy to wash & iron — quick dry, no fading, no shrinking' },
    { label: 'Look', value: 'Clean, fresh & neat — gives the bed a luxury finish' }
  ],
  'linen-carpets': [
    { label: 'Size', value: 'Standard runner, room size & custom — 2×3, 4×6, 5×7 ft and wall-to-wall' },
    { label: 'Colour', value: 'Rich colours / patterns — no fading, stays fresh' },
    { label: 'Fabric', value: 'Wool / Nylon / Polyester Blend — soft, dense & breathable' },
    { label: 'Feel', value: 'Soft & plush — cushioned underfoot, comfortable for guests' },
    { label: 'Fit', value: 'Non-slip backing — lays flat, no curling or slipping' },
    { label: 'Durability', value: 'Strong & long lasting — withstands heavy foot traffic' },
    { label: 'Maintenance', value: 'Easy to clean — vacuum & shampoo, no fading, no shedding' },
    { label: 'Look', value: 'Rich, elegant & neat — gives lobby and room a luxury look' }
  ],
  'linen-curtains': [
    { label: 'Size', value: 'Standard — 5 ft, 7 ft, 9 ft length — custom width' },
    { label: 'Colour', value: 'Pure White / Beige / Grey / Dark Colours' },
    { label: 'Fabric', value: 'Cotton / Polyester Blend / Blackout — soft, smooth & breathable' },
    { label: 'Feel', value: 'Soft & smooth — gentle drape, comfortable for guests' },
    { label: 'Fit', value: 'Eyelet / hook / pleated — hangs neatly, no gap, full coverage' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel use & washing' },
    { label: 'Maintenance', value: 'Easy to wash, dry & iron — no fading, no shrinking' },
    { label: 'Look', value: 'Elegant, fresh & neat — gives room a luxury finish' }
  ],
  'linen-cushions': [
    { label: 'Size', value: 'Standard — 16×16, 18×18, 20×20 inch' },
    { label: 'Colour', value: 'Assorted colours / prints — bright, stays fresh' },
    { label: 'Fabric', value: 'Cotton / Cotton Blend / Velvet' },
    { label: 'Feel', value: 'Soft & plush — comfortable, gentle for all guests' },
    { label: 'Fit', value: 'Zip / envelope closure for a neat look, no slipping' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel use & washing' },
    { label: 'Maintenance', value: 'Easy to wash & dry — no fading, no shrinking' },
    { label: 'Look', value: 'Stylish, fresh & neat — gives sofa and bed a luxury finish' }
  ],
  'linen-decorative-throws': [
    { label: 'Size', value: 'Large — 50×70 inch' },
    { label: 'Colour', value: 'Assorted colours' },
    { label: 'Fabric', value: 'Cotton / Cotton Blend / Knitted — soft' },
    { label: 'Feel', value: 'Soft & cosy — warm, comfortable, gentle on skin' },
    { label: 'Fit', value: 'Sits neatly on sofa and bed, no slipping' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel use & washing' },
    { label: 'Maintenance', value: 'Easy to wash, dry & fold — no fading, no shrinking' },
    { label: 'Look', value: 'Stylish, fresh & neat — gives the room a luxury finish' }
  ],
  'linen-duvets': [
    { label: 'Size', value: 'Single, Double, Queen & King' },
    { label: 'Colour', value: 'Pure White / Crisp White — bright white' },
    { label: 'Fabric', value: '100% Cotton / Microfiber — soft, smooth & breathable' },
    { label: 'Feel', value: 'Soft & fluffy — lightweight, warm & comfortable for all guests' },
    { label: 'Fit', value: 'Fits inside the duvet cover neatly — no bunching, no slipping' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel use & washing' },
    { label: 'Maintenance', value: 'Easy to wash & dry — no fading, no shrinking, no lumping' },
    { label: 'Look', value: 'Clean, fresh & neat — gives the bed a luxury finish' }
  ],
  'linen-face-towels': [
    { label: 'Size', value: 'Small — 12×12 / 13×13 inch' },
    { label: 'Colour', value: 'Pure White' },
    { label: 'Fabric', value: '100% Cotton / Cotton Rich' },
    { label: 'Feel', value: 'Soft & gentle — soft on the face, gentle for all guests' },
    { label: 'Fit', value: 'Perfect size — easy to hold, fits hand and face' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel washing' },
    { label: 'Maintenance', value: 'Easy to wash, dry & fold — no fading, no shrinking' },
    { label: 'Look', value: 'Clean, fresh & neat — gives the bathroom a luxury finish' }
  ],
  'linen-hand-towels': [
    { label: 'Size', value: 'Medium — 16×28 inch' },
    { label: 'Colour', value: 'Pure White' },
    { label: 'Fabric', value: '100% Cotton / Cotton Rich' },
    { label: 'Feel', value: 'Soft & absorbent — soft on hands, gentle for all guests' },
    { label: 'Fit', value: 'Perfect size — easy to hold, fits hand and bathroom hook' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel washing' },
    { label: 'Maintenance', value: 'Easy to wash, dry & fold — no fading, no shrinking' },
    { label: 'Look', value: 'Clean, fresh & neat — gives the bathroom a luxury finish' }
  ],
  'linen-mattress-protectors': [
    { label: 'Size', value: 'Single, Double, Queen & King — deep pocket' },
    { label: 'Colour', value: 'Pure White / Crisp White' },
    { label: 'Fabric', value: '100% Cotton / Waterproof TPU — soft, smooth & breathable' },
    { label: 'Feel', value: 'Soft & quiet — cool and comfortable with no crinkle sound' },
    { label: 'Fit', value: 'Elastic fitted — no slipping, covers the mattress fully' },
    { label: 'Durability', value: 'Strong & long lasting — waterproof' },
    { label: 'Maintenance', value: 'Easy to wash & dry — no fading, no shrinking' },
    { label: 'Look', value: 'Clean, fresh & neat — gives the bed a luxury look' }
  ],
  'linen-pillow-covers': [
    { label: 'Size', value: 'Standard, Queen & King' },
    { label: 'Colour', value: 'Pure White / Crisp White' },
    { label: 'Fabric', value: '100% Cotton / Cotton Percale — soft, smooth & breathable' },
    { label: 'Feel', value: 'Cool & comfortable — soft on skin, gentle for all guests' },
    { label: 'Fit', value: 'Envelope / flap closure for a neat look, no slipping' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel washing' },
    { label: 'Maintenance', value: 'Easy to wash & iron — quick dry, no fading, no shrinking' },
    { label: 'Look', value: 'Clean, fresh & neat — gives beds a luxury look' }
  ],
  'linen-pillows': [
    { label: 'Size', value: 'Standard, Queen & King — 20×30 inch' },
    { label: 'Colour', value: 'Pure White / Crisp White — bright white that stays white' },
    { label: 'Fabric', value: '100% Cotton / Microfiber — soft, smooth & breathable' },
    { label: 'Feel', value: 'Soft & supportive — plump, comfortable, gentle for all guests' },
    { label: 'Fit', value: 'Fits the pillow cover neatly — no lumping, no flattening' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel use & washing' },
    { label: 'Maintenance', value: 'Easy to wash & dry — no fading, no shrinking, no lumping' },
    { label: 'Look', value: 'Clean, fresh & neat — gives the bed a luxury finish' }
  ],
  'linen-pool-towels': [
    { label: 'Size', value: 'Extra Large — full body coverage' },
    { label: 'Colour', value: 'Bright colours & stripes — no fading, stays fresh' },
    { label: 'Fabric', value: '100% Cotton / Cotton Rich — soft on skin, gentle for all guests' },
    { label: 'Feel', value: 'Thick & plush — soft and fluffy' },
    { label: 'Absorbency', value: 'Super absorbent — soaks water quickly' },
    { label: 'Drying', value: 'Quick dry — dries fast after use' },
    { label: 'Durability', value: 'Strong & long lasting — withstands daily hotel washing' },
    { label: 'Maintenance', value: 'Easy to wash, dry & fold' }
  ],
  'linen-rugs': [
    { label: 'Size', value: 'Standard — 2×3, 3×5, 4×6 ft; runner and custom sizes' },
    { label: 'Colour', value: 'Rich colours / patterns' },
    { label: 'Fabric', value: 'Cotton / Wool / Polyester Blend — soft, dense & breathable' },
    { label: 'Feel', value: 'Soft & plush — cushioned underfoot, comfortable for guests' },
    { label: 'Fit', value: 'Non-slip backing — lays flat, no curling or slipping' },
    { label: 'Durability', value: 'Strong & long lasting — withstands heavy foot traffic and daily cleaning' },
    { label: 'Maintenance', value: 'Easy to clean — vacuum & shampoo, no fading, no shedding' },
    { label: 'Look', value: 'Rich, elegant & neat — gives lobby and room a luxury finish' }
  ],

  /* ── Guest Amenities ───────────────────────────────────────────────── */
  'amenities-toilet-rolls-wcbands': [
    { label: 'Toilet Rolls — Material', value: '100% virgin tissue paper, 2-ply / 3-ply — soft & absorbent' },
    { label: 'Toilet Rolls — Size', value: '20 m / 30 m as per requirement; 10 cm width' },
    { label: 'Toilet Rolls — Colour', value: 'White / ivory' },
    { label: 'Toilet Rolls — Packing', value: 'Individually wrapped / bulk pack' },
    { label: 'WC Bands — Material', value: 'Premium paper — strong & tear resistant' },
    { label: 'WC Bands — Size', value: 'Standard WC seat size' },
    { label: 'WC Bands — Design', value: 'Elegant, hotel logo printed' },
    { label: 'Feature', value: 'Soft, strong, hygienic & eco-friendly; shows the room is sanitised and ready' }
  ],
  'amenities-glass-covers-coasters': [
    { label: 'Glass Cover — Material', value: 'Soft cotton / felt / polyester — durable & washable' },
    { label: 'Glass Cover — Size', value: 'Standard — fits all hotel glasses' },
    { label: 'Glass Coaster — Material', value: 'Felt / cotton / cork / fabric — absorbent' },
    { label: 'Glass Coaster — Size', value: '10 × 10 cm / 4 inch round or square' },
    { label: 'Colour', value: 'White / ivory / beige / custom hotel colour' },
    { label: 'Design', value: 'Elegant, plain / embroidered / printed logo' },
    { label: 'Use', value: 'Cover keeps dust, insects & germs away; coaster protects the table from water marks' },
    { label: 'Care', value: 'Washable, reusable, quick dry' }
  ],
  'amenities-bathroom-kits': [
    { label: 'Items Included', value: 'Shampoo, conditioner, body wash, body lotion, bath soap, dental kit, shaving kit, vanity / sewing kit' },
    { label: 'Shampoo / Conditioner', value: '30 ml / 50 ml — gentle, aloe vera or herbal' },
    { label: 'Body Wash / Lotion', value: '30 ml / 50 ml — gentle, moisturising' },
    { label: 'Bath Soap', value: '25 g / 40 g — gentle, aloe vera or herbal' },
    { label: 'Dental Kit', value: 'Travel size — toothbrush + toothpaste, soft bristle' },
    { label: 'Shaving Kit', value: 'Travel size — razor + cream, gentle on skin' },
    { label: 'Vanity / Sewing Kit', value: 'Compact — cotton buds, nail file, sewing essentials' }
  ],
  'amenities-sewing-medical-kits': [
    { label: 'Sewing Kit — Items', value: 'Needle, threads (black, white, blue), safety pin, button, scissors' },
    { label: 'Sewing Kit — Size', value: 'Pocket size — 8 × 10 cm' },
    { label: 'Sewing Kit — Packing', value: 'Individually sealed pouch / box' },
    { label: 'Medical Kit — Items', value: 'Band-Aid, cotton, antiseptic wipe, pain balm, paracetamol, gauze' },
    { label: 'Medical Kit — Size', value: 'Compact box — 10 × 12 cm' },
    { label: 'Medical Kit — Packing', value: 'Sealed box / pouch — tamper proof' },
    { label: 'Feature', value: 'Compact, easy to use, travel friendly; safe and essential for every room' }
  ],
  'amenities-guest-stationery': [
    { label: 'Stationery — Items', value: 'Notepad, pen, envelope, letterhead, comment card' },
    { label: 'Stationery — Material', value: 'Premium 80 GSM / eco-friendly paper' },
    { label: 'Stationery — Size', value: 'A5 notepad / A4 letterhead / standard envelope' },
    { label: 'Folders — Material', value: 'Hardboard / leatherette / rexine / cardboard — durable' },
    { label: 'Folders — Size', value: 'A4 / A5 — fits letterhead & documents' },
    { label: 'Folders — Inside Pockets', value: 'For menu, tariff card, stationery & brochures' },
    { label: 'Colour', value: 'White / ivory / black / brown / maroon / custom hotel colour' },
    { label: 'Design', value: 'Elegant, plain or hotel logo printed / embossed' }
  ],
  'amenities-table-sundries': [
    { label: 'Table Sundries — Items', value: 'Table napkin, coaster, paper mat, toothpick, sugar sachet, salt & pepper' },
    { label: 'Table Sundries — Material', value: 'Premium paper & food-grade material' },
    { label: 'Table Sundries — Size', value: 'Standard hotel table size' },
    { label: 'Guest Sundries — Items', value: 'Shower cap, dental kit, shaving kit, comb, shoe shine, vanity kit' },
    { label: 'Guest Sundries — Size', value: 'Travel size — compact & lightweight' },
    { label: 'Packing', value: 'Individually packed / bulk pack' },
    { label: 'Feature', value: 'Hygienic, disposable, neat presentation; complete care for daily grooming' }
  ],
  'amenities-liquids-soaps': [
    { label: 'Liquid Amenities — Items', value: 'Shampoo, conditioner, body wash, hand wash, body lotion' },
    { label: 'Liquid Amenities — Size', value: '30 / 40 / 50 ml bottle; 500 ml dispenser' },
    { label: 'Liquid Amenities — Fragrance', value: 'Mild / herbal / lavender / jasmine / custom fragrance' },
    { label: 'Soaps — Items', value: 'Bathing soap, hand soap, facial soap' },
    { label: 'Soaps — Size', value: '15 g / 20 g / 25 g / 50 g' },
    { label: 'Packing', value: 'Sealed flip-top bottle / pump dispenser; soap flow-wrapped or boxed' },
    { label: 'Feature', value: 'pH balanced, paraben free, skin friendly, rich lather' }
  ],
  'amenities-hygiene-laundry-essentials': [
    { label: 'Hygiene Bags — Material', value: 'Soft paper / biodegradable / LDPE — hygienic' },
    { label: 'Hygiene Bags — Size', value: 'Standard — 10 × 15 cm / 12 × 18 cm' },
    { label: 'Hygiene Bags — Use', value: 'Sanitary napkins, diapers & personal waste' },
    { label: 'Laundry Essentials — Items', value: 'Laundry bag, laundry list / form, cloth hanger tag' },
    { label: 'Laundry Essentials — Material', value: 'Cotton cloth bag / non-woven / paper form' },
    { label: 'Laundry Bag — Size', value: '45 × 60 cm' },
    { label: 'Packing', value: 'Individually packed, easy to open; clear poly bag' },
    { label: 'Feature', value: 'Discreet, odour-proof, easy disposal; drawstring closure, strong & reusable' }
  ],
  'amenities-bath-slippers': [
    { label: 'Upper Material', value: '100% high-density EVA' },
    { label: 'Sole Material', value: 'Textured anti-skid EVA — non-slip' },
    { label: 'Water Resistance', value: '100% waterproof & quick-dry' },
    { label: 'Sole Thickness', value: '3.0 cm cushioned base' },
    { label: 'Toe Style', value: 'Open-toe / closed-toe' },
    { label: 'Gender', value: 'Unisex' },
    { label: 'Care Instructions', value: 'Rinse with water and air dry' },
    { label: 'Ideal For', value: 'Bathroom, shower, pool, spa, post-shower and bedroom' }
  ],

  /* ── Kitchen Equipments (client specifications) ────────────────────── */
  'engineering-chicken-grill-machine': [
    { label: 'Material', value: 'Stainless steel body — food grade' },
    { label: 'Type', value: 'Electric / gas / charcoal — as per requirement' },
    { label: 'Capacity', value: '4 / 6 / 8 / 12 chickens per batch' },
    { label: 'Power', value: '220 V / 380 V — as per model' },
    { label: 'Heating', value: 'Even heating — rotisserie system' },
    { label: 'Temperature', value: 'Adjustable temperature control' },
    { label: 'Feature', value: 'Easy to clean, durable, hygienic & energy efficient' },
    { label: 'Use', value: 'Hotels, restaurants, fast food & catering' },
    { label: 'Design', value: 'Compact, modern & professional' }
  ],
  'engineering-commercial-gas-ranges': [
    { label: 'Material', value: 'Stainless steel body — heavy duty' },
    { label: 'Type', value: 'Single burner / 2 burner / 4 burner / 6 burner' },
    { label: 'Burners', value: 'High-pressure brass burners — high flame' },
    { label: 'Ignition', value: 'Auto / manual ignition — as per model' },
    { label: 'Gas Type', value: 'LPG' },
    { label: 'Safety', value: 'Gas safety valve & sturdy stand' },
    { label: 'Feature', value: 'Fast heating, even flame, easy to clean & durable' },
    { label: 'Use', value: 'Hotels, restaurants, canteens & commercial kitchens' },
    { label: 'Design', value: 'Compact, heavy duty & professional' }
  ],
  'engineering-commercial-refrigerators': [
    { label: 'Material', value: 'Stainless steel body — food grade' },
    { label: 'Type', value: 'Single door / double door / 4 door' },
    { label: 'Capacity', value: '400 L / 800 L / 1000 L / 1200 L' },
    { label: 'Temperature', value: '-18°C to 10°C — adjustable digital control' },
    { label: 'Cooling', value: 'Fan cooling — fast & even' },
    { label: 'Power', value: '220 V — energy efficient & low noise' },
    { label: 'Feature', value: 'Easy to clean, durable, hygienic & heavy-duty compressor' },
    { label: 'Use', value: 'Hotels, restaurants, supermarkets & commercial kitchens' },
    { label: 'Design', value: 'Spacious, sturdy & professional' }
  ],
  'engineering-convection-oven': [
    { label: 'Material', value: 'Stainless steel body — food grade' },
    { label: 'Type', value: '1 door / 2 doors — with toughened glass view window' },
    { label: 'Capacity', value: '4 tray / 6 tray / 10 tray' },
    { label: 'Temperature', value: '50°C to 300°C — adjustable digital control' },
    { label: 'Heating', value: 'Fan-forced hot air — even baking' },
    { label: 'Power', value: '220 V / 380 V — energy efficient' },
    { label: 'Feature', value: 'Even baking, fast heating, easy to clean & durable' },
    { label: 'Use', value: 'Bakeries, hotels, restaurants, cafes & commercial kitchens' },
    { label: 'Design', value: 'Compact, sturdy & professional' }
  ],
  'engineering-deck-oven': [
    { label: 'Material', value: 'Stainless steel body — food grade' },
    { label: 'Type', value: '1 door / 2 doors / 3 doors — toughened glass view window & handle' },
    { label: 'Capacity', value: '1 deck / 2 deck / 3 deck — as per model' },
    { label: 'Temperature', value: '50°C to 350°C — adjustable digital control' },
    { label: 'Heating', value: 'Top & bottom heating — stone deck base' },
    { label: 'Power', value: '220 V / 380 V — energy efficient' },
    { label: 'Feature', value: 'Crispy crust, even baking, fast heating & durable' },
    { label: 'Use', value: 'Bakeries, pizza shops, hotels, restaurants & commercial kitchens' },
    { label: 'Design', value: 'Heavy duty, sturdy & professional' }
  ],
  'engineering-deep-freezers': [
    { label: 'Material', value: 'Stainless steel body — food grade' },
    { label: 'Type', value: 'Chest / upright — as per model' },
    { label: 'Capacity', value: '200 L / 300 L / 500 L / 700 L' },
    { label: 'Temperature', value: '-18°C to -22°C — adjustable digital control' },
    { label: 'Cooling', value: 'Fan-assisted fast freeze' },
    { label: 'Power', value: '220 V — energy efficient & low noise' },
    { label: 'Feature', value: 'Thick insulation, lockable lid, easy to clean & hygienic' },
    { label: 'Use', value: 'Hotels, restaurants, supermarkets & commercial kitchens' },
    { label: 'Design', value: 'Sturdy, spacious & professional' }
  ],
  'engineering-dishwasher': [
    { label: 'Material', value: 'Stainless steel body — food grade' },
    { label: 'Type', value: 'Undercounter / hood type / rack conveyor — as per model' },
    { label: 'Output', value: 'Up to 40 racks per hour (nominal)' },
    { label: 'Wash Cycle', value: '90 / 120 seconds' },
    { label: 'Washing', value: 'Hot-water wash with hygienic rinse' },
    { label: 'Power', value: '415 V three-phase, 9 kW (nominal)' },
    { label: 'Feature', value: 'Automatic detergent & rinse dosing, easy to clean & durable' },
    { label: 'Use', value: 'Hotels, restaurants, canteens & commercial kitchens' },
    { label: 'Design', value: 'Compact, sturdy & professional' }
  ],
  'engineering-display-counters': [
    { label: 'Material', value: 'Stainless steel body with toughened glass' },
    { label: 'Type', value: 'Counter-top / island / wall-facing — as per model' },
    { label: 'Length', value: '1,000 mm / 1,200 mm / 1,500 mm' },
    { label: 'Temperature', value: '+2°C to +8°C — adjustable digital control' },
    { label: 'Cooling', value: 'Fan-assisted even cooling' },
    { label: 'Power', value: '220 V — energy efficient' },
    { label: 'Feature', value: 'Crystal-clear display, sliding glass doors, easy to clean' },
    { label: 'Use', value: 'Bakeries, cafes, hotels & restaurants' },
    { label: 'Design', value: 'Elegant, slim & professional' }
  ],
  'engineering-dosa-plates': [
    { label: 'Material', value: 'Cast Iron / MS — heavy duty, food grade, even heating' },
    { label: 'Type', value: 'Round Flat / Rectangular / Square' },
    { label: 'Size', value: 'As per customer requirements' },
    { label: 'Thickness', value: 'Heavy thick plate — no bending, retains heat' },
    { label: 'Power', value: 'Gas operated — works with dosa stove / burner' },
    { label: 'Feature', value: 'Smooth surface, even heat distribution, crispy dosa, long lasting' },
    { label: 'Use', value: 'Hotels, restaurants, canteens, fast food & dosa counters' },
    { label: 'Design', value: 'Heavy duty, sturdy & professional — with seasoned surface' }
  ],
  'engineering-dough-kneader': [
    { label: 'Material', value: 'Stainless steel bowl with food-grade body' },
    { label: 'Capacity', value: '10 kg / 25 kg / 50 kg dough per batch' },
    { label: 'Motor', value: 'Heavy-duty, 1.5 kW (nominal)' },
    { label: 'Kneading', value: 'Spiral hook — uniform mixing' },
    { label: 'Bowl Speed', value: '25 rpm (nominal)' },
    { label: 'Power', value: '230 V AC, 50 Hz' },
    { label: 'Feature', value: 'Heavy-duty motor, stainless steel bowl, easy to clean' },
    { label: 'Use', value: 'Bakeries, hotels, restaurants & commercial kitchens' },
    { label: 'Design', value: 'Sturdy, compact & professional' }
  ],
  'engineering-fresh-air-exhaust': [
    { label: 'Material', value: 'Stainless steel / GI duct + heavy-duty fan — rust free, food grade' },
    { label: 'Type', value: 'Fresh Air & Exhaust System — wall mount / roof mount / duct type' },
    { label: 'Capacity', value: 'As per kitchen size — 1,000 CFM to 10,000 CFM — customised' },
    { label: 'Power', value: '220 V / 440 V — high-speed motor, low noise, energy saving' },
    { label: 'Feature', value: 'Removes smoke, heat & odour, fresh air in, SS louvers, easy cleaning' },
    { label: 'Use', value: 'Hotels, restaurants, commercial kitchens, bakeries & canteens' },
    { label: 'Design', value: 'Heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-fryers': [
    { label: 'Material', value: 'Stainless steel body + SS tank — food grade, rust free' },
    { label: 'Type', value: 'Fryer — single tank / double tank — gas / electric' },
    { label: 'Capacity', value: '8 Ltr / 12 Ltr / 18 Ltr / 25 Ltr — as per model' },
    { label: 'Power', value: 'Gas / 220 V — high-efficiency burner / heater, fast heating' },
    { label: 'Feature', value: 'Quick heating, even frying, thermostat control, oil drain valve, easy cleaning' },
    { label: 'Use', value: 'Hotels, restaurants, fast food, bakeries, snack units & canteens' },
    { label: 'Design', value: 'Heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-griddles': [
    { label: 'Material', value: 'Stainless steel body + heavy-duty MS / SS plate — food grade, rust free' },
    { label: 'Type', value: 'Griddle — flat / grooved — gas / electric — counter top / free standing' },
    { label: 'Size', value: '2 ft / 3 ft / 4 ft — as per model — custom size available' },
    { label: 'Power', value: 'Gas / 220 V — high-efficiency burner / heater, fast & even heating' },
    { label: 'Feature', value: 'Even heat distribution, thermostat control, oil tray, easy cleaning' },
    { label: 'Use', value: 'Hotels, restaurants, fast food, bakeries, dosa, burger & grill units' },
    { label: 'Design', value: 'Heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-ice-cube-machine': [
    { label: 'Material', value: 'Stainless steel body — food grade, rust free' },
    { label: 'Type', value: 'Ice Cube Machine — air cooled / water cooled — automatic' },
    { label: 'Capacity', value: '25 kg / 40 kg / 60 kg / 100 kg / 150 kg per day — as per model' },
    { label: 'Power', value: '220 V — high-efficiency compressor, fast ice making' },
    { label: 'Feature', value: 'Automatic ice making, quick freezing, food-grade ice cubes, easy cleaning, low noise' },
    { label: 'Use', value: 'Hotels, restaurants, cafes, bars, juice shops, bakeries & canteens' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-induction-cookers': [
    { label: 'Material', value: 'Stainless steel body — heat resistant, easy to clean' },
    { label: 'Type', value: 'Commercial, single burner / double burner — touch control' },
    { label: 'Capacity', value: '2,000 W / 3,000 W / 3,500 W / 5,000 W — as per model' },
    { label: 'Power', value: '220 V — fast heating, energy saving, precise temperature control' },
    { label: 'Feature', value: 'Touch control, overheat protection, auto shut off, fast cooking, low noise' },
    { label: 'Use', value: 'Hotels, restaurants, cafes, canteens, homes & cloud kitchens' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-industrial-hood': [
    { label: 'Material', value: 'Stainless steel body — heat resistant, easy to clean' },
    { label: 'Type', value: 'Commercial kitchen exhaust hood — wall type / island type' },
    { label: 'Capacity', value: 'Custom size — 3 ft / 4 ft / 5 ft / 6 ft — as per kitchen' },
    { label: 'Power', value: 'Exhaust fan / blower — powerful suction, low noise, smoke & heat removal' },
    { label: 'Feature', value: 'SS baffle filter, oil collector tray, easy cleaning, strong suction, durable' },
    { label: 'Use', value: 'Hotels, restaurants, cafes, canteens, bakeries & cloud kitchens' },
    { label: 'Design', value: 'Heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-meat-mincer': [
    { label: 'Material', value: 'Stainless steel body — food grade, easy to clean' },
    { label: 'Type', value: 'Commercial electric mincer — heavy duty' },
    { label: 'Capacity', value: '200 kg/hr / 300 kg/hr / 500 kg/hr — as per model' },
    { label: 'Power', value: '220 V — high-torque motor, fast grinding, low noise' },
    { label: 'Feature', value: 'SS blade & plates, reverse function, overload protection, fast & hygienic' },
    { label: 'Use', value: 'Hotels, restaurants, butcher shops, supermarkets & cloud kitchens' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-pizza-oven': [
    { label: 'Material', value: 'Stainless steel body — heat resistant' },
    { label: 'Type', value: 'Commercial electric / gas pizza oven — single deck / double deck' },
    { label: 'Capacity', value: '1 pizza / 2 pizza / 4 pizza — 12 inch / 16 inch — as per model' },
    { label: 'Power', value: 'Electric 220 V / gas — high-temp heating, fast baking, even heat' },
    { label: 'Feature', value: 'Stone base, temp control, timer, top & bottom heating, fast & crispy' },
    { label: 'Use', value: 'Hotels, restaurants, pizza shops, cafes, bakeries & cloud kitchens' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-planetary-mixer': [
    { label: 'Material', value: 'Stainless steel bowl & safety guard — food grade, easy to clean' },
    { label: 'Type', value: 'Commercial planetary mixer — heavy duty, 3-speed gear drive' },
    { label: 'Capacity', value: '10 Ltr / 20 Ltr / 30 Ltr / 40 Ltr — as per model' },
    { label: 'Attachments', value: 'Stainless steel wire whisk, flat beater & spiral dough hook' },
    { label: 'Power', value: '220 V AC, 50 Hz — high-torque motor, low noise' },
    { label: 'Feature', value: 'Safety bowl guard, thermal overload protection, uniform mixing, easy cleaning' },
    { label: 'Use', value: 'Bakeries, hotels, restaurants, pastry shops & commercial kitchens' },
    { label: 'Design', value: 'Heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-pulverizer': [
    { label: 'Material', value: 'Stainless steel body & chamber — food grade, easy to clean' },
    { label: 'Type', value: 'Commercial electric pulverizer — heavy duty' },
    { label: 'Capacity', value: '10–15 kg/hr (dry spices) — as per model' },
    { label: 'Power', value: '220 V — powerful motor, fast grinding, low noise' },
    { label: 'Feature', value: 'SS grinding chamber, fine mesh options, overload protection' },
    { label: 'Use', value: 'Hotels, restaurants, bakeries, spice & food processing units' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-ss-tables-sinks': [
    { label: 'Material', value: 'SS 304 — food-grade stainless steel, rust proof, easy to clean' },
    { label: 'Type', value: 'Commercial kitchen — heavy duty' },
    { label: 'Table Size', value: '3 ft / 4 ft / 5 ft / 6 ft — with undershelf, as per model' },
    { label: 'Sink Size', value: 'Single sink / double sink / three sink — deep bowl, as per model' },
    { label: 'Feature', value: 'Sturdy legs, adjustable bullet feet, splash back, drain board, heavy-duty frame' },
    { label: 'Use', value: 'Hotels, restaurants, commercial kitchens, canteens, bakeries & food processing units' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-undercounter-chillers': [
    { label: 'Material', value: 'SS 304 — food-grade stainless steel, rust proof, easy to clean' },
    { label: 'Type', value: 'Commercial kitchen — storage + work top' },
    { label: 'Size', value: '3 ft / 4 ft / 5 ft / 6 ft — 2 door / 3 door / 4 door, as per model' },
    { label: 'Capacity', value: '200 Ltr / 300 Ltr / 400 Ltr / 550 Ltr — as per model' },
    { label: 'Temperature', value: '0°C to 8°C — digital temperature controller, auto defrost' },
    { label: 'Feature', value: 'Heavy-duty compressor, work top, undershelf, adjustable shelves, lockable door' },
    { label: 'Use', value: 'Hotels, restaurants, bakeries, cafes, canteens & commercial kitchens' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-vegetable-cutter': [
    { label: 'Material', value: 'SS 304 — food-grade stainless steel, rust proof, easy to clean' },
    { label: 'Type', value: 'Commercial kitchen — electric' },
    { label: 'Capacity', value: '200 kg/hr / 300 kg/hr / 500 kg/hr — as per model' },
    { label: 'Power', value: '0.5 HP / 1 HP — 230 V, single phase — as per model' },
    { label: 'Feature', value: 'Multi-cutting blades, slicing, dicing, shredding, heavy-duty motor, safety switch' },
    { label: 'Use', value: 'Hotels, restaurants, canteens, bakeries, mess & commercial kitchens' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ],
  'engineering-water-cooler': [
    { label: 'Material', value: 'SS 304 — food-grade stainless steel, rust proof, easy to clean' },
    { label: 'Type', value: 'Water Cooler — commercial — storage type / instant type' },
    { label: 'Capacity', value: '20 Ltr / 40 Ltr / 80 Ltr / 120 Ltr / 150 Ltr — as per model' },
    { label: 'Cooling', value: 'Fast cooling compressor, chilled water 8°C to 12°C' },
    { label: 'Power', value: '230 V, single phase — as per model' },
    { label: 'Feature', value: 'SS tank, heavy-duty compressor, tap, drain, auto cut-off, safety' },
    { label: 'Use', value: 'Hotels, restaurants, offices, schools, hospitals, factories & commercial spaces' },
    { label: 'Design', value: 'Compact, heavy duty, sturdy & professional — with premium finish' }
  ]
};


/**
 * Plausible draft specifications for layout/content review. These are not
 * supplier-confirmed product data; the modal keeps a visible verification notice.
 */
export const PRODUCT_SPECS_MAP: Record<string, ProductDetailInfo> = Object.fromEntries(
  CATALOG_PRODUCTS.map(product => {
    const title = product.title.toLowerCase();
    let specs: ProductHighlight[];
    let isMelamine = false;
    if (product.category === 'Crockery') {
      isMelamine =
        product.brands.some(b => ['Cello', 'Dinewell', 'Finware', 'Servewell', 'Superware'].includes(b)) ||
        /melamine/i.test(product.title) ||
        /melamine/i.test(product.subtitle);

      const crockerySpecs: Record<string, ProductHighlight[]> = {
        Arcoroc: [
          { label: 'Material', value: 'Commercial-grade tempered glass & opalware' },
          { label: 'Durability', value: 'Shock-resistant & built for high-turnover HORECA dishwashing' },
          { label: 'Range', value: 'Barware, stemware, tumblers, carafes, plates & bowls' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ],
        Ariane: [
          { label: 'Material', value: 'Fine porcelain (100% vegetarian, bone-ash-free)' },
          { label: 'Durability', value: 'Chip-resistant commercial vitrified strength' },
          { label: 'Use', value: 'Casual dining to luxury hotel banquets' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ],
        'Bharath Potteries': [
          { label: 'Material', value: 'Fine bone china — lightweight & translucent' },
          { label: 'Finish', value: 'Classic whites & banquet-ready hospitality designs' },
          { label: 'Durability', value: 'Engineered for everyday commercial hospitality service' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ],
        Borosil: [
          { label: 'Material', value: '100% pure borosilicate glass (BPA-free & non-porous)' },
          { label: 'Thermal Resistance', value: 'Extreme thermal shock resistant — freezer to microwave or direct flame' },
          { label: 'Safety & Care', value: 'Stain-resistant, dishwasher-safe, zero odour retention' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ],
        Claycraft: [
          { label: 'Material', value: 'Commercial-grade ceramic (lead- and cadmium-free)' },
          { label: 'Durability', value: 'Reinforced edges, stackable silhouettes & scratch-resistant glaze' },
          { label: 'Use', value: 'Hotels, restaurants & large-scale banquets' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ],
        JCPL: [
          { label: 'Material', value: 'Commercial-grade fine porcelain (lead- and cadmium-free)' },
          { label: 'Finishes', value: 'Classic crisp whiteware & handcrafted reactive glazes' },
          { label: 'Appliance Safety', value: 'Chip-resistant, stackable; safe for microwaves, ovens & commercial dishwashers' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ],
        Ocean: [
          { label: 'Material', value: 'Lead-free crystal glass (Thailand)' },
          { label: 'Temperature', value: 'Heat resistant up to 140°C, suitable for hot & cold food service; avoid direct flame' },
          { label: 'Durability & Safety', value: 'Dishwasher safe, colour safe for food contact' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ],
        Union: [
          { label: 'Material', value: 'High-quality food-safe glass with crystal-clear finish' },
          { label: 'Ergonomics', value: 'Lightweight, balanced & comfortable to hold' },
          { label: 'Durability', value: 'Resistant to daily wear for hotels, banquets, cafes & restaurants' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ],
        V4: [
          { label: 'Material', value: '100% food-grade recyclable polycarbonate (PC) & polypropylene (PP)' },
          { label: 'Range', value: '250–300 in-house kitchenware & tableware products' },
          { label: 'Durability', value: 'Unbreakable commercial kitchenware & barware for HoReCa' }
        ],
        Yera: [
          { label: 'Material', value: 'Premium quality food-safe glass with brilliant clarity' },
          { label: 'Durability', value: 'Lightweight yet strong; retains shine through daily commercial use' },
          { label: 'Range', value: 'Drinkware, tumblers, carafe sets, mason jars & airtight storage jars' },
          { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }
        ]
      };

      const brand = product.brands[0];
      if (brand === 'Cello') {
        specs = [
          { label: 'Material', value: '100% Food Grade Melamine' },
          { label: 'Colour Finishes', value: 'White, Black, Onyx, Terracotta, Muddy & Walnut' },
          { label: 'Durability', value: 'Chip-resistant, lightweight, shatterproof & stackable' },
          { label: 'Safe for Dishwasher', value: 'Safe for Dish Washer Use' },
          { label: 'Packing', value: '6 pieces per inner box; 24 / 48 per master carton' }
        ];
      } else if (brand === 'Dinewell') {
        specs = [
          { label: 'Material', value: 'Premium Food-Grade Melamine & Ceramic Crockery' },
          { label: 'Safe for Dishwasher', value: 'Safe for Dish Washer Use' },
          { label: 'Heat Resistance', value: 'Heat Resistance up to Temperature of 140°C (melamine range)' },
          { label: 'Durability', value: 'Resistance to Breaking, Cracking, & Chipping' },
          { label: 'Finish', value: 'Glazed Finish' },
          { label: 'Packing', value: '6 pieces per inner box; 24 / 48 per master carton' }
        ];
      } else if (isMelamine) {
        specs = [
          { label: 'Material', value: '100% Food Grade Melamine' },
          { label: 'Safe for Dishwasher', value: 'Safe for Dish Washer Use' },
          { label: 'Heat Resistance', value: 'Heat Resistance up to Temperature of 140°C' },
          { label: 'Durability', value: 'Resistance to Breaking, Cracking, & Chipping' },
          { label: 'Stain Resistance', value: 'Stain Proof, Long Lasting Designs' },
          { label: 'Finish', value: 'Glazed Finish' },
          { label: 'Colour Safety', value: 'Food Contact Grade Colour (Colour safe for food contact)' },
          { label: 'Freezer Safe', value: 'Freezer safe' },
          { label: 'Packing', value: '6 pieces per inner box; 24 / 48 per master carton' }
        ];
      } else if (brand && crockerySpecs[brand]) {
        specs = crockerySpecs[brand];
      } else {
        specs = [{ label: 'Material', value: 'Vitrified ceramic, glazed finish' }, { label: 'Typical pieces', value: '27 cm dinner plate, 20 cm side plate, 15 cm bowl' }, { label: 'Temperature', value: 'Suitable for hot food service; avoid direct flame' }, { label: 'Packing', value: '6 pieces per inner box; 24 per outer carton' }];
      }
    } else if (product.category === 'Cutlery') {
      const cutlerySpecs: Record<string, ProductHighlight[]> = {
        'cutlery-fns': [
          { label: 'Material', value: 'Heavy-gauge stainless steel (lifetime rust-proof guarantee)' },
          { label: 'Thickness', value: '2.5 mm – 5.0 mm' },
          { label: 'Finishes', value: 'Mirror, Matte, PVD & 24K Gold' },
          { label: 'Customisation', value: 'Custom logo engraving available' },
          { label: 'Use', value: 'Luxury hotels, restaurants & banquets' }
        ],
        'cutlery-shapes': [
          { label: 'Material', value: 'Heavy-gauge commercial-grade stainless steel' },
          { label: 'Experience', value: '35+ years of manufacturing excellence' },
          { label: 'Finishes', value: 'Mirror, Satin & Brushed finishes' },
          { label: 'HORECA Collections', value: 'Oslo, Rio, Zodi, Delta, Silk, Gracia, Orbit' },
          { label: 'Customisation', value: 'Custom branding options available' }
        ],
        'cutlery-supreme': [
          { label: 'Material', value: '202 & 304 food-grade stainless steel' },
          { label: 'Finish', value: 'Heavy-duty mirror-polished finish' },
          { label: 'HORECA Collections', value: 'Elegance, Olympus, Hammered & Marino' },
          { label: 'Use', value: 'Commercial kitchens, catering events & luxury hospitality' }
        ],
        'cutlery-venus': [
          { label: 'Material', value: 'Heavy-gauge stainless steel' },
          { label: 'Finishes', value: 'Mirror, Satin, PVD Gold, Rose-Gold & Black' },
          { label: 'Series', value: 'Montreal, Mapple, Ace, Elite, Accent, Alice, Baguette, Dune, Empire, Empress, Eva, Olga, Diamond, Emily, Imperial, Italiano, Profile, Opera, Hexagon' },
          { label: 'Use', value: 'High-end hospitality & luxury hotel dining' }
        ]
      };
      specs = cutlerySpecs[product.id] ?? [
        { label: 'Material', value: 'Food-grade stainless steel' },
        { label: 'Finish', value: 'Polished mirror & satin finishes' },
        { label: 'Use', value: 'Hotels, restaurants & commercial hospitality' }
      ];
    } else if (product.category === 'Linen') {
      if (/bath towels/.test(title)) specs = [{ label: 'Material', value: '100% cotton terry' }, { label: 'Size', value: '70 × 140 cm' }, { label: 'Fabric weight', value: '500 GSM' }, { label: 'Packing', value: '10 pieces per bale' }];
      else if (/hand towels/.test(title)) specs = [{ label: 'Material', value: '100% cotton terry' }, { label: 'Size', value: '40 × 70 cm' }, { label: 'Fabric weight', value: '450 GSM' }, { label: 'Packing', value: '20 pieces per bale' }];
      else if (/face towels/.test(title)) specs = [{ label: 'Material', value: '100% cotton terry' }, { label: 'Size', value: '30 × 30 cm' }, { label: 'Fabric weight', value: '450 GSM' }, { label: 'Packing', value: '50 pieces per bale' }];
      else if (/pool towels/.test(title)) specs = [{ label: 'Material', value: 'Cotton terry' }, { label: 'Size', value: '90 × 180 cm' }, { label: 'Fabric weight', value: '550 GSM' }, { label: 'Packing', value: '10 pieces per bale' }];
      else if (/bath mats/.test(title)) specs = [{ label: 'Material', value: 'Cotton terry with non-slip backing option' }, { label: 'Size', value: '50 × 80 cm' }, { label: 'Fabric weight', value: '800 GSM' }, { label: 'Packing', value: '10 pieces per bale' }];
      else if (/bed sheets/.test(title)) specs = [{ label: 'Material', value: 'Polycotton percale,  T-250 thread count' }, { label: 'Size', value: 'Flat sheet: 275 × 300 cm' }, { label: 'Construction', value: 'Plain weave, white' }, { label: 'Packing', value: '10 pieces per bale' }];
      else if (/duvets/.test(title)) specs = [{ label: 'Cover', value: 'Cotton-rich shell with polyester fill' }, { label: 'Size', value: 'King: 240 × 260 cm' }, { label: 'Fill weight', value: '300 GSM' }, { label: 'Packing', value: '1 piece per bag' }];
      else if (/pillows/.test(title)) specs = [{ label: 'Fill', value: 'Hollow conjugated polyester fibre' }, { label: 'Size', value: '50 × 75 cm' }, { label: 'Fill weight', value: '900 g' }, { label: 'Packing', value: '1 piece per bag' }];
      else if (/curtains/.test(title)) specs = [{ label: 'Material', value: 'Polyester blackout fabric' }, { label: 'Panel size', value: '140 × 240 cm' }, { label: 'Header', value: 'Eyelet or pinch-pleat option' }, { label: 'Packing', value: '1 panel per bag' }];
      else if (/mattress protectors/.test(title)) specs = [{ label: 'Top fabric', value: 'Quilted polycotton' }, { label: 'Size', value: 'King: 180 × 200 cm' }, { label: 'Skirt depth', value: 'Approx. 30 cm' }, { label: 'Packing', value: '1 piece per bag' }];
      else specs = [{ label: 'Material', value: 'Polyester-cotton upholstery fabric' }, { label: 'Typical size', value: /carpet|rug/.test(title) ? 'Area sizes: 120 × 180 cm and 160 × 230 cm' : 'Throw: 130 × 180 cm; cushion: 45 × 45 cm' }, { label: 'Fabric weight', value: 'Approx. 250 GSM' }, { label: 'Packing', value: '1 piece per bag' }];
    } else if (product.category === 'Guest Amenities') {
      if (/toilet rolls/.test(title)) specs = [{ label: 'Paper', value: '2-ply tissue, 17 GSM per ply' }, { label: 'Roll length', value: '100 m' }, { label: 'Roll width', value: '9 cm' }, { label: 'Packing', value: '48 rolls per case' }];
      else if (/bathroom guest kits/.test(title)) specs = [{ label: 'Soap', value: '15 g wrapped guest soap' }, { label: 'Shampoo', value: '30 ml sachet or bottle' }, { label: 'Contents', value: 'Soap, shampoo, dental kit and shower cap' }, { label: 'Packing', value: '100 guest kits per carton' }];
      else if (/sewing/.test(title)) specs = [{ label: 'Sewing kit', value: 'Needle, 6 thread colours, 2 buttons and safety pin' }, { label: 'Medical kit', value: 'Cotton swabs, adhesive strips and antiseptic wipe' }, { label: 'Pack format', value: 'Individually sealed paper pouch' }, { label: 'Packing', value: '500 pouches per carton' }];
      else if (/stationery/.test(title)) specs = [{ label: 'Folder', value: 'Approx. 23 × 32 cm, leatherette finish' }, { label: 'Contents', value: 'Writing pad, 2 sheets hotel stationery, envelope and pen' }, { label: 'Pad size', value: 'A4' }, { label: 'Packing', value: '25 sets per carton' }];
      else if (/slippers/.test(title)) specs = [{ label: 'Upper', value: 'Terry cloth' }, { label: 'Sole', value: '5 mm EVA foam' }, { label: 'Size', value: 'Universal adult size, approx. 28 cm' }, { label: 'Packing', value: '100 pairs per carton' }];
      else if (/liquid amenities/.test(title)) specs = [{ label: 'Products', value: 'Shampoo, conditioner, body wash and lotion' }, { label: 'Pack size', value: '30 ml guest bottle' }, { label: 'Container', value: 'PET bottle with flip-top cap' }, { label: 'Packing', value: '100 bottles per carton' }];
      else if (/glass covers/.test(title)) specs = [{ label: 'Cover diameter', value: '9 cm' }, { label: 'Coaster diameter', value: '9 cm' }, { label: 'Material', value: 'Clear reusable plastic' }, { label: 'Packing', value: '100 pieces per pack' }];
      else if (/hygiene bags/.test(title)) specs = [{ label: 'Laundry bag', value: '50 × 70 cm, non-woven fabric' }, { label: 'Hygiene bag', value: 'Approx. 12 × 20 cm, disposable' }, { label: 'Pack format', value: 'Individually folded guest-room supply' }, { label: 'Packing', value: '100 pieces per inner pack' }];
      else specs = [{ label: 'Item size', value: 'Drinking straw: 20 cm; coaster: 9 cm diameter' }, { label: 'Material', value: 'Paper or food-contact plastic, by item' }, { label: 'Pack quantity', value: '100 pieces per retail pack' }, { label: 'Carton quantity', value: '20 retail packs per carton' }];
    } else if (product.category === 'Kitchen Utensils') {
      const utensilsSpecs: Record<string, ProductHighlight[]> = {
        'All Time': [
          { label: 'Material', value: 'High-quality BPA-free food-grade plastic' },
          { label: 'Durability', value: 'Strong, food-safe, easy to use & built to last' },
          { label: 'Range', value: 'Containers, chopping boards, colanders, scoops, serving trays & dinnerware sets' },
          { label: 'Use', value: 'Kitchen, hospitality storage & daily commercial prep' }
        ],
        Bakers: [
          { label: 'Focus', value: 'Commercial hospitality & foodservice equipment' },
          { label: 'Range', value: 'GN pans, chafing dishes, fryers, bain-maries, mixers, blenders & waffle makers' },
          { label: 'Value', value: 'Engineered to operate faster, safer & more cost-effectively' }
        ],
        Nilkamal: [
          { label: 'Material', value: 'Durable moulded plastic' },
          { label: 'Range', value: 'Crates, modular storage bins, ice boxes, housekeeping trolleys, utility carts & waste bins' },
          { label: 'Feature', value: 'Comfortable, stackable, long-lasting & value-for-money' }
        ],
        'Godrej Cartini': [
          { label: 'Material', value: 'High-quality stainless steel blades with ergonomic handles' },
          { label: 'Range', value: 'Chef, cleaver, carving, bread, paring & dicing knives, kitchen scissors & bamboo boards' },
          { label: 'Feature', value: 'Sharp, long-lasting blades designed for precision, safety & durability' }
        ],
        Indigo: [
          { label: 'Material', value: 'Precision-fabricated commercial metalware & cast iron' },
          { label: 'Range', value: 'Buffetware, bakeware, barware, platters, sizzlers, tea urns, tongs & wire serving' },
          { label: 'Standards', value: 'Focus on quality, hygiene & enduring HORECA performance' }
        ],
        KMW: [
          { label: 'Material', value: 'High-quality steel & metal with rust-proof coating' },
          { label: 'Build', value: 'Heavy-duty precision-made construction for long-lasting performance' },
          { label: 'Range', value: 'Bakeware, barware, cookware, pizzaware, kitchen tools, tableware & tongs' }
        ],
        Kenford: [
          { label: 'Material', value: 'Commercial food-grade Polycarbonate (PC), Melamine, PP & ABS' },
          { label: 'Range', value: 'G.N. pans, dough storage boxes, ingredient bins, glass racks, insulated series & service trolleys' },
          { label: 'Feature', value: 'Durable, easy to clean & built for organized daily commercial use' }
        ],
        Milton: [
          { label: 'Technology', value: 'Thermosteel double-walled vacuum insulation with inner copper coating' },
          { label: 'Material', value: 'Food-grade SS 304 stainless steel, leak-proof & BPA-free' },
          { label: 'Retention', value: 'Locks in hot/cold temperatures for up to 24 hours (Thermosteel range)' },
          { label: 'Range', value: 'Flasks, insulated casseroles, biryani pots, electric kettles, storage jars & cookware' }
        ],
        Mosaic: [
          { label: 'Material', value: 'High-grade stainless steel' },
          { label: 'Range', value: 'Cutlery holders, cookware, barware, bakeware, pizza ware, serving platters & table tops' },
          { label: 'Use', value: 'Modern HORECA kitchens, dining & bar service' }
        ],
        Polyguard: [
          { label: 'Material', value: '100% food-grade, BPA-free virgin plastic' },
          { label: 'Durability', value: 'Strong, unbreakable, lightweight & easy to clean' },
          { label: 'Range', value: 'Air-tight containers, boxes, baskets, dustbins, chopping boards, cookware & cleaning tools' }
        ],
        Pradeep: [
          { label: 'Material', value: 'Heavy-duty food-grade stainless steel' },
          { label: 'Range', value: 'Chafing dishes, stockpots, cookpots, tri-ply cookware, steamers, urns & milk boilers' },
          { label: 'Use', value: 'Designed for speed, hygiene & effortless maintenance in hotels, cafes & institutional kitchens' }
        ],
        Prestige: [
          { label: 'Range', value: 'Pressure cookers, gas stoves, induction cooktops, kettles, grills, coffee makers & OTG' },
          { label: 'Feature', value: 'Built for lasting performance, energy efficiency & everyday kitchen ease' }
        ],
        Rena: [
          { label: 'Material', value: 'High-grade, rust-resistant precision-ground stainless steel' },
          { label: 'Construction', value: 'Hardened & tempered blades with ergonomic anti-slip handles' },
          { label: 'Range', value: 'Chef knives, choppers, steak & shawarma knives, peelers, pizza cutters & sharpening rods' }
        ],
        Rudra: [
          { label: 'Material', value: 'Commercial-grade stainless steel' },
          { label: 'Range', value: 'Triply cookware, multi kadais, insulated food carriers, milk boilers, canisters & dining thalis' },
          { label: 'Use', value: 'Engineered for high-heat heavy daily service in hotels, banquets & large catering' }
        ],
        Sujata: [
          { label: 'Range', value: 'Juicer mixer grinders, mixer blenders, hand blenders, electric kettles, grills & air fryers' },
          { label: 'Engineering', value: 'Heavy-duty commercial & home engineering renowned for reliability & performance' }
        ],
        Varmora: [
          { label: 'Manufacturer', value: 'Varmora Plastech' },
          { label: 'Material', value: '100% Virgin, Food-Grade, BPA-Free Plastic & Stainless Steel' },
          { label: 'Certifications & Care', value: 'FDA approved, non-toxic, airtight, leak-proof, microwave, deep-freezer & dishwasher safe' },
          { label: 'Range', value: 'Insulated casseroles & tiffins, flasks, modular canisters, chopping boards, masala boxes & SS tumblers' }
        ],
        'Zanuff Corvus': [
          { label: 'Specialization', value: 'Commercial HORECA foodservice equipment & heavy-duty cookware' },
          { label: 'Range', value: 'GN pans, chafing dishes, SS frying & grill pans, gelato/ice cream pans, idli/dhokla trays & soup kettles' },
          { label: 'Use', value: 'Back-of-house & front-of-house partner for luxury hotels, cloud kitchens, canteens & banquets' }
        ]
      };
      specs = utensilsSpecs[product.brands[0] ?? ''] ?? [
        { label: 'Material', value: 'Commercial foodservice stainless steel & food-grade polymers' },
        { label: 'Use', value: 'Hotels, restaurants, catering & institutional kitchens' }
      ];
    } else if (product.category === 'House Keeping') {
      const housekeepingSpecs: Record<string, ProductHighlight[]> = {
        'Nilkamal': [
          { label: 'Heritage', value: '7+ decades of global foodservice innovation, locally manufactured key lines' },
          { label: 'Range', value: 'Service & utility trolleys, Camracks, GN pans (PC & SS), insulated food carriers & waste bins' },
          { label: 'Standards', value: 'Food-grade safety & commercial durability for hotels, restaurants & catering' }
        ],
        Conta: [
          { label: 'Manufacturer', value: 'Continental Hygiene Concepts (CONTA)' },
          { label: 'Range', value: 'Mop wringer trolleys, mopping systems, hand dryers, cleaning appliances, bins & safety signage' },
          { label: 'Use', value: 'Housekeeping teams across hotels, hospitals, offices & industrial facilities' }
        ],
        Dabur: [
          { label: 'Range', value: 'Odonil air fresheners, Odopic dishwash, Dazzl floor & surface cleaners, Fem hand wash, Sanifresh WC care' },
          { label: 'Benefit', value: 'Effective germ protection with long-lasting fragrances for institutional hygiene' }
        ],
        'Family Plastic': [
          { label: 'Material', value: 'Durable virgin-grade household & utility polymer' },
          { label: 'Range', value: 'Buckets, basins, baskets, bins, crates, dust pans, cloth hangers, trays & containers' },
          { label: 'Design', value: 'Practical ergonomic designs built for daily commercial & utility use' }
        ],
        'Fresh N Fine': [
          { label: 'Material', value: '100% virgin fibre, elemental chlorine-free & ISO-certified manufacturing' },
          { label: 'Range', value: 'Jumbo rolls, toilet rolls, folded hand towels, facial tissues, kitchen towels, wet wipes & dispensers' },
          { label: 'Use', value: 'High-traffic hospitality, healthcare, corporate offices & institutional venues' }
        ],
        Gala: [
          { label: 'Range', value: 'Brooms, mops, floor wipers, scrubbing brushes, dust pans, scrub pads, sponge wipes & garbage bags' },
          { label: 'Benefit', value: 'Time-saving ergonomic cleaning tools for dusting, mopping, scrubbing & wiping' }
        ],
        Hit: [
          { label: 'Solutions', value: 'Kala HIT mosquito/fly sprays, Lal HIT cockroach sprays, anti-roach gel, chalk & HIT rat pads/cubes' },
          { label: 'Use', value: 'Instant, dependable pest control for cleaner, safer commercial & residential spaces' }
        ],
        Kimberly: [
          { label: 'Brand', value: 'Kimberly-Clark Professional' },
          { label: 'System', value: 'Touch-free dispenser systems paired with high-absorbency paper & wiping technologies' },
          { label: 'Range', value: 'Roll & single-sheet towels, toilet & facial tissue solutions, skin care & air care' }
        ],
        Premier: [
          { label: 'Manufacturer', value: 'Premier Tissues India Ltd.' },
          { label: 'Range', value: 'Facial tissues, toilet rolls, kitchen towels, tissue napkins, wet wipes, foil, cling film & compostable bags' },
          { label: 'Use', value: 'Premium sustainable tissue & food-wrap hygiene for hospitality and institutions' }
        ],
        Reckitt: [
          { label: 'Brands', value: 'Dettol, Lizol, Harpic, Colin, Air Wick, Finish, Mortein, Vanish, Cherry Blossom & Robin' },
          { label: 'Focus', value: '7+ decades of germ protection, surface disinfection & institutional hygiene' }
        ],
        Roots: [
          { label: 'Manufacturer', value: 'Roots Multiclean Ltd.' },
          { label: 'Equipment Range', value: 'Scrubber-driers, single-disc floor scrubbers, industrial vacuums, high-pressure washers & housekeeping carts' },
          { label: 'Tools & Accessories', value: 'Bucket wringer trolleys, microfiber mops, telescopic poles, squeegees, caution boards & detergents' }
        ],
        Skylark: [
          { label: 'Supplier', value: 'Skylark Industries' },
          { label: 'Range', value: 'Bill folders, menu folders, conference folders, cheque book holders, certificate holders, QR stands & acrylic displays' },
          { label: 'Application', value: 'Executive filing, hospitality presentation & display accessories for hotels, restaurants & offices' }
        ]
      };
      specs = housekeepingSpecs[product.brands[0] ?? ''] ?? [
        { label: 'Focus', value: 'Commercial housekeeping, sanitation & facility care supplies' },
        { label: 'Use', value: 'Hotels, hospitals, offices & institutional venues' }
      ];
    } else if (product.category === 'Cleaning Chemicals') {
      if (product.id === 'chemicals-diversey') {
        specs = [
          { label: 'Formulation', value: 'Biological, enzyme-based & plant-derived ultra-concentrates' },
          { label: 'Dosing & Safety', value: 'Colour-coded numbered labels & closed-loop dispensers' },
          { label: 'Compliance', value: 'Full MSDS / TDS documentation (FSSAI, HACCP & healthcare standards)' },
          { label: 'Surface Safety', value: 'pH-balanced, material-safe for stainless steel, stone floors & plumbing' }
        ];
      } else if (product.id === 'chemicals-sac') {
        specs = [
          { label: 'Range', value: '24+ specialized commercial housekeeping, healthcare & industrial solutions' },
          { label: 'Value', value: 'Budget-friendly domestic alternative to multinational brands' },
          { label: 'Safety', value: 'Use PPE and follow the manufacturer label' }
        ];
      } else {
        specs = [
          { label: 'Formulation', value: '100% enzyme-based, biodegradable & non-toxic — zero toxic residues' },
          { label: 'Key Benefits', value: 'Removes grease & odours naturally; zero water/soil contamination; improves indoor air quality' },
          { label: 'Certifications', value: 'Certified by global safety & hygiene standards; supports green building certifications' }
        ];
      }
    } else {
      const engineeringSpecs: Record<string, ProductHighlight[]> = {
        'engineering-commercial-gas-ranges': [{ label: 'Burners', value: '4 × 6 kW open burners' }, { label: 'Gas input', value: '24 kW total; LPG/PNG jet options' }, { label: 'Dimensions', value: '800 × 700 × 850 mm' }, { label: 'Construction', value: '304 stainless-steel worktop' }],
        'engineering-induction-cookers': [{ label: 'Rated power', value: '3.5 kW' }, { label: 'Supply', value: '230 V AC, 50 Hz, 16 A' }, { label: 'Temperature range', value: '60–240°C' }, { label: 'Cookware', value: 'Magnetic-base pans, 12–26 cm' }],
        'engineering-dosa-plates': [{ label: 'Plate size', value: '600 × 600 mm' }, { label: 'Heating', value: '9 kW LPG burner assembly' }, { label: 'Plate', value: '12 mm mild-steel cooking surface' }, { label: 'Dimensions', value: '750 × 800 × 850 mm' }],
        'engineering-griddles': [{ label: 'Cooking surface', value: '600 × 600 mm' }, { label: 'Heating', value: '9 kW gas burner' }, { label: 'Plate thickness', value: '12 mm mild steel' }, { label: 'Dimensions', value: '750 × 800 × 850 mm' }],
        'engineering-commercial-refrigerators': [{ label: 'Gross capacity', value: '600 L' }, { label: 'Temperature', value: '+2°C to +8°C' }, { label: 'Cooling', value: 'Fan-assisted; digital controller' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-deep-freezers': [{ label: 'Gross capacity', value: '500 L' }, { label: 'Temperature', value: '-18°C to -22°C' }, { label: 'Defrost', value: 'Manual defrost' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-undercounter-chillers': [{ label: 'Gross capacity', value: '300 L' }, { label: 'Temperature', value: '+2°C to +8°C' }, { label: 'Doors', value: '2 hinged doors' }, { label: 'Dimensions', value: '1360 × 700 × 850 mm' }],
        'engineering-display-counters': [{ label: 'Display length', value: '1,200 mm' }, { label: 'Temperature', value: '+2°C to +8°C' }, { label: 'Refrigerant', value: 'R290 system' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-shawarma-machine': [{ label: 'Meat capacity', value: '25 kg' }, { label: 'Burners', value: '4 infrared burners' }, { label: 'Heating input', value: '8 kW LPG' }, { label: 'Skewer height', value: '700 mm' }],
        'engineering-chicken-grill-machine': [{ label: 'Capacity', value: '8 whole chickens' }, { label: 'Heating', value: '6 × 2 kW electric elements' }, { label: 'Rotisserie', value: 'Motor-driven, 4 spits' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-dough-kneader': [{ label: 'Bowl capacity', value: '25 kg dough' }, { label: 'Motor', value: '1.5 kW' }, { label: 'Bowl speed', value: '25 rpm' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-vegetable-cutter': [{ label: 'Output', value: '150–250 kg/hour' }, { label: 'Motor', value: '550 W' }, { label: 'Discs', value: '5 interchangeable cutting discs' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-pulverizer': [{ label: 'Output', value: '10–15 kg/hour (dry spices)' }, { label: 'Motor', value: '2 HP' }, { label: 'Grinding chamber', value: 'Stainless steel' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-meat-mincer': [{ label: 'Output', value: '150 kg/hour' }, { label: 'Mouth plate', value: 'No. 22' }, { label: 'Motor', value: '1.5 HP' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-planetary-mixer': [{ label: 'Bowl capacity', value: '20 L' }, { label: 'Batches', value: 'Up to 5 kg flour per batch' }, { label: 'Attachments', value: 'Whisk, beater and dough hook' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-deck-oven': [{ label: 'Chamber', value: '2 decks, 2 trays per deck' }, { label: 'Tray size', value: '600 × 400 mm' }, { label: 'Temperature', value: '50–300°C' }, { label: 'Heating', value: '6 kW per deck' }],
        'engineering-convection-oven': [{ label: 'Capacity', value: '4 trays, 600 × 400 mm' }, { label: 'Temperature', value: '50–300°C' }, { label: 'Fan', value: 'Reversible convection fan' }, { label: 'Supply', value: '6.5 kW, 415 V three-phase' }],
        'engineering-pizza-oven': [{ label: 'Chamber', value: 'Single deck, 4 × 12-inch pizzas' }, { label: 'Temperature', value: '50–450°C' }, { label: 'Deck', value: 'Refractory stone' }, { label: 'Heating', value: '6 kW electric' }],
        'engineering-dishwasher': [{ label: 'Rack size', value: '500 × 500 mm' }, { label: 'Output', value: 'Up to 40 racks/hour' }, { label: 'Wash cycle', value: '90 / 120 seconds' }, { label: 'Electrical load', value: '9 kW, 415 V three-phase' }],
        'engineering-water-cooler': [{ label: 'Storage tank', value: '40 L' }, { label: 'Cooling output', value: '40 L/hour at 10°C rise' }, { label: 'Refrigerant', value: 'R134a' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-ice-cube-machine': [{ label: 'Daily production', value: '50 kg/24 hours' }, { label: 'Storage bin', value: '20 kg' }, { label: 'Ice type', value: 'Hollow cube' }, { label: 'Supply', value: '230 V AC, 50 Hz' }],
        'engineering-industrial-hood': [{ label: 'Body', value: '304 stainless steel, 1.0 mm' }, { label: 'Hood size', value: '1,800 × 1,000 × 500 mm' }, { label: 'Exhaust airflow', value: '2,500 m³/hour' }, { label: 'Filter', value: 'Baffle filters, removable' }],
        'engineering-fresh-air-exhaust': [{ label: 'Airflow', value: '2,500 m³/hour per fan' }, { label: 'Fan motor', value: '1.5 kW' }, { label: 'Duct size', value: '450 mm diameter' }, { label: 'Supply', value: '415 V, three-phase' }],
        'engineering-ss-tables-sinks': [{ label: 'Material', value: '304 stainless steel, 1.2 mm top' }, { label: 'Table size', value: '1,500 × 700 × 850 mm' }, { label: 'Sink bowl', value: '500 × 450 × 300 mm' }, { label: 'Finish', value: 'No. 4 brushed finish' }],
        'engineering-fryers': [{ label: 'Oil capacity', value: '2 × 8 L tanks' }, { label: 'Heating', value: '2 × 6 kW electric elements' }, { label: 'Temperature', value: '60–200°C thermostat' }, { label: 'Supply', value: '415 V, three-phase' }]
      };
      specs = engineeringSpecs[product.id] || [{ label: 'Capacity', value: 'Approx. 20 L working capacity' }, { label: 'Construction', value: '304 stainless-steel food-contact surfaces' }, { label: 'Dimensions', value: 'Approx. 600 × 600 × 850 mm' }, { label: 'Supply', value: '230 V AC, 50 Hz' }];
    }
    const finalSpecs = SPEC_OVERRIDES[product.id] ?? specs;
    const galleryImages = product.brands.includes('Arcoroc')
      ? Array.from(new Set([product.image, '/images/crockery_arcoroc_stemware.webp', '/images/crockery_arcoroc_tableware.webp']))
      : [product.image];

    return [product.id, {
      tagline: product.subtitle || product.title,
      galleryImages,
      highlights: [
        { label: 'Product', value: product.title },
        { label: 'Classification', value: product.category },
        ...product.brands.map(brand => ({ label: 'Brand', value: brand })),
        ...finalSpecs
      ],
      features: finalSpecs
    }];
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
export const BRAND_BROCHURES: Record<string, string> = {
  Dinewell: '/brochures/dinewell-catalogue.pdf'
};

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

export const CONTACT_INFO = {
  company: 'Care4 Associates',
  addressLine1: 'Shanum, TC-26/1960, GPO Lane,',
  addressLine2: 'Statue, Thiruvananthapuram – 695 001,',
  addressLine3: 'Kerala, India.',
  fullAddress: 'Care4 Associates, Shanum, TC-26/1960, GPO Lane, Statue, Thiruvananthapuram – 695 001, Kerala, India.',
  emails: [
    'care4associate@gmail.com',
    'info@care4associates.com'
  ],
  landlines: [
    '+91 471 245 0977',
    '+91 471 247 5111'
  ],
  mobiles: [
    '+91 99954 65830',
    '+91 98470 11830'
  ],
  whatsapp: '+91 99955 34830',
  whatsappUrl: 'https://wa.me/919995534830',
  mapEmbedUrl: 'https://maps.google.com/maps?q=Care4+Associates,+GPO+Lane,+Statue,+Thiruvananthapuram,+Kerala+695001&t=&z=16&ie=UTF8&iwloc=&output=embed',
  // Universal Maps URL: opens the web map on desktop, offers the app on mobile. The old maps.app.goo.gl short link only worked in the app.
  mapDirectionsUrl: 'https://www.google.com/maps/search/?api=1&query=Care4%20Associates%2C%20Shanum%2C%20TC-26%2F1960%2C%20GPO%20Lane%2C%20Statue%2C%20Thiruvananthapuram%20695001%2C%20Kerala%2C%20India'
};
