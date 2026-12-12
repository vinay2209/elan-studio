# ÉLAN STUDIO — Premium Womenswear E‑Commerce

A complete, production‑architecture storefront **and** admin dashboard for a contemporary Indian womenswear label. Built as a client demo: every feature is wired end‑to‑end, nothing is a dead button.

**Live store:** https://elan-studio-india.netlify.app
**Admin dashboard:** https://elan-studio-india.netlify.app/admin

---

## 1. Demo logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@elanstudio.in` | `Admin@2026` |
| Customer | `priya@example.com` | `Elan@2026` |

Registration also works — new accounts are created in the browser's local store.
**Account → Settings → Reset demo data** restores the original catalogue, orders and coupons.

---

## 2. Tech stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8 + Rolldown |
| UI | React 19, TypeScript 7 (strict) |
| Routing | react-router-dom 7, lazy-loaded route chunks |
| Styling | Tailwind CSS 3.4, custom ivory/sand/blush/charcoal palette |
| Type | Cormorant Garamond (display) + Inter (body) |
| Icons | lucide-react |
| Charts | Recharts 3 |
| State | A single typed React context, persisted to `localStorage` |
| Imagery | Unsplash CDN, every photo ID HTTP-verified before use |
| Hosting | Netlify (SPA redirect via `public/_redirects`) |
| Production DB/auth (ready, not connected) | Supabase — schema in `supabase/schema.sql` |

### Demo mode
No Supabase credentials were supplied, so the app runs in a clearly-labelled **demo mode**: the catalogue, users, orders, coupons and reviews live in `localStorage` under the `elan:` prefix. Everything behaves exactly as it would against a real backend — stock decrements on checkout, coupon usage counts rise, admin edits appear instantly on the storefront — but the data is per-browser. Add Supabase keys and the same screens read and write a real database.

---

## 3. Database architecture

`supabase/schema.sql` is the production schema, ready to paste into the Supabase SQL editor.

**Tables:** `profiles`, `categories`, `products`, `inventory`, `addresses`, `coupons`, `orders`, `order_items`, `order_timeline`, `reviews`, `wishlist`, `newsletter_subscribers`, `contact_messages`
**Enums:** `user_role`, `order_status`, `return_status`, `coupon_type`, `payment_method`

Security:
- **RLS on every table.** Catalogue is world-readable when active; writes are admin-only.
- Orders, addresses, wishlist and reviews are readable only by their owner or an admin.
- `public.is_admin()` is a `SECURITY DEFINER` function — the role lives in the database, never in the client. A customer cannot promote themselves: the profile update policy excludes the `role` column.
- `place_order()` is a `SECURITY DEFINER` plpgsql function that **recomputes price, stock and coupon validity server-side** under `for update` row locks, so a tampered client payload cannot change what is charged.
- Storage bucket `product-images`: public read, admin write.

---

## 4. Feature checklist

### Storefront
- [x] Announcement marquee, sticky nav that shrinks on scroll, hover mega-menu, mobile drawer
- [x] Editorial hero, New Arrivals and Best Sellers rails, category mosaic, seasonal banner, trending, testimonials, Instagram gallery, newsletter, premium footer
- [x] Shop: category / price band / price slider / size / colour / in-stock / on-sale filters, 5 sort orders, active-filter chips, load-more with progress
- [x] Product page: gallery + thumbnails, hover zoom, colour & size pickers, size guide, live stock state, quantity capped to stock, Add to Bag, Buy Now, wishlist, fabric/care/shipping accordion, review list with rating distribution, related products, recently viewed
- [x] Cart: persists across refreshes, quantity and size edits, stock validation, coupon field with suggestions, free-shipping progress, GST shown inclusive
- [x] Wishlist with move-to-bag
- [x] Auth: register, login, logout, forgot password, reset with token, profile, change password
- [x] Checkout: 5 steps (information → address → shipping → payment → review), guest and signed-in, saved-address picker, Indian phone/PIN/state validation, 3 shipping methods, coupon discounts
- [x] Orders: history, detail, status timeline, tracking AWB, request cancellation, request return
- [x] Global search (⌘K overlay + results page), recently viewed, recommendations, newsletter, contact form, WhatsApp button, FAQ, About, Contact, 4 policy pages, cookie consent, custom 404
- [x] SEO per route, Open Graph, JSON-LD `ClothingStore`, generated `sitemap.xml` (54 URLs), `robots.txt`
- [x] Toasts, loading skeletons, empty states, error boundary

### Admin
- [x] Role-guarded shell — non-admins get a "Restricted area" screen, not the dashboard
- [x] Dashboard: revenue, orders, customers, AOV with period deltas; 30-day revenue area chart; orders-by-status donut; revenue-by-category bars; best sellers; recent orders; low-stock alerts
- [x] Products: list, search, category filter, full create/edit form (images from a curated library, colours, per-size stock, pricing, featured/new/best flags, live/hidden), delete with confirm
- [x] Inventory: per-size steppers, low-stock and out-of-stock filters, stock-on-hand value
- [x] Orders: list, detail, status dropdown, return/refund dropdown, cancellation handling, customer and delivery panels
- [x] Customers: table with order counts and lifetime spend, slide-over profile with order history
- [x] Coupons: create/edit, percent or fixed, max discount, minimum spend, usage limit with usage bars, expiry, active/inactive
- [x] Analytics: 7/30/90-day toggle, dual-axis revenue + orders, category bars, status pie, top products, top customers

---

## 5. Payments — deliberately not simulated

The payment step is a **clearly labelled demo mode**. It collects no card, UPI or bank details at any point, no gateway is called, and no money moves. Orders are recorded exactly as they would be in production and are marked **"Demo Paid"** on the confirmation page, in the account area and in the admin dashboard.

To go live, add `VITE_RAZORPAY_KEY_ID` and create the order server-side (Supabase Edge Function) so the secret key never reaches the browser.

---

## 6. Features that need third-party credentials

| Feature | What is needed | Status |
| --- | --- | --- |
| Real accounts, database, product image upload | Supabase project URL + anon key; run `supabase/schema.sql` | Schema written, not connected |
| Real payments | Razorpay key ID (client) + key secret (server only) | Demo mode |
| Transactional email (order confirmation, password reset) | Resend / SendGrid / Supabase Auth email | Simulated |
| SMS / WhatsApp order updates | Gupshup / Twilio / WhatsApp Business API | Button links to wa.me |
| Live courier tracking | Shiprocket / Delhivery API | AWB is generated for the demo |

Copy `.env.example` to `.env` to fill these in. **Never put a Supabase service-role key or a Razorpay key secret in a `VITE_` variable — anything prefixed `VITE_` is shipped to the browser.**

---

## 7. Deployment

Deployed to Netlify under the account already signed in on this machine.

- Production: https://elan-studio-india.netlify.app
- Netlify project: `elan-studio-india`
- `public/_redirects` holds `/* /index.html 200` so deep links work on a SPA.

### Netlify "Powered by Netlify" badge
Netlify injects a badge into the served HTML for projects on the free tier. It is
not part of this codebase. It is switched off per project with the
`built_with_badge_enabled` setting (Project configuration → General in the Netlify
UI), which is already off for `elan-studio-india`. If the project is ever recreated,
turn it off again:

```
netlify api updateSite --data '{"site_id":"<site-id>","body":{"built_with_badge_enabled":false}}'
```

### Continuous deployment
The Netlify project is connected to this GitHub repository. Every push to `main`
triggers a build (`npm run build`) and publishes `dist/`. Build settings live in
`netlify.toml`, so they travel with the repo.

Manual deploy, if ever needed:

```
npm run build
netlify deploy --prod --dir=dist --site elan-studio-india
```

`npm run build` regenerates `sitemap.xml` first. Cloudflare Pages or Vercel would work equally well but both need an interactive browser login that was not available.

---

## 8. Rebranding for a client

| What | Where |
| --- | --- |
| Name, wordmark | `src/components/layout/Header.tsx`, `Footer.tsx`, `index.html` `<title>` |
| Colour palette | `tailwind.config.js` → `theme.extend.colors` (`ivory`, `sand`, `blush`, `charcoal`, `olive`) |
| Fonts | `tailwind.config.js` → `fontFamily`, and the Google Fonts link in `index.html` |
| Catalogue | `src/data/catalog.ts` — products, categories, colour swatches, coupons, reviews, testimonials |
| Photography | `src/data/images.ts` — swap Unsplash IDs for the client's own CDN URLs |
| Policies, FAQ, About | `src/data/content.ts` |
| Contact details, WhatsApp number, studio address | `src/pages/Content.tsx`, `src/components/layout/Overlays.tsx`, `.env` |
| Pricing rules (free-shipping threshold, GST, shipping tiers) | `src/lib/pricing.ts` |
| SEO defaults, Open Graph, JSON-LD | `index.html`, `src/hooks/useSeo.ts` |

---

## 9. Running locally

```
npm install
npm run dev
```

`npm run build` → production bundle · `npm run lint` → oxlint · `npm run sitemap` → regenerate `sitemap.xml`
