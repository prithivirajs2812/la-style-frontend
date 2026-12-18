# LA Style: a full-stack fashion storefront

A multi-role ecommerce app (customer, seller, admin) with a React front end and a Spring Boot + MySQL back end.
This repo is the front end. The design goal was a calm "refined luxury" look (deep plum and gold) that is also
accessible, fast and fully usable on a phone.

<!-- Add 3 or 4 screenshots here: home, product page, shop with filters, mobile. -->

## Highlights

**Shopping**
- Home page with a scroll-reactive hero, deals, trending products, an editorial band and a category marquee
- Shop with live filters (category, price, rating, stock, on sale), sorting and a mobile filter sheet
- Product page with swipeable gallery and lightbox, size and colour variants, delivery check and a sticky buy bar
- Search with suggestions, keyboard navigation and recent searches, plus a **Ctrl/Cmd+K command palette**
- Cart (save for later), multi-step checkout, coupons, order tracking with a status timeline

**Roles**
- Seller area: dashboard, product management (variants, gallery images), orders
- Admin area: users, seller approval, categories, coupons, home-page banners, contact messages

**Details**
- Product photo flies from the card into the product page; add-to-cart flies to the bag
- Magnetic buttons and a cursor spotlight on the hero (mouse only)
- Designed empty, 404 and crash screens; an error boundary so a bug never shows a blank page
- Light and dark theme

## Tech

React 19, Vite, Tailwind CSS 4, Framer Motion, Swiper, React Router 7, Zustand, Axios.

Routes are code-split with `React.lazy`. The production build's main script is about 100 kB gzipped.

## Quality

- **Accessibility:** audited with axe-core (WCAG 2.1 AA and best-practice rules) on the storefront, the
  command palette, the empty/error screens and the admin and seller screens: 0 violations at the time of the last
  check. Skip link, landmarks, labelled form fields, combobox pattern on search, visible focus, reduced-motion
  support throughout.
- **Resilience:** the product page was stress-tested with worst-case data (very long names, missing fields, huge
  prices), and the home, shop and product pages were checked at phone width.
- **SEO basics:** per-page titles and descriptions, Open Graph tags, Product structured data.
- **Code health:** ESLint clean; large pages split into hooks and components (for example product reviews).

See `UI-UPGRADE-NOTES.md` for the round-by-round change log and the list of things not done yet.

## Run it

You need Node 20.19+ (or 22.12+) and the back end running (default `http://localhost:8080/api`).

```bash
npm install
npm run dev
```

The API address comes from `.env`:

```
VITE_API_BASE_URL=http://localhost:8080/api
```

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

Put your own `public/intro.mp4` (optional intro film) and the images in `src/assets` in place first. Add `?intro`
to any URL to replay the intro.

## Back end (separate project)

Spring Boot with MySQL and JWT login. Swagger docs are at `/swagger-ui.html` once it is running. A fresh database
has no products, so add categories and products from the admin and seller screens before a demo.

## Demo walkthrough (about 3 minutes)

1. **Home.** Scroll slowly: the hero drifts, the headline fades, the editorial sentence lights up word by word.
2. **Command palette.** Press Ctrl+K, type a product name, press Enter.
3. **Shop.** Open the filters, change the price range and sort. On a phone, open the filter sheet.
4. **Product page.** Click a card and watch the photo travel into the gallery. Pick a size and colour, add to cart.
5. **Cart and checkout.** Apply a coupon, place an order and watch the confirmation.
6. **Orders.** Open the order and show the status timeline.
7. **Dark mode and mobile.** Toggle the theme, then shrink the window to phone width.
8. **Seller or admin** (if time allows): add a product with variants, or create a home-page banner.
9. **Edge cases.** Visit a bad URL to show the 404, and an empty wishlist to show the empty state.

## Decisions worth mentioning

- **Calm over flashy.** One accent colour (gold) on a plum base; motion is used for orientation (where did that
  photo go?), not decoration, and every effect turns off for reduced-motion visitors.
- **Accessibility as a feature.** Contrast was fixed in the design tokens rather than patched per page, so new
  pages inherit it.
- **Honest limits.** Guest checkout and responsive image sizes need back-end support and are not built yet.
