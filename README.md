# VELORA — Self-Owned Minimal eCommerce Platform

A 100% custom, independently owned Next.js + Prisma/SQLite e-commerce storefront and Owner Admin Panel inspired by minimal lifestyle retail architecture—with zero third-party CMS licensing or platform lock-in.

## Key Features

- **Ninico-Inspired Minimal Storefront**:
  - Top announcement bar with live **BDT (`৳`) / USD (`$`)** currency switcher
  - Live AJAX product search dropdown + docked/collapsible Category navigation tree
  - Hero carousel + stacked promo banners
  - Circular Top Categories strip with live item counts
  - Popular Products showcase (`All`, `Featured`, `On sale`, `Trending` tabs) with secondary hover image swap, floating action bar (Compare / Quick View / Wishlist), and hover `Add To Cart`
  - **Deal of the Week** flash sale banner with live ticking countdown & sold progress bar
  - **Shop Catalog (`/shop`)**: Category, Brand, Collection, Price Range filters, Sorting, Grid/List view toggle, and Pagination
  - **Product Details (`/product/[slug]`)**: Multi-image gallery, color/size swatches, specifications, live customer reviews
  - **Cart Drawer, Cart Page (`/cart`), Checkout (`/checkout`)**: Coupon validation (`WELCOME10`, `VELORA20`, `SAVE15`), COD / bKash / Nagad / Card options, real DB transactions & stock updates
  - **Order Tracking (`/track-order`)**: Live shipment progress tracker (`VLR-2026-1001`)
  - **Blog, About, FAQs, Contact, Wishlist, Compare, Customer Account**
- **Owner Control Center (`/admin`)**:
  - Revenue & order KPI dashboard
  - Full Product CRUD + local image upload (`/uploads/...`)
  - Categories, Coupons, Flash Deal timer & Order fulfillment management
  - Brand Identity & Store Settings (Brand Name, Accent Color, Currency Rate, Hotline, Address, Copyright)

## Quick Start

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Visit `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for the Owner Control Center.
