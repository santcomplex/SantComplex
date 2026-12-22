# Sant Complex

**A premier commercial hub on Goraya Road, Jandiala Manjki.**

Sant Complex is home to a vibrant mix of established businesses and quality commercial spaces available for rent. Whether you're looking for a place to shop, a space to grow your business, or simply want to learn more about us — you're in the right place.

🌐 **Website:** [santcomplex.com](https://santcomplex.com)

---

## What We Offer

- **Established Businesses** — A curated directory of the shops and services operating within the complex.
- **Available Spaces for Rent** — Commercial units of varying sizes, ideal for retail, offices, and services.
- **Easy Contact** — Reach us by phone, WhatsApp, or email.

---

## Location

**Goraya Road, Jandiala Manjki, Punjab, India**

📞 [+91 98140-64001](tel:+919814064001)
💬 [WhatsApp](https://wa.me/919814064001)
📧 [support@santcomplex.com](mailto:support@santcomplex.com)

**Complex hours:** Monday-Saturday, 9:00 am-7:00 pm. Individual businesses and facilities may keep different hours.

---

## Visit Us

Explore everything Sant Complex has to offer at **[santcomplex.com](https://santcomplex.com)**:

| Page | Description |
|---|---|
| [/businesses](https://santcomplex.com/businesses) | Browse businesses in the complex |
| [/spaces](https://santcomplex.com/spaces) | View available spaces for rent |
| [/about](https://santcomplex.com/about) | Learn about Sant Complex |
| [/location](https://santcomplex.com/location) | Get directions |
| [/contact](https://santcomplex.com/contact) | Get in touch |

---

## App Architecture

The website is a React single-page application built with Vite. Client-side routes use React Router, and the API is served by a Vercel Function at `api/index.ts`. The Vercel rewrites send API requests to that function and serve the app shell for direct visits to client routes.

The frontend follows a standard React source layout: `src/App.tsx` and `src/AppRoutes.tsx` compose the app and routes, `src/pages/` contains screen components, `src/components/` contains reusable UI, and `src/lib/` contains client utilities. Vercel API functions live in the root `api/` directory, outside the browser app.

### Local development

```sh
npm install
npm run dev
```

The Vite development server proxies API requests through the same function handler. Copy `.env.example` to `.env` and configure MongoDB and the admin credentials before using data-management features.

### Deploying to Vercel

Import this repository into Vercel, use Node.js 22 or newer, and use the default Vite build settings (`npm run build`, output directory `dist`). Set `MONGODB_URI`, `MONGODB_DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `FORMSPREE_ENDPOINT` in the Vercel project environment.

Admin image uploads use Vercel Blob so uploads persist beyond a function invocation. Create and connect a **public** Blob store to the Vercel project, then configure its `BLOB_READ_WRITE_TOKEN` environment variable in Production and Preview (and Development if desired). Existing images in `public/uploads` remain served as static assets.

The six public pages are prerendered to HTML at build time and hydrated in the browser, so crawlers receive page content and metadata without waiting for client-side rendering.

### Search engine indexing and Google Search Console

The production build prerenders the six public pages into route-specific HTML, including unique titles, descriptions, canonical URLs, social-sharing metadata, and the shopping-center structured data. It also generates `/sitemap.xml`; `/robots.txt` points crawlers to the sitemap. Admin, login, and API responses are marked `noindex`.

After deploying to `https://santcomplex.com`:

1. Add a **Domain** property in Google Search Console and verify it by adding Google's DNS TXT record at your domain provider. This covers both HTTP/HTTPS and www/non-www variants.
2. In Search Console, open **Sitemaps** and submit `https://santcomplex.com/sitemap.xml`.
3. Use **URL Inspection** on the canonical public URLs and request indexing after checking the live page. Sitemap submission and indexing requests do not guarantee indexing or rankings.

If you choose URL-prefix verification with Google's HTML tag instead, set the tag's verification token as the Vercel build environment variable `VITE_GOOGLE_SITE_VERIFICATION`, redeploy, then complete verification in Search Console. This value is public by design; do not put secrets in `VITE_` variables.

---

*© Sant Complex, Jandiala Manjki. Built for the community.*
