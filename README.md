# 京蝋燭なかむら · Kyo-rousoku Nakamura — demo site

A demo website for 京蝋燭なかむら (有限会社中村ローソク, Nakamura Rousoku Co., Ltd.), a handmade Japanese candle (和蝋燭) workshop in Fushimi, Kyoto. It belongs to the same family as the **kobo v2** map demo: same stack, same design system (Karla, monochrome ink on white, warm stone surfaces, uppercase tracked labels, thin rules, 4px corners) and the same building blocks (language switch, mock sign-in, localStorage store, "AI · Demo" pattern, password gate, asset optimizer).

**This is a demo.** There is no database and no external API call. Anything "live" or "AI" is faked with local data, localStorage and seeded pseudo-random numbers, and every AI element is labelled **AI · Demo**.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. Needs Node 18+ (built and tested with Node 26).

## Demo accounts

Sign-in is a mock (no passwords, no real providers), same as kobo v2: one cookie per role (`nakamura_customer_session`, `nakamura_artisan_session`), so one browser can be a customer and the artisan at the same time.

| Role | How | Shown as |
| --- | --- | --- |
| Customer | Header → **Sign in → Customer**, then any button (Google / Apple) or any email | Claire Martin · claire@example.com (or the email you typed) |
| Artisan | Header → **Sign in → Artisan**, then any button (LINE / Google) or any email | 工房スタッフ（デモ） · studio@example.jp |

Tip: open the customer site and `/artisan` in two tabs. The store syncs across tabs, so a design sent by the customer appears in the artisan's Orders straight away, and replies flow back.

## Password protection (for deployment)

Carried over from kobo v2 (`src/proxy.ts`, `src/app/access/route.ts`, `src/lib/access.ts`): every request, including pages, photos and JS bundles, needs the password first. A correct password sets an HttpOnly cookie for 14 days. "This is a test website." is the last line of every page and of the password page.

| Variable | |
| --- | --- |
| `SITE_PASSWORD` | The password you share with your audience. |
| `SITE_ACCESS_SECRET` | Any long random string. Changing it (or the password) signs everyone out. |

If `SITE_PASSWORD` is missing, a deployed site refuses all requests (503) rather than going public. In `npm run dev` the site is open when it's unset; add it to `.env.local` to try the gate (see `.env.example`).

## Structure

| Area | Routes | Language |
| --- | --- | --- |
| **Home**: hero, the maker, philosophy, what makes 和蝋燭 different (nav: Home · Shop · Design your own), Shop / Design choices | `/` | EN default (JP toggle) |
| **Shop**: 95 products, category filters, toolbar count; product page with Add to cart (sign-in prompt, then back to the product) | `/shop`, `/shop/[id]` | EN default |
| **Design your own**: 9 screens (welcome → why → shape & size → wax → molding → hand layering → design → finishing → send), live ink-line candle preview, "From the workshop" notes from /flow and /about | `/design` | EN default |
| **Account**: Cart, Orders (shop + custom, with status pills), Messages (one chat per custom order) | `/account?tab=cart\|orders\|messages`, `/checkout` | EN default |
| Shopping guide summaries | `/info/shipping`, `/info/terms`, `/info/legal`, `/info/privacy` | EN default |
| Sign in | `/sign-in?role=customer\|artisan&next=…` | — |
| **Artisan**: ホーム (summary tiles + live storefront with Edit links) / 商品 (price, stock, visible) / 注文 (custom requests, shop orders, inquiries) / 分析 (colourful dashboard: live counters, key-insight cards, craft news with photos) | `/artisan`, `/artisan/shop`, `/artisan/orders`, `/artisan/orders/[id]`, `/artisan/analytics` | JP default (EN toggle) |

Each side remembers its own language (`nakamura-lang` in localStorage): customer pages default to English, `/artisan/*` to Japanese.

**Colour on the artisan side.** The customer site keeps the kobo v2 rule (ink on white, stone surfaces, colour only from the photos). The artisan dashboard is the one exception, by request: warm pastels taken from the candles (haze-berry green, vermilion blush, wax cream, wisteria), scoped to `.dash` in `globals.css`.

## Where the data lives

| What | Where |
| --- | --- |
| Studio facts and text (concept, about, history, 7 making steps, knowledge, custom orders, shop info, burn times, shopping guide, legal rows) | `src/lib/studio.ts` |
| Product catalogue (name, tax-included price, monme size, dimensions, wax, burn time, set count, description, category, source URL) | `src/lib/products.ts` |
| Raw scrape both files were curated from | `data/scrape/raw.json` |
| Design-flow options and teaching notes | `src/lib/design.ts` |
| Photo slots | `src/lib/photos.ts` |
| Runtime demo data: artisan edits (price/stock/visible), cart, orders, custom requests + chats, contact inquiries | `localStorage["nakamura-store"]` via `src/lib/store.ts` (seed in `src/lib/seed.ts`). Reset from the artisan sidebar ("デモデータをリセット") or by clearing site data. |
| Design draft in progress (survives the sign-in detour) | `localStorage["nakamura-design-draft"]` |
| Craft news | `src/data/news.json` |

All text is bilingual (`L = { ja, en }`). The Japanese is the studio's own wording from https://www.kyorousoku.jp; the English sits next to it, with the studio's terms glossed (haze-rō (sumac wax), e-rōsoku (hand-painted candle), monme (匁)…). Where the site contradicts itself (founding year 1887 vs 1888, free shipping ¥11,000 vs ¥10,800), the choice is noted in a code comment. The studio's map coordinates are not published, so the footer pin is **approximate** (beside Takeda Station, which the site says is a 3-minute walk away); set the exact point in `STUDIO.lat/lng` before going live.

## Rerun the scraper

```bash
npm run scrape      # node scripts/scrape-kyorousoku.mjs → data/scrape/raw.json
```

Dependency-free, sequential requests ~0.5 s apart, HTML only: it never downloads images, CSS, fonts or icons. Text baked into images (headings, banners, the 7 steps on /flow) is read from the `alt` attribute. `products.ts` and `studio.ts` are curated by hand from `raw.json` (translations, slugs, glosses), so after a rescrape, diff `raw.json` and update them.

## Craft news (weekly)

```bash
npm run fetch:news  # node scripts/fetch-news.mjs → src/data/news.json
```

Pulls Google News RSS for 「京都 伝統工芸」, 「和蝋燭」, "candle trend Japan" and "home fragrance candle market", keeps up to 6 items, and adds a fixed per-topic "why it matters" line (no AI call). `.github/workflows/fetch-news.yml` runs it every **Monday 06:00 JST** (Sunday 21:00 UTC) and commits `news.json` when it changes; it can also be started by hand from the Actions tab. `news.json` currently holds **six real articles picked by hand** (Nakamura Rousoku's fourth-generation maker interview, workshop features, a 2026 candle-market report). Each card shows the publisher's own preview image (`og:image` URL, loaded from the publisher as a link preview, never copied into the repo); the script fetches that image for new items too. The "why it matters" lines are written for the demo.

## Photos and image slots

Photos live in `public/images/`. `scripts/optimize-assets.mjs` (from kobo v2) runs before `npm run dev` and `npm run build`: it caps and re-encodes images, writes blur placeholders and pre-encodes AVIF variants into `public/_img/`. **Drop a new photo into `public/images/`, point the slot at it in `src/lib/photos.ts`, and it's sized automatically.** Any slot without a photo renders a plain stone (#f1ede7) block in the right aspect ratio with a small uppercase label; products without a photo show the same block with the product name. No stock or AI-generated images are used. The exceptions are credited Wikimedia Commons photos for the wax and finish steps (listed below), and the product photos, which come from the studio's own shop.

**Product photos.** The original brief said not to take images from kyorousoku.jp; at the client's later request, each product's own photo is now downloaded from the studio's online shop by `npm run fetch:product-images` (`scripts/fetch-product-images.mjs`, one request every ~0.5 s, skips files it already has) into `public/images/products/<product-id>.jpg|png`, mapped in `src/lib/product-images.json`.

| Slot | Where | Photo | |
| --- | --- | --- | --- |
| `homeHero` | Home hero (full width) | `single-candle-cedar-shelf.jpg` (one lit ikari candle by a cedar pillar) | ✓ |
| `homeMaker` | Home · the maker | `hand-layering-wax.webp` (gloved hand rubbing wax onto candles) | ✓ |
| `homeConcept` | Home · philosophy | `candles-holders-window-table.jpg` (candles on holders by a window) | ✓ |
| `homeAbout` | Home · what makes 和蝋燭 different | `flame-closeup-wick.jpg` (swaying flame and hollow wick) | ✓ |
| `homeShop` | Home · "Shop our candles" | `painted-candles-tray.jpg` (only 400px wide; a larger version would help) | ✓ |
| `homeDesign` | Home · "Design your own" | `gift-box-painted-candles.jpg` | ✓ |
| Products · all 95 | Shop grid and product pages | each product's own photo from the studio's online shop, in `public/images/products/` (see below) | ✓ |

**Design flow studio scenes** (`DESIGN_SCENES` in `src/lib/photos.ts`): each step of `/design` stands in the workshop. The photo fills the left half (a top band on phones), crossfades between steps and drifts slowly. The "From the workshop" note sits on it, and the live candle sketch is pinned on top like a work card.

| Step | Scene photo | Pinned second photo |
| --- | --- | --- |
| 0 Welcome (full screen) | `candles-holders-window-table.jpg` | — |
| 1 Why Japanese candles | `lighting-candle-holder.webp` (cards: `ladle-melted-wax.webp`, `wick-tray.jpg`, `flame-closeup-wick.jpg`) | — |
| 2 Shape and size | `single-candle-cedar-shelf.jpg` | — |
| 3 Wax | `ladle-melted-wax.webp` | `wicks-on-skewers.webp` |
| 4 Molding | `wick-tray.jpg` (drawn molding animation in the panel) | — |
| 5 Hand layering | `hand-layering-wax.webp` (finish cards: `single-candle-cedar-shelf.jpg`, `finish-vermilion-candle.jpg` · サフィル, CC BY-SA 4.0) | `finish-colours-museum.jpg` · Daderot, CC0 |
| 6 Your design | `gift-box-painted-candles.jpg` | `painted-candles-tray.jpg` |
| 7 Finishing | `flame-closeup-wick.jpg` | — |
| 8 Send | `hand-held-candle-iron-holder.jpg` | — |
| Sent | `lighting-candle-holder.webp` | — |

**Wax photos** (step 3, `WAX_PHOTOS` in `src/lib/photos.ts`) are the only photos not from the studio. They come from Wikimedia Commons under free licences, and each card shows its credit:

| Wax | File | Credit · licence |
| --- | --- | --- |
| Haze-rō | `wax-haze-berries.jpg` | [harum.koh](https://commons.wikimedia.org/wiki/File:Japanese_Wax_Tree_(Toxicodendron_succedaneum)_(22216768856).jpg) · CC BY-SA 2.0 |
| Nuka-rō (rice bran) | `wax-rice-bran.jpg` | [Palagiri](https://commons.wikimedia.org/wiki/File:Rice_bran.jpg) · CC BY-SA 3.0 |
| Palm | `wax-palm-fruit.jpg` | [Officialbernard1](https://commons.wikimedia.org/wiki/File:Oil_Palm_Fruit_Bunch.jpg) · CC BY 4.0 |

Swap them for the studio's own photos of each wax when available.

Still missing for the flow: a photo of the **wooden molds** (step 4) and of the **painter at work** (step 6). Set `src: null` on a scene to show a labelled stone block instead.

The attached bench-and-shoji photo was used as a **style reference only** (soft daylight, low table, lots of empty space) and is not on the site; the screenshot attachment was a bug report, not a photo.

## What's demo and what's real

| Real | Demo |
| --- | --- |
| Studio text, products, prices, sizes, burn times, contact details, shopping terms (scraped from kyorousoku.jp) | Orders, checkout and payments (no payment fields; "Place order" only writes to localStorage) |
| Next.js app, routing, bilingual UI, store syncing across tabs | Sign-in (mock, cookie per role) |
| Footer map (OpenStreetMap tiles) | Map pin position (approximate) |
| Voice note (the browser's own speech recognition, ja-JP / en-US) | The studio's chat replies (one scripted reply a few seconds after sending) |
| Reference sketch (real canvas posterization of the uploaded photo, in the browser) | Labelled "AI · Demo"; no AI model involved |
| Weekly news fetch (Google News RSS via GitHub Actions) | Sample news until the first run; "why it matters" lines are fixed per topic |
| | Analytics: live counters, monthly insights, sparklines are seeded pseudo-random demo data (`src/lib/ai-demo.ts`), labelled "demo data" |

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, framer-motion, Leaflet, @fontsource/karla. Read `AGENTS.md` before changing framework code: this Next.js version has breaking changes, documented in `node_modules/next/dist/docs/`.
