import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_THEME_OPTIONS } from "../src/lib/types";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Habbito BD (habbitobd.com) database...");

  // 1. Official Habbito Store Settings (Native BDT ৳ only, 1:1 rate)
  const storePayload = {
    brandName: "Habbito",
    brandTagline: "STYLE • COMFORT • ELEGANCE",
    announcementText:
      "Sometimes satisfaction requires fulfilling your habits — New Season & Winter Drop Live",
    announcementLinkText: "Explore Drop",
    announcementLinkUrl: "/shop",
    primaryColor: "#576335",
    hotline: "01716-863259",
    email: "habbitoclothing@gmail.com",
    address:
      "Outlet 01 — Khaja Road, Khorompara Mor, Bahaddarhat, Chattogram 4212",
    footerAbout:
      "Sometimes satisfaction requires fulfilling your habits. Minimalist-luxe & urban streetwear crafted for Style, Comfort, and Elegance across Bangladesh.",
    copyrightText:
      "© 2026 Habbito Clothing (habbitobd.com). All Rights Reserved.",
    defaultCurrency: "BDT",
    usdToBdtRate: 1,
    freeShippingThreshold: 2000, // ৳2,000
    shippingFeeUsd: 120, // ৳120 nationwide default
    socialHandle: "@habbitoclothing",
    socialLinksJson: JSON.stringify({
      facebook: "https://www.facebook.com/habbitoclothing/",
      instagram: "https://www.instagram.com/habbito__",
    }),
    headerStyle: "default",
    footerTheme: "dark",
    enableCookieBanner: true,
    enableSalePopup: true,
    enableNewsletterPopup: false,
    themeOptionsJson: JSON.stringify(DEFAULT_THEME_OPTIONS),
  };

  await prisma.storeSetting.upsert({
    where: { id: "default" },
    update: storePayload,
    create: { id: "default", ...storePayload },
  });

  // 2. Users (Official Habbito Admin + Legacy Admin Alias + Demo Customer)
  const adminHash = await bcrypt.hash("Owner@2026!", 10);
  const customerHash = await bcrypt.hash("Customer@2026!", 10);

  await prisma.user.upsert({
    where: { email: "habbitoclothing@gmail.com" },
    update: { passwordHash: adminHash, role: "ADMIN", phone: "01716-863259" },
    create: {
      name: "Habbito Owner",
      email: "habbitoclothing@gmail.com",
      passwordHash: adminHash,
      phone: "01716-863259",
      role: "ADMIN",
    },
  });

  await prisma.user.upsert({
    where: { email: "owner@velorastore.com" },
    update: { passwordHash: adminHash, role: "ADMIN", name: "Habbito Admin" },
    create: {
      name: "Habbito Admin",
      email: "owner@velorastore.com",
      passwordHash: adminHash,
      phone: "01716-863259",
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@habbitobd.com" },
    update: { passwordHash: customerHash },
    create: {
      name: "Tanvir Ahmed",
      email: "customer@habbitobd.com",
      passwordHash: customerHash,
      phone: "01812-554433",
      role: "CUSTOMER",
    },
  });

  // Clean previous catalog rows before fresh Habbito catalog seed
  await prisma.orderItem.deleteMany();
  await prisma.orderHistory.deleteMany();
  await prisma.orderReturn.deleteMany();
  await prisma.order.deleteMany();
  await prisma.flashSaleItem.deleteMany();
  await prisma.flashSale.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.brand.deleteMany();

  // 3. Authentic Habbito Categories (6 Pillars + 10 Subcategories)
  const parentCategories = [
    {
      name: "Winter & Hoodies",
      slug: "winter-hoodies",
      iconName: "Flame",
      imageUrl: "/images/habbito/editorial/cat-hoodies.jpg",
      description:
        "Contrast stitch & stone acid-wash heavy fleece hoodies and sweatshirts",
      isFeatured: true,
      sortOrder: 1,
    },
    {
      name: "Acid Wash & Raglan Tees",
      slug: "acid-wash-tees",
      iconName: "Sparkles",
      imageUrl: "/images/habbito/products/habitto-acid-wash-1.png",
      description:
        "Signature enzyme stone-washed & contrast-piped raglan oversized tees",
      isFeatured: true,
      sortOrder: 2,
    },
    {
      name: "Oversized & Unisex Tees",
      slug: "oversized-tees",
      iconName: "Shirt",
      imageUrl: "/images/habbito/editorial/cat-oversized-tees.jpg",
      description:
        "High-density boxy minimal & graphic tees styled for men and unisex fits",
      isFeatured: true,
      sortOrder: 3,
    },
    {
      name: "Sweatpants & Bottoms",
      slug: "sweatpants-trousers",
      iconName: "Layers",
      imageUrl: "/images/habbito/editorial/cat-trousers.jpg",
      description:
        "Piphen imported terry baggy sweatpants, utility cargos, chinos & denim",
      isFeatured: true,
      sortOrder: 4,
    },
    {
      name: "Shirts & Polos",
      slug: "shirts-polos",
      iconName: "Award",
      imageUrl: "/images/habbito/editorial/cat-cuban-shirts.jpg",
      description:
        "Cuban camp-collar shirts, washed denim button-ups, oxford & pique polos",
      isFeatured: true,
      sortOrder: 5,
    },
    {
      name: "Exclusive Combos",
      slug: "exclusive-combos",
      iconName: "Gift",
      imageUrl: "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
      description:
        "Fulfill Your Habit value combos — curated tee + baggy pants & twin sets",
      isFeatured: true,
      sortOrder: 6,
    },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of parentCategories) {
    const saved = await prisma.category.create({ data: cat });
    categoryMap[cat.slug] = saved.id;
  }

  const subCategories = [
    {
      name: "Stone Acid Wash Hoodies",
      slug: "stone-acid-wash-hoodies",
      iconName: "Flame",
      imageUrl: "/images/habbito/products/hbt-hoodie-charcoal.jpg",
      parentId: categoryMap["winter-hoodies"],
      isFeatured: false,
      sortOrder: 1,
    },
    {
      name: "Heavyweight Sweatshirts",
      slug: "heavyweight-sweatshirts",
      iconName: "Flame",
      imageUrl: "/images/habbito/products/hbt-sweatshirt-black.jpg",
      parentId: categoryMap["winter-hoodies"],
      isFeatured: false,
      sortOrder: 2,
    },
    {
      name: "Raglan Contrast-Piped Tees",
      slug: "raglan-piped-tees",
      iconName: "Sparkles",
      imageUrl: "/images/habbito/products/habitto-streetwear-shoot-3.jpg",
      parentId: categoryMap["acid-wash-tees"],
      isFeatured: false,
      sortOrder: 1,
    },
    {
      name: "Enzyme Stone Wash Tees",
      slug: "enzyme-stone-wash-tees",
      iconName: "Sparkles",
      imageUrl: "/images/habbito/products/habitto-acid-wash-2.png",
      parentId: categoryMap["acid-wash-tees"],
      isFeatured: false,
      sortOrder: 2,
    },
    {
      name: "Piphen Baggy Sweatpants",
      slug: "piphen-baggy-sweatpants",
      iconName: "Layers",
      imageUrl: "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
      parentId: categoryMap["sweatpants-trousers"],
      isFeatured: false,
      sortOrder: 1,
    },
    {
      name: "Cargo & Joggers",
      slug: "cargo-joggers",
      iconName: "Layers",
      imageUrl: "/images/habbito/products/hbt-cargo-olive.jpg",
      parentId: categoryMap["sweatpants-trousers"],
      isFeatured: false,
      sortOrder: 2,
    },
    {
      name: "Chinos & Denim",
      slug: "chinos-denim",
      iconName: "Layers",
      imageUrl: "/images/habbito/products/hbt-chino-beige.jpg",
      parentId: categoryMap["sweatpants-trousers"],
      isFeatured: false,
      sortOrder: 3,
    },
    {
      name: "Cuban & Casual Shirts",
      slug: "cuban-casual-shirts",
      iconName: "Shirt",
      imageUrl: "/images/habbito/products/hbt-cuban-olive.jpg",
      parentId: categoryMap["shirts-polos"],
      isFeatured: false,
      sortOrder: 1,
    },
    {
      name: "Denim & Oxford Shirts",
      slug: "denim-oxford-shirts",
      iconName: "Shirt",
      imageUrl: "/images/habbito/products/hbt-oxford-blue.jpg",
      parentId: categoryMap["shirts-polos"],
      isFeatured: false,
      sortOrder: 2,
    },
    {
      name: "Pique Polo Shirts",
      slug: "pique-polo-shirts",
      iconName: "Shirt",
      imageUrl: "/images/habbito/products/hbt-polo-olive.jpg",
      parentId: categoryMap["shirts-polos"],
      isFeatured: false,
      sortOrder: 3,
    },
  ];

  for (const sub of subCategories) {
    const saved = await prisma.category.create({ data: sub });
    categoryMap[sub.slug] = saved.id;
  }

  // 4. Habbito Sub-Lines / Brands
  const brandDefs = [
    {
      name: "Habbito Originals",
      slug: "habbito-originals",
      logoUrl: "/images/habbito/brand/habbito-logo.jpg",
      website: "https://www.facebook.com/habbitoclothing/",
    },
    {
      name: "Habbito Winter Studio",
      slug: "habbito-winter-studio",
      logoUrl: "/images/habbito/brand/habbito-logo.jpg",
      website: "https://www.facebook.com/habbitoclothing/",
    },
    {
      name: "Habbito Piphen Line",
      slug: "habbito-piphen",
      logoUrl: "/images/habbito/brand/habbito-logo.jpg",
      website: "https://www.facebook.com/habbitoclothing/",
    },
    {
      name: "Habbito Essentials",
      slug: "habbito-essentials",
      logoUrl: "/images/habbito/brand/habbito-logo.jpg",
      website: "https://www.instagram.com/habbito__",
    },
  ];

  const brandMap: Record<string, string> = {};
  for (const b of brandDefs) {
    const saved = await prisma.brand.create({ data: b });
    brandMap[b.slug] = saved.id;
  }

  const sizesMtoXXL = JSON.stringify(["M", "L", "XL", "XXL"]);

  // 5. Authentic Habbito Product Catalog (16 Products; exact BDT via usdToBdtRate=100)
  const productDefs = [
    {
      name: "Black Oversize Stone Acid Wash Tee — Orbit Edition",
      slug: "black-oversize-stone-acid-wash-tee-orbit",
      sku: "HBT-AW-001",
      shortDescription:
        "Signature enzyme stone acid-wash heavyweight combed cotton tee with relaxed drop-shoulder streetwear drape.",
      description:
        "Crafted from dense 100% combed cotton and finished through an artisanal stone enzyme wash, every piece carries an unmistakable vintage charcoal patina. Pre-shrunk with a reinforced anti-sag Lycra rib collar built for everyday comfort and elegance.",
      priceUsd: 650, // ৳650
      salePriceUsd: 590, // ৳590
      stock: 84,
      isFeatured: true,
      isTrending: true,
      isHot: true,
      badgeText: "New Season",
      collectionTag: "Studio Rack",
      tagsCsv: "new-arrival,acid-wash,oversized,hanger-hero,unisex",
      primaryImage: "/images/habbito/products/habitto-acid-wash-1.png",
      secondaryImage: "/images/habbito/editorial/prod-acid-black-model.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/habitto-acid-wash-1.png",
        "/images/habbito/editorial/prod-acid-black-model.jpg",
        "/images/habbito/editorial/look-1-acid-black.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Stone Charcoal", hex: "#232526" },
        { name: "Washed Obsidian", hex: "#141517" },
      ]),
      sizesJson: sizesMtoXXL,
      variantMatrixJson: JSON.stringify([
        { color: "Stone Charcoal", size: "M", stock: 18, imageUrl: "/images/habbito/products/habitto-acid-wash-1.png" },
        { color: "Stone Charcoal", size: "L", stock: 24, imageUrl: "/images/habbito/products/habitto-acid-wash-1.png" },
        { color: "Stone Charcoal", size: "XL", stock: 14, imageUrl: "/images/habbito/products/habitto-acid-wash-1.png" },
        { color: "Stone Charcoal", size: "XXL", stock: 8, imageUrl: "/images/habbito/products/habitto-acid-wash-1.png" },
        { color: "Washed Obsidian", size: "M", stock: 6, imageUrl: "/images/habbito/editorial/prod-acid-black-model.jpg" },
        { color: "Washed Obsidian", size: "L", stock: 8, imageUrl: "/images/habbito/editorial/prod-acid-black-model.jpg" },
        { color: "Washed Obsidian", size: "XL", stock: 4, imageUrl: "/images/habbito/editorial/prod-acid-black-model.jpg" },
        { color: "Washed Obsidian", size: "XXL", stock: 2, imageUrl: "/images/habbito/editorial/prod-acid-black-model.jpg" },
      ]),
      specsJson: JSON.stringify([
        { label: "Fabric", value: "Heavyweight 100% Combed Cotton" },
        { label: "Finish", value: "Enzyme Stone Acid Washed" },
        { label: "Fit", value: "Oversized Drop-Shoulder (Unisex)" },
        { label: "Sizes", value: "M, L, XL, XXL" },
      ]),
      categoryId: categoryMap["acid-wash-tees"],
      brandId: brandMap["habbito-originals"],
    },
    {
      name: 'Slate Navy Stone Acid Wash Tee — "Self Discovery" Edition',
      slug: "slate-navy-stone-acid-wash-tee",
      sku: "HBT-AW-002",
      shortDescription:
        "Deep slate-navy enzyme stone-washed oversized graphic tee with vintage distressed character.",
      description:
        "Designed for bold minimalists. Features a rich slate-indigo mineral wash, breathable heavyweight knit structure, and crisp front editorial typography that pairs effortlessly with baggy sweatpants or denim.",
      priceUsd: 690, // ৳690
      salePriceUsd: 620, // ৳620
      stock: 56,
      isFeatured: true,
      isTrending: true,
      isHot: false,
      badgeText: "Studio Rack",
      collectionTag: "Studio Rack",
      tagsCsv: "new-arrival,acid-wash,navy,hanger-hero",
      primaryImage: "/images/habbito/products/habitto-acid-wash-2.png",
      secondaryImage: "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/habitto-acid-wash-2.png",
        "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Acid Slate Navy", hex: "#28364e" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "Premium Enzyme-Washed Cotton" },
        { label: "Silhouette", value: "Relaxed Boxy Fit" },
        { label: "Collar", value: "2.8cm High-Ribbed Crewneck" },
      ]),
      categoryId: categoryMap["acid-wash-tees"],
      brandId: brandMap["habbito-originals"],
    },
    {
      name: '"Together In Peace / Lost In My Thoughts" Acid Wash Tee',
      slug: "together-in-peace-acid-wash-oversize-tee",
      sku: "HBT-AW-003",
      shortDescription:
        "Front-and-back statement stone acid-wash unisex oversized tee seen in Habbito's signature couple campaign.",
      description:
        "Built in faith, driven by purpose. Features clean chest typography on the front and Habbito's iconic 'Together In Peace' artwork across the back. Styled for both men and women seeking relaxed urban comfort.",
      priceUsd: 680, // ৳680
      salePriceUsd: 620, // ৳620
      stock: 62,
      isFeatured: true,
      isTrending: true,
      isHot: true,
      badgeText: "Bestseller",
      collectionTag: "Studio Rack",
      tagsCsv: "new-arrival,acid-wash,unisex,couple,hanger-hero",
      primaryImage: "/images/habbito/products/habitto-acid-wash-3.png",
      secondaryImage: "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/habitto-acid-wash-3.png",
        "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Washed Vintage Black", hex: "#1f2022" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Print", value: "High-Definition Puff & Screen Print (Front + Back)" },
        { label: "Fit", value: "Unisex Oversized Drop-Shoulder" },
        { label: "Sizes", value: "M, L, XL, XXL" },
      ]),
      categoryId: categoryMap["acid-wash-tees"],
      brandId: brandMap["habbito-originals"],
    },
    {
      name: "Crisp Off-White Club Graphic Heavyweight Oversize Tee",
      slug: "crisp-white-club-graphic-oversize-tee",
      sku: "HBT-OS-004",
      shortDescription:
        "Non-sheer high-density pure white oversized crewneck tee with vibrant contemporary club artwork.",
      description:
        "Engineered from high-density combed cotton so white never feels thin or see-through. Holds its crisp architectural shoulder line wash after wash.",
      priceUsd: 650, // ৳650
      salePriceUsd: 580, // ৳580
      stock: 70,
      isFeatured: true,
      isTrending: false,
      isHot: false,
      badgeText: "New Arrival",
      collectionTag: "Studio Rack",
      tagsCsv: "new-arrival,white-tee,oversized,hanger-hero",
      primaryImage: "/images/habbito/products/habitto-white-oversize-1.png",
      secondaryImage: "/images/habbito/products/habitto-white-oversize-2.png",
      galleryImages: JSON.stringify([
        "/images/habbito/products/habitto-white-oversize-1.png",
        "/images/habbito/products/habitto-white-oversize-2.png",
      ]),
      colorsJson: JSON.stringify([
        { name: "Studio White", hex: "#f5f5f3" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "High-Density Non-Sheer Combed Cotton" },
        { label: "Fit", value: "Boxy Oversized" },
        { label: "Care", value: "Cold Gentle Wash" },
      ]),
      categoryId: categoryMap["oversized-tees"],
      brandId: brandMap["habbito-essentials"],
    },
    {
      name: "Contrast Stitch & Stone Acid Wash Heavy Fleece Hoodie",
      slug: "contrast-stone-acid-wash-hoodie-charcoal",
      sku: "HBT-WD-005",
      shortDescription:
        "Flagship Winter Drop hoodie crafted from ultra-plush heavy fleece knit with contrast industrial seam stitching.",
      description:
        "As previewed in Habbito's Winter Drop reels: heavyweight brushed fleece interior, double-layered structured hood, precision industrial overlock contrast stitching, and deep kangaroo pocket.",
      priceUsd: 1490, // ৳1,490
      salePriceUsd: 1290, // ৳1,290
      stock: 44,
      isFeatured: true,
      isTrending: true,
      isHot: true,
      badgeText: "Winter Drop",
      collectionTag: "Studio Rack",
      tagsCsv: "winter-drop,hoodie,acid-wash,new-arrival,hanger-hero",
      primaryImage: "/images/habbito/products/hbt-hoodie-charcoal.jpg",
      secondaryImage: "/images/habbito/editorial/look-4-hoodie-charcoal.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/hbt-hoodie-charcoal.jpg",
        "/images/habbito/editorial/look-4-hoodie-charcoal.jpg",
        "/images/habbito/editorial/prod-hoodie-charcoal-flatlay.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Slate Charcoal", hex: "#353638" },
        { name: "Off-White Cream", hex: "#e6dfd3" },
        { name: "Midnight Navy", hex: "#1e293b" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Material", value: "Heavy Brushed Winter Fleece Knit" },
        { label: "Detailing", value: "Contrast Stitch & Enzyme Wash" },
        { label: "Hood", value: "Double-Lined No-Flop Construction" },
      ]),
      addOnOptionsJson: JSON.stringify([
        { label: "Habbito Signature Gift Box", extraUsd: 100 },
        { label: "Custom Gift Note Card", extraUsd: 40 },
      ]),
      categoryId: categoryMap["winter-hoodies"],
      brandId: brandMap["habbito-winter-studio"],
    },
    {
      name: "Deep Maroon Garment-Dyed Streetwear Pullover Hoodie",
      slug: "deep-maroon-streetwear-pullover-hoodie",
      sku: "HBT-WD-006",
      shortDescription:
        "Rich burgundy-maroon heavyweight fleece hoodie with minimal luxury drape and snug rib-knit cuffs.",
      description:
        "Warmth without bulk. Tailored in Habbito's relaxed winter block with soft brushed interior fleece and durable double-needle construction.",
      priceUsd: 1450, // ৳1,450
      salePriceUsd: 1250, // ৳1,250
      stock: 38,
      isFeatured: true,
      isTrending: false,
      isHot: true,
      badgeText: "Winter Drop",
      collectionTag: "Studio Rack",
      tagsCsv: "winter-drop,hoodie,maroon,new-arrival,hanger-hero",
      primaryImage: "/images/habbito/products/hbt-hoodie-maroon.jpg",
      secondaryImage: "/images/habbito/editorial/cat-hoodies.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/hbt-hoodie-maroon.jpg",
        "/images/habbito/editorial/cat-hoodies.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Deep Maroon", hex: "#631d2b" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "Brushed Heavy Fleece" },
        { label: "Fit", value: "Relaxed Drop-Shoulder" },
        { label: "Sizes", value: "M, L, XL, XXL" },
      ]),
      categoryId: categoryMap["winter-hoodies"],
      brandId: brandMap["habbito-winter-studio"],
    },
    {
      name: '"Fulfill Your Habit" Signature Brush-Script Oversize Tee',
      slug: "fulfill-your-habit-signature-oversize-tee",
      sku: "HBT-RG-007",
      shortDescription:
        "Iconic Habbito chest brush-script tee in jet black & midnight navy — soft, breathable, and structured.",
      description:
        "Worn in Habbito's official studio campaign. Delivers effortless everyday street elegance with crisp chest branding and relaxed sleeves.",
      priceUsd: 680, // ৳680
      salePriceUsd: 590, // ৳590
      stock: 95,
      isFeatured: true,
      isTrending: true,
      isHot: false,
      badgeText: "Signature",
      collectionTag: "New Season",
      tagsCsv: "new-season,oversized,signature,raglan",
      primaryImage: "/images/habbito/products/habitto-streetwear-shoot-3.jpg",
      secondaryImage: "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/habitto-streetwear-shoot-3.jpg",
        "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
        "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Jet Black", hex: "#141414" },
        { name: "Midnight Navy", hex: "#1e2640" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "Premium Combed Cotton Jersey" },
        { label: "Branding", value: "Signature Habbito Chest Crest" },
        { label: "Sizes", value: "M, L, XL, XXL" },
      ]),
      categoryId: categoryMap["oversized-tees"],
      brandId: brandMap["habbito-originals"],
    },
    {
      name: "Habbito Piphen Contrast-Panel Baggy Sweatpants",
      slug: "habbito-piphen-contrast-baggy-sweatpants",
      sku: "HBT-PP-008",
      shortDescription:
        "Crafted from Premium Imported Terry Fabric with contrast white curved side panels and woven Habbito badge.",
      description:
        "Our most-requested streetwear bottom. Cut in a wide relaxed baggy silhouette from breathable, lightweight imported French terry with contrast side piping, deep pockets, and adjustable drawstring waist.",
      priceUsd: 1150, // ৳1,150
      salePriceUsd: 950, // ৳950
      stock: 64,
      isFeatured: true,
      isTrending: true,
      isHot: true,
      badgeText: "Imported Terry",
      collectionTag: "Studio Rack",
      tagsCsv: "piphen,sweatpants,baggy,imported-terry,new-arrival",
      primaryImage: "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
      secondaryImage: "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
        "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Black / Cream Panel", hex: "#18181b" },
        { name: "Mocha Brown / Cream Panel", hex: "#5c4538" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "Premium Imported Terry Fabric" },
        { label: "Comfort", value: "Breathable, Soft & Daily-Wear Ready" },
        { label: "Fit", value: "Relaxed Wide-Leg Baggy Fit" },
        { label: "Sizes", value: "M, L, XL, XXL" },
      ]),
      categoryId: categoryMap["sweatpants-trousers"],
      brandId: brandMap["habbito-piphen"],
    },
    {
      name: "Signature Olive Cuban Camp-Collar Shirt",
      slug: "signature-olive-cuban-camp-collar-shirt",
      sku: "HBT-SH-009",
      shortDescription:
        "Tailored in Habbito's signature olive tone — breathable twill drape with open Cuban collar and matte buttons.",
      description:
        "Style, comfort, and elegance in one piece. Designed for smart-casual evenings, resort wear, or layered unlocked over a crisp white tee.",
      priceUsd: 1050, // ৳1,050
      salePriceUsd: 890, // ৳890
      stock: 42,
      isFeatured: true,
      isTrending: false,
      isHot: false,
      badgeText: "Olive Signature",
      collectionTag: "Studio Rack",
      tagsCsv: "cuban-shirt,olive,shirts,hanger-hero",
      primaryImage: "/images/habbito/products/hbt-cuban-olive.jpg",
      secondaryImage: "/images/habbito/editorial/look-2-cuban-olive.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/hbt-cuban-olive.jpg",
        "/images/habbito/editorial/look-2-cuban-olive.jpg",
        "/images/habbito/products/hbt-cuban-white.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Habbito Olive", hex: "#576335" },
        { name: "Ivory Bone", hex: "#eae5dc" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "Soft Breathable Cotton-Modal Twill" },
        { label: "Collar", value: "Relaxed Cuban Camp Collar" },
      ]),
      categoryId: categoryMap["shirts-polos"],
      brandId: brandMap["habbito-essentials"],
    },
    {
      name: "Washed Indigo Denim & Oxford Button-Up Shirt",
      slug: "washed-indigo-denim-oxford-shirt",
      sku: "HBT-SH-010",
      shortDescription:
        "Structured long-sleeve button-up inspired by Habbito's cover look — sharp silhouette for effortless layering.",
      description:
        "Versatile smart-streetwear shirt crafted from soft-washed breathable cotton weave with crisp collar stays and clean tonal stitching.",
      priceUsd: 1350, // ৳1,350
      salePriceUsd: 1150, // ৳1,150
      stock: 36,
      isFeatured: false,
      isTrending: true,
      isHot: false,
      badgeText: "Cover Look",
      collectionTag: "Smart Street",
      tagsCsv: "denim-shirt,oxford,shirts",
      primaryImage: "/images/habbito/products/hbt-oxford-blue.jpg",
      secondaryImage: "/images/habbito/editorial/cat-cuban-shirts.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/hbt-oxford-blue.jpg",
        "/images/habbito/editorial/cat-cuban-shirts.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Washed Indigo Blue", hex: "#3b5978" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "100% Washed Cotton Weave" },
        { label: "Fit", value: "Modern Tailored Fit" },
      ]),
      categoryId: categoryMap["shirts-polos"],
      brandId: brandMap["habbito-essentials"],
    },
    {
      name: "Luxury Pique Knit Smart Polo — Olive & Obsidian",
      slug: "luxury-pique-knit-smart-polo",
      sku: "HBT-PL-011",
      shortDescription:
        "Structured honeycomb pique cotton polo with anti-curl rib collar in Habbito's signature tones.",
      description:
        "Refined everyday elegance. Breathable pique knit keeps you cool in Bangladesh's humid weather while maintaining a sharp collar frame.",
      priceUsd: 890, // ৳890
      salePriceUsd: 750, // ৳750
      stock: 58,
      isFeatured: false,
      isTrending: true,
      isHot: false,
      badgeText: null,
      collectionTag: "Smart Casual",
      tagsCsv: "polo,pique,olive",
      primaryImage: "/images/habbito/products/hbt-polo-olive.jpg",
      secondaryImage: "/images/habbito/editorial/look-3-polo-olive.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/hbt-polo-olive.jpg",
        "/images/habbito/products/hbt-polo-black.jpg",
        "/images/habbito/products/hbt-polo-navy.jpg",
        "/images/habbito/products/hbt-polo-white.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Olive", hex: "#576335" },
        { name: "Jet Black", hex: "#141414" },
        { name: "Navy", hex: "#1e293b" },
        { name: "Crisp White", hex: "#f8fafc" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "220 GSM Honeycomb Cotton Pique" },
        { label: "Collar", value: "No-Curl Structured Ribbing" },
      ]),
      categoryId: categoryMap["shirts-polos"],
      brandId: brandMap["habbito-essentials"],
    },
    {
      name: "Urban Tactical Cargo Joggers — Olive & Black",
      slug: "urban-tactical-cargo-joggers",
      sku: "HBT-BT-012",
      shortDescription:
        "Six-pocket stretch cotton twill cargo joggers engineered for mobility and clean streetwear proportions.",
      description:
        "Built with gusseted utility flap pockets, tapered ankle cuffs, and comfort-stretch cotton twill that moves effortlessly all day.",
      priceUsd: 1180, // ৳1,180
      salePriceUsd: 980, // ৳980
      stock: 47,
      isFeatured: false,
      isTrending: true,
      isHot: false,
      badgeText: null,
      collectionTag: "Street Utility",
      tagsCsv: "cargo,joggers,bottoms",
      primaryImage: "/images/habbito/products/hbt-cargo-olive.jpg",
      secondaryImage: "/images/habbito/products/hbt-cargo-black.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/hbt-cargo-olive.jpg",
        "/images/habbito/products/hbt-cargo-black.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Military Olive", hex: "#4d5935" },
        { name: "Stealth Black", hex: "#18181b" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "Stretch Peached Cotton Twill" },
        { label: "Pockets", value: "6 Functional Utility Pockets" },
      ]),
      categoryId: categoryMap["sweatpants-trousers"],
      brandId: brandMap["habbito-piphen"],
    },
    {
      name: "Architectural Pleated Straight Chino Trousers",
      slug: "architectural-straight-chino-trousers",
      sku: "HBT-BT-013",
      shortDescription:
        "Warm sand-beige & navy straight-fit cotton chinos uniting tailored polish with relaxed comfort.",
      description:
        "Clean front drape, breathable stretch cotton satin, and timeless versatility from university or office to evening hangouts.",
      priceUsd: 1250, // ৳1,250
      salePriceUsd: 1050, // ৳1,050
      stock: 40,
      isFeatured: false,
      isTrending: false,
      isHot: false,
      badgeText: null,
      collectionTag: "Smart Elegance",
      tagsCsv: "chino,trousers,formal-casual",
      primaryImage: "/images/habbito/products/hbt-chino-beige.jpg",
      secondaryImage: "/images/habbito/editorial/prod-chino-beige-model.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/hbt-chino-beige.jpg",
        "/images/habbito/products/hbt-chino-navy.jpg",
        "/images/habbito/editorial/prod-chino-beige-model.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Warm Sand Beige", hex: "#d4c4a8" },
        { name: "Deep Navy", hex: "#1e293b" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "98% Combed Cotton, 2% Elastane" },
        { label: "Cut", value: "Relaxed Straight Leg" },
      ]),
      categoryId: categoryMap["sweatpants-trousers"],
      brandId: brandMap["habbito-essentials"],
    },
    {
      name: "Heavyweight Brushed Fleece Crewneck Sweatshirt",
      slug: "heavyweight-brushed-crewneck-sweatshirt",
      sku: "HBT-WN-014",
      shortDescription:
        "Minimalist winter crewneck sweatshirt in jet black & heather ash with V-notch rib collar.",
      description:
        "Clean monochrome winter layering piece with plush fleece backing and zero-pilling outer knit.",
      priceUsd: 1290, // ৳1,290
      salePriceUsd: 1090, // ৳1,090
      stock: 35,
      isFeatured: false,
      isTrending: false,
      isHot: false,
      badgeText: "Winter",
      collectionTag: "Winter Drop",
      tagsCsv: "winter,sweatshirt,crewneck",
      primaryImage: "/images/habbito/products/hbt-sweatshirt-black.jpg",
      secondaryImage: "/images/habbito/products/hbt-sweatshirt-ash.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/hbt-sweatshirt-black.jpg",
        "/images/habbito/products/hbt-sweatshirt-ash.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Obsidian Black", hex: "#18181b" },
        { name: "Heather Ash", hex: "#9ca3af" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Fabric", value: "320+ GSM Brushed Cotton Fleece" },
        { label: "Fit", value: "Relaxed Boxy Crewneck" },
      ]),
      categoryId: categoryMap["winter-hoodies"],
      brandId: brandMap["habbito-winter-studio"],
    },
    {
      name: "Habbito Full-Fit Combo 01 (Signature Oversize Tee + Piphen Sweatpants)",
      slug: "habbito-full-fit-combo-tee-and-piphen-sweatpants",
      sku: "HBT-CB-015",
      shortDescription:
        "100/100 customer-favorite combo: 1 Signature Habbito Oversize Tee + 1 Piphen Imported Terry Baggy Sweatpants.",
      description:
        "Save ৳260 instantly on our bestselling head-to-toe streetwear fit. Includes one Signature 'HABBITO' Oversize Tee (Black or Navy) paired with our Piphen Contrast-Panel Imported Terry Baggy Sweatpants.",
      priceUsd: 1650, // ৳1,650
      salePriceUsd: 1390, // ৳1,390
      stock: 50,
      isFeatured: true,
      isTrending: true,
      isHot: true,
      badgeText: "100/100 Combo",
      collectionTag: "Combo Pack",
      tagsCsv: "combo,bestseller,piphen,oversized",
      primaryImage: "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
      secondaryImage: "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
      galleryImages: JSON.stringify([
        "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
        "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
        "/images/habbito/products/habitto-streetwear-shoot-3.jpg",
      ]),
      colorsJson: JSON.stringify([
        { name: "Black Tee + Black Piphen", hex: "#141414" },
        { name: "Navy Tee + Black Piphen", hex: "#1e293b" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Bundle Includes", value: "1 Oversize Tee + 1 Piphen Baggy Sweatpants" },
        { label: "Bundle Savings", value: "Save ৳260 vs Single Purchase" },
        { label: "Sizes", value: "M, L, XL, XXL" },
      ]),
      addOnOptionsJson: JSON.stringify([
        { label: "Habbito Signature Gift Box", extraUsd: 100 },
        { label: "Custom Gift Note Card", extraUsd: 40 },
      ]),
      categoryId: categoryMap["exclusive-combos"],
      brandId: brandMap["habbito-originals"],
    },
    {
      name: "Habbito Twin Acid-Wash Combo (2 Stone Acid Wash Tees)",
      slug: "habbito-twin-acid-wash-combo-pack",
      sku: "HBT-CB-016",
      shortDescription:
        "Unisex / Couple value pack: Pick 2 Heavyweight Stone Acid Wash Tees (Orbit Black + Together In Peace).",
      description:
        "Fulfill your habits together. Includes two full-weight enzyme stone acid-wash oversized tees at an exclusive bundle offer price.",
      priceUsd: 1340, // ৳1,340
      salePriceUsd: 1120, // ৳1,120
      stock: 45,
      isFeatured: true,
      isTrending: true,
      isHot: false,
      badgeText: "Save ৳220",
      collectionTag: "Combo Pack",
      tagsCsv: "combo,couple,acid-wash,unisex",
      primaryImage: "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
      secondaryImage: "/images/habbito/products/habitto-acid-wash-1.png",
      galleryImages: JSON.stringify([
        "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
        "/images/habbito/products/habitto-acid-wash-1.png",
        "/images/habbito/products/habitto-acid-wash-3.png",
      ]),
      colorsJson: JSON.stringify([
        { name: "Charcoal + Vintage Black Pair", hex: "#232526" },
      ]),
      sizesJson: sizesMtoXXL,
      specsJson: JSON.stringify([
        { label: "Bundle Includes", value: "2 Stone Acid Wash Oversized Tees" },
        { label: "Fit", value: "Unisex Relaxed Fit (M–XXL)" },
      ]),
      categoryId: categoryMap["exclusive-combos"],
      brandId: brandMap["habbito-originals"],
    },
  ];

  const productMap: Record<string, string> = {};
  for (const prod of productDefs) {
    const saved = await prisma.product.create({ data: prod });
    productMap[prod.slug] = saved.id;
  }

  // Link Cross-Sales (Tee <-> Piphen Sweatpants <-> Hoodie)
  await prisma.product.update({
    where: { id: productMap["black-oversize-stone-acid-wash-tee-orbit"] },
    data: {
      crossSaleIds: JSON.stringify([
        productMap["habbito-piphen-contrast-baggy-sweatpants"],
        productMap["contrast-stone-acid-wash-hoodie-charcoal"],
      ]),
    },
  });
  await prisma.product.update({
    where: { id: productMap["habbito-piphen-contrast-baggy-sweatpants"] },
    data: {
      crossSaleIds: JSON.stringify([
        productMap["fulfill-your-habit-signature-oversize-tee"],
        productMap["habbito-full-fit-combo-tee-and-piphen-sweatpants"],
      ]),
    },
  });

  // 6. Authentic Customer Reviews
  await prisma.review.createMany({
    data: [
      {
        productId: productMap["habbito-full-fit-combo-tee-and-piphen-sweatpants"],
        userId: customer.id,
        authorName: "Sajidul Karim",
        rating: 5,
        comment:
          "Bro Combo ta joss 100/100! Product ta matro receive korlam—Piphen terry sweatpants ar tee er fitting ekdom premium.",
        ownerReply:
          "Thank you brother for supporting Habbito! Keep fulfilling your habits.",
        repliedAt: new Date(),
      },
      {
        productId: productMap["black-oversize-stone-acid-wash-tee-orbit"],
        authorName: "Rafiul Hasan",
        rating: 5,
        comment:
          "Visited the Bahaddarhat outlet at night and grabbed two acid wash tees. Fabric weight and wash texture easily beat brands charging double.",
      },
      {
        productId: productMap["contrast-stone-acid-wash-hoodie-charcoal"],
        authorName: "Nafisa & Arman",
        rating: 5,
        comment:
          "Heavy fleece quality is insane for winter. Contrast stitching looks super clean in person!",
      },
    ],
  });

  // 7. Hero Slides & Promo Banners (Fallback / Admin Slider Ready)
  await prisma.heroSlide.deleteMany();
  await prisma.heroSlide.createMany({
    data: [
      {
        subtitle: "STYLE • COMFORT • ELEGANCE",
        title: "New Season Studio Rack &",
        highlightWord: "Winter Drop.",
        ctaText: "Explore New Arrivals",
        ctaUrl: "/shop",
        imageUrl: "/images/habbito/products/habitto-acid-wash-1.png",
        sortOrder: 1,
        isActive: true,
      },
      {
        subtitle: "PREMIUM IMPORTED TERRY",
        title: "Piphen Contrast Baggy",
        highlightWord: "Sweatpants.",
        ctaText: "Shop Bottoms",
        ctaUrl: "/shop?category=sweatpants-trousers",
        imageUrl: "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
        sortOrder: 2,
        isActive: true,
      },
    ],
  });

  await prisma.promoBanner.deleteMany();
  await prisma.promoBanner.createMany({
    data: [
      {
        tag: "Winter Drop",
        title: "Contrast & Stone Acid Wash Hoodies",
        ctaUrl: "/shop?category=winter-hoodies",
        imageUrl: "/images/habbito/editorial/cat-hoodies.jpg",
        placement: "HERO_SIDE",
        sortOrder: 1,
        isActive: true,
      },
      {
        tag: "100/100 Rated",
        title: "Fulfill Your Habit Exclusive Combos",
        ctaUrl: "/shop?category=exclusive-combos",
        imageUrl: "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
        placement: "HERO_SIDE",
        sortOrder: 2,
        isActive: true,
      },
      {
        tag: "Imported Terry",
        title: "Piphen Relaxed Baggy Sweatpants",
        ctaUrl: "/shop?category=sweatpants-trousers",
        imageUrl: "/images/habbito/editorial/cat-trousers.jpg",
        placement: "MID_BANNER",
        sortOrder: 1,
        isActive: true,
      },
      {
        tag: "Outlet 01 · Chattogram",
        title: "Visit Bahaddarhat Flagship Till 11 PM",
        ctaUrl: "/store-locator",
        imageUrl: "/images/habbito/editorial/atelier-craft.jpg",
        placement: "MID_BANNER",
        sortOrder: 2,
        isActive: true,
      },
    ],
  });

  // 8. Flash Sale (Winter & Big Sale Drop)
  const twoWeeksLater = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  await prisma.flashSale.create({
    data: {
      title: "Habbito Winter & Combo Drop Offer",
      subtitle:
        "Limited batch Contrast Acid-Wash Hoodies & Full-Fit Combos — M, L, XL & XXL available",
      endsAt: twoWeeksLater,
      isActive: true,
      items: {
        create: [
          {
            productId: productMap["contrast-stone-acid-wash-hoodie-charcoal"],
            dealPriceUsd: 1290, // ৳1,290
            totalQuantity: 60,
            soldCount: 37,
          },
          {
            productId:
              productMap["habbito-full-fit-combo-tee-and-piphen-sweatpants"],
            dealPriceUsd: 1390, // ৳1,390
            totalQuantity: 50,
            soldCount: 32,
          },
        ],
      },
    },
  });

  // 9. Coupons (Native BDT ৳)
  await prisma.coupon.deleteMany();
  await prisma.coupon.createMany({
    data: [
      {
        code: "HABBITO10",
        type: "PERCENT",
        value: 10,
        minOrderUsd: 1000, // Min ৳1,000
        usageLimit: 500,
        isActive: true,
      },
      {
        code: "WELCOME10",
        type: "PERCENT",
        value: 10,
        minOrderUsd: 1000,
        usageLimit: 500,
        isActive: true,
      },
      {
        code: "COMBO100",
        type: "FIXED_USD",
        value: 100, // Save ৳100
        minOrderUsd: 1300, // Min ৳1,300
        usageLimit: 300,
        isActive: true,
      },
      {
        code: "AUTO200",
        type: "FIXED_USD",
        value: 200, // Automatic ৳200 off orders >= ৳2,500
        minOrderUsd: 2500,
        usageLimit: 500,
        autoApply: true,
        isActive: true,
      },
    ],
  });

  // 10. Editorial & Craftsmanship Blog Posts
  await prisma.blogPost.deleteMany();
  await prisma.blogPost.createMany({
    data: [
      {
        title: "Inside Our Upcoming Contrast & Stone Acid Wash Winter Hoodies",
        slug: "inside-contrast-and-stone-acid-wash-winter-hoodies",
        category: "Winter Drop",
        excerpt:
          "A closer look at the heavy brushed fleece knit, industrial JACK overlock contrast seams, and enzyme stone-wash process.",
        content:
          "Great streetwear starts at the yarn level. For our Winter Drop hoodies, we selected high-density brushed fleece in slate charcoal, cream, and deep maroon that traps warmth without feeling stiff.\n\nEach piece undergoes precision industrial contrast stitching and an enzyme wash bath so the drape feels broken-in from day one.",
        coverImage: "/images/habbito/editorial/atelier-craft.jpg",
        authorName: "Habbito Studio",
      },
      {
        title: "Why Imported French Terry Makes Piphen Baggy Sweatpants Hit Different",
        slug: "why-imported-terry-makes-piphen-sweatpants-better",
        category: "Fabric Guide",
        excerpt:
          "Breathable for Bangladesh's climate yet structured enough to hold a clean wide-leg streetwear stack over sneakers.",
        content:
          "Heavy winter fleece can feel too warm for daily year-round wear in Dhaka and Chattogram. That is why our Piphen Baggy Sweatpants use premium imported terry fabric—looped softness inside, smooth matte drape outside, accented by crisp curved contrast side panels.",
        coverImage: "/images/habbito/products/habitto-streetwear-shoot-2.jpg",
        authorName: "Habbito Studio",
      },
      {
        title: "Styling Oversized Acid Wash Tees: Men & Unisex Streetwear Guide",
        slug: "styling-oversized-acid-wash-tees-unisex-guide",
        category: "Style • Comfort • Elegance",
        excerpt:
          "How to balance boxy drop-shoulder proportions with baggy sweatpants, cargo joggers, or tailored chinos.",
        content:
          "Sometimes satisfaction requires fulfilling your habits. Whether you are visiting our Bahaddarhat flagship or styling a combo look for campus, pairing a washed charcoal tee with wide-leg bottoms creates instant visual balance.",
        coverImage: "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
        authorName: "Habbito Editorial",
      },
    ],
  });

  // 11. Lookbook & Campaign Gallery
  await prisma.galleryPost.deleteMany();
  await prisma.galleryPost.createMany({
    data: [
      {
        imageUrl: "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
        caption: "New Season Duo — Signature Oversize Tee & Piphen Sweatpants",
        linkUrl: "/product/habbito-full-fit-combo-tee-and-piphen-sweatpants",
        sortOrder: 1,
      },
      {
        imageUrl: "/images/habbito/products/habitto-streetwear-shoot-1.jpg",
        caption: "Together In Peace — Unisex Acid Wash Campaign",
        linkUrl: "/product/together-in-peace-acid-wash-oversize-tee",
        sortOrder: 2,
      },
      {
        imageUrl: "/images/habbito/products/habitto-streetwear-shoot-3.jpg",
        caption: "Fulfill Your Habit — Studio Portrait",
        linkUrl: "/product/fulfill-your-habit-signature-oversize-tee",
        sortOrder: 3,
      },
      {
        imageUrl: "/images/habbito/editorial/look-2-cuban-olive.jpg",
        caption: "Signature Olive Cuban Camp-Collar Look",
        linkUrl: "/product/signature-olive-cuban-camp-collar-shirt",
        sortOrder: 4,
      },
      {
        imageUrl: "/images/habbito/editorial/look-4-hoodie-charcoal.jpg",
        caption: "Winter Drop — Heavyweight Charcoal Fleece",
        linkUrl: "/product/contrast-stone-acid-wash-hoodie-charcoal",
        sortOrder: 5,
      },
      {
        imageUrl: "/images/habbito/editorial/atelier-craft.jpg",
        caption: "Fabric Inspection & Stitching Craftsmanship",
        linkUrl: "/about",
        sortOrder: 6,
      },
    ],
  });

  // 12. Habbito FAQs
  await prisma.faqItem.deleteMany();
  await prisma.faqItem.createMany({
    data: [
      {
        category: "Outlet & Pickup",
        question: "Where is Habbito's physical showroom located?",
        answer:
          "Visit Outlet 01 at Khaja Road, Khorompara Mor, Bahaddarhat (Notun Chandgaon 4212), Chattogram. We are open daily till 10:00–11:00 PM, and you can also select Free In-Store Pickup at checkout!",
        sortOrder: 1,
      },
      {
        category: "Shipping & COD",
        question: "Do you offer Cash on Delivery (COD) all over Bangladesh?",
        answer:
          "Yes! We deliver across all 64 districts of Bangladesh with Cash on Delivery (পণ্য হাতে পেয়ে চেক করে মূল্য পরিশোধ). Inside Chattogram takes ~24h (৳60), Dhaka takes 24–48h (৳100), and nationwide takes 2–4 days (৳120). Orders over ৳2,000 get FREE shipping!",
        sortOrder: 2,
      },
      {
        category: "Sizes & Fit",
        question: "What sizes are available in Habbito tees, hoodies, and sweatpants?",
        answer:
          "Our New Season tees, Contrast/Acid Wash hoodies, and Piphen baggy sweatpants come in M, L, XL, and XXL relaxed streetwear sizing. If a size doesn't fit, we offer easy 7-day size exchange.",
        sortOrder: 3,
      },
      {
        category: "Payments",
        question: "How do I pay via bKash or Nagad?",
        answer:
          "Select bKash or Nagad at checkout, send payment to our official number 01716-863259, and enter your Transaction ID (TxID) or upload a screenshot.",
        sortOrder: 4,
      },
    ],
  });

  // 13. Verified Customer Testimonials (Messenger & Outlet Feedback)
  await prisma.testimonial.deleteMany();
  await prisma.testimonial.createMany({
    data: [
      {
        name: "Sajidul Karim",
        role: "Combo Buyer · Messenger Review",
        city: "Dhaka",
        quote:
          "Bro Combo ta joss 100/100! Product ta matro receive korlam. Piphen baggy sweatpants ar black tee eksathe porle পুরাই প্রিমিয়াম লুক দেয়।",
        rating: 5,
        sortOrder: 1,
      },
      {
        name: "Minhaz Uddin",
        role: "Outlet 01 Shopper",
        city: "Bahaddarhat, Chattogram",
        quote:
          "বহদ্দারহাট শোরুম থেকে স্টোন অ্যাসিড ওয়াশ টি-শার্ট আর কিউবান শার্ট নিয়েছি। ফ্যাব্রিক ও সেলাইয়ের ফিনিশিং এক কথায় অসাধারণ!",
        rating: 5,
        sortOrder: 2,
      },
      {
        name: "Farhan & Tasnia",
        role: "Verified Couple Combo",
        city: "Sylhet",
        quote:
          "Ordered the Twin Acid-Wash Combo via COD. Arrived in 2 days in Habbito's signature bag—unisex oversized fit is spot on.",
        rating: 5,
        sortOrder: 3,
      },
      {
        name: "Tawsif Rahman",
        role: "Repeat Customer",
        city: "Chattogram",
        quote:
          "Style, comfort, and elegance—true to their motto. Already waiting for all colorways of the Winter Contrast Hoodies!",
        rating: 5,
        sortOrder: 4,
      },
    ],
  });

  // 14. Team Members
  await prisma.teamMember.deleteMany();
  await prisma.teamMember.createMany({
    data: [
      {
        name: "Habbito Creative Studio",
        role: "Design & Silhouette Direction",
        bio: "Develops relaxed oversized blocks, acid-wash enzyme formulas, and contrast-piped streetwear silhouettes.",
        avatarUrl: "/images/habbito/brand/habbito-logo.jpg",
        sortOrder: 1,
      },
      {
        name: "Textile & Production Unit",
        role: "Fabric Sourcing & Industrial Stitching",
        bio: "Oversees heavy fleece knits, imported French terry sourcing, and precision JACK machine construction.",
        avatarUrl: "/images/habbito/editorial/atelier-craft.jpg",
        sortOrder: 2,
      },
      {
        name: "Bahaddarhat Flagship Team",
        role: "Outlet 01 Experience & Pickup",
        bio: "Welcomes walk-in shoppers daily till 11 PM at Khaja Road, Khorompara Mor, Bahaddarhat, Chattogram.",
        avatarUrl: "/images/habbito/products/habitto-streetwear-shoot-3.jpg",
        sortOrder: 3,
      },
    ],
  });

  // 15. Official Habbito Store Location (Bahaddarhat Flagship Outlet 01)
  await prisma.storeLocation.deleteMany();
  await prisma.storeLocation.createMany({
    data: [
      {
        name: "Habbito — Outlet 01 (Bahaddarhat Flagship)",
        address: "Khaja Road, Khorompara Mor, Bahaddarhat (Notun Chandgaon 4212)",
        city: "Chattogram 4212",
        phone: "01716-863259",
        hours: "10:30 AM – 11:00 PM (Open Daily)",
        imageUrl: "/images/habbito/editorial/hero-modern-minimalist.jpg",
        mapQuery: "Khaja Road, Bahaddarhat, Chattogram, Bangladesh",
        sortOrder: 1,
      },
    ],
  });

  // 16. Shipping Zones (Chattogram Outlet Pickup Free + Chattogram + Dhaka + 64 Districts)
  await prisma.shippingZone.deleteMany();
  await prisma.shippingZone.createMany({
    data: [
      {
        name: "Outlet 01 In-Store Pickup (Bahaddarhat, Chattogram)",
        districtsCsv: "Chattogram,Chittagong",
        feeUsd: 0,
        freeAboveUsd: 0,
        estimatedDays: "Same-Day Store Collection (Open till 11 PM)",
        sortOrder: 1,
      },
      {
        name: "Inside Chattogram City Express",
        districtsCsv: "Chattogram,Chittagong",
        feeUsd: 60, // ৳60
        freeAboveUsd: 2000, // Free above ৳2,000
        estimatedDays: "24 hours",
        sortOrder: 2,
      },
      {
        name: "Inside Dhaka Metro Delivery",
        districtsCsv: "Dhaka",
        feeUsd: 100, // ৳100
        freeAboveUsd: 2000, // Free above ৳2,000
        estimatedDays: "24–48 hours",
        sortOrder: 3,
      },
      {
        name: "Nationwide Bangladesh COD (All 64 Districts)",
        districtsCsv: "*",
        feeUsd: 120, // ৳120
        freeAboveUsd: 2000, // Free above ৳2,000
        estimatedDays: "2–4 business days",
        sortOrder: 4,
      },
    ],
  });

  // 17. Customer Saved Addresses
  await prisma.address.deleteMany({ where: { userId: customer.id } });
  await prisma.address.createMany({
    data: [
      {
        userId: customer.id,
        label: "Chattogram Home",
        fullName: "Tanvir Ahmed",
        phone: "01812-554433",
        street: "House 14, Khaja Road, Bahaddarhat",
        city: "Chattogram",
        district: "Chattogram",
        postalCode: "4212",
        isDefault: true,
      },
      {
        userId: customer.id,
        label: "Dhaka Residence",
        fullName: "Tanvir Ahmed",
        phone: "01812-554433",
        street: "Road 7, Dhanmondi",
        city: "Dhaka",
        district: "Dhaka",
        postalCode: "1209",
        isDefault: false,
      },
    ],
  });

  // 18. Sample Habbito Order
  await prisma.order.create({
    data: {
      orderNumber: "HBT-2026-1001",
      userId: customer.id,
      customerName: "Tanvir Ahmed",
      customerEmail: "customer@habbitobd.com",
      customerPhone: "01812-554433",
      shippingAddress: "House 14, Khaja Road, Bahaddarhat",
      shippingCity: "Chattogram",
      shippingDistrict: "Chattogram",
      shippingPostal: "4212",
      currency: "BDT",
      exchangeRate: 1,
      subtotalUsd: 1390,
      discountUsd: 0,
      shippingUsd: 60,
      totalUsd: 1450, // ৳1,450
      shippingMethod: "Inside Chattogram City Express",
      paymentMethod: "COD",
      paymentStatus: "PAID",
      orderStatus: "DELIVERED",
      trackingNote: "Delivered from Habbito Bahaddarhat Hub",
      items: {
        create: [
          {
            productId:
              productMap["habbito-full-fit-combo-tee-and-piphen-sweatpants"],
            productName:
              "Habbito Full-Fit Combo 01 (Signature Oversize Tee + Piphen Sweatpants)",
            productImage:
              "/images/habbito/products/habitto-streetwear-shoot-4.jpg",
            selectedColor: "Black Tee + Black Piphen",
            selectedSize: "L",
            quantity: 1,
            unitPriceUsd: 1390,
            totalPriceUsd: 1390,
          },
        ],
      },
      history: {
        create: [
          {
            action: "ORDER_PLACED",
            description: "Order placed via Cash on Delivery",
            createdBy: "Tanvir Ahmed",
          },
          {
            action: "ORDER_DELIVERED",
            description: "Delivered in Chattogram and verified by customer",
            createdBy: "habbitoclothing@gmail.com",
          },
        ],
      },
    },
  });

  await prisma.auditLog.deleteMany();
  await prisma.auditLog.create({
    data: {
      actorEmail: "habbitoclothing@gmail.com",
      action: "HABBITO_PHASE1_SEEDED",
      entity: "System",
      details:
        "Habbito official branding, 16 streetwear products & combos, Bahaddarhat Outlet 01, and BDT pricing seeded.",
    },
  });

  console.log("Habbito BD Phase 1 seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
