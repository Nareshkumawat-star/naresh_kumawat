# Technical SEO Setup Guide

This document explains the SEO architecture implemented for **Naresh Kumawat's** portfolio (`https://naresh-kumawat.runs-on.dev/`) and the remaining manual steps for Google Search Console and Analytics.

---

## 1. Files Created & Modified

### Created
- [`sitemap.xml`](sitemap.xml) — XML sitemap listing all 11 public, indexable URLs on `https://naresh-kumawat.runs-on.dev/`.
- [`robots.txt`](robots.txt) — Crawler directives allowing public pages and assets while disallowing `/api/` and `/private/`, with the sitemap URL declared.
- [`seo.mjs`](seo.mjs) — Server-side SEO module that injects page-specific `<title>`, `<meta>` tags, canonical URLs, Open Graph & Twitter Card tags, Schema.org JSON-LD (`Person`, `WebSite`, `ProfilePage`, `BreadcrumbList`), optional Google Search Console verification, optional GA4, image `alt`/`loading`/`decoding` attributes, and crawler-accessible `<h1>` naming on the homepage.
- [`SEO_SETUP.md`](SEO_SETUP.md) — This setup and verification guide.

### Modified
- [`server.mjs`](server.mjs) — Serves `/sitemap.xml`, `/robots.txt`, and `/favicon.ico`, applies `applySeo()` to all rendered HTML responses, and adds `Cache-Control` headers for static assets and runtime modules.
- [`portfolio.json`](portfolio.json) — Added the `seo` configuration block (`siteUrl`, `googleSiteVerification`, `ga4MeasurementId`).
- [`assets/layout.css`](assets/layout.css) — Added `.sr-only` utility styles for screen-reader/crawler-accessible heading text without altering visual design.
- [`vercel.json`](vercel.json) — Added `sitemap.xml` and `robots.txt` to `api/index.mjs` `includeFiles`.

---

## 2. Google Search Console Verification

1. Go to [Google Search Console](https://search.google.com/search-console) and add a **URL prefix** property for `https://naresh-kumawat.runs-on.dev/`.
2. Choose **HTML tag** as the verification method.
3. Copy only the `content` value from the provided `<meta name="google-site-verification" content="YOUR_CODE" />`.
4. Add it in **one** of two ways:
   - **Option A (Vercel Environment Variable — recommended):** In your Vercel project → **Settings → Environment Variables**, add `GOOGLE_SITE_VERIFICATION` with your code, then redeploy.
   - **Option B (`portfolio.json`):** Set `seo.googleSiteVerification` in `portfolio.json`, commit, and push to deploy.
5. Verify that `<meta name="google-site-verification" ...>` appears in the page source of `https://naresh-kumawat.runs-on.dev/`, then click **Verify** in Google Search Console.

---

## 3. Submit Sitemap

1. After verification, open **Indexing → Sitemaps** in Google Search Console.
2. Enter `sitemap.xml` (resulting in `https://naresh-kumawat.runs-on.dev/sitemap.xml`) and click **Submit**.
3. Confirm the status shows **Success** and lists the discovered URLs.

---

## 4. Request Google Indexing

1. In Google Search Console, paste `https://naresh-kumawat.runs-on.dev/` into the top **URL Inspection** bar.
2. Click **Test Live URL** to confirm Googlebot sees HTTP `200`, the canonical URL, and no `noindex` errors.
3. Click **Request Indexing**.
4. Repeat for key pages (`/about`, `/works`, `/works/arjuna`, `/works/bima`, `/works/mandala`, `/works/batavia`, `/works/blockhaus`, `/contact`).

---

## 5. Configure Google Analytics 4 (Optional)

GA4 is disabled by default so no placeholder tracking ID is loaded.

1. Create a GA4 property at [Google Analytics](https://analytics.google.com/) and copy your **Measurement ID** (`G-XXXXXXXXXX`).
2. Enable it in **one** of two ways:
   - **Option A (Vercel Environment Variable):** Set `GA4_MEASUREMENT_ID` to `G-XXXXXXXXXX` in Vercel Environment Variables and redeploy.
   - **Option B (`portfolio.json`):** Set `seo.ga4MeasurementId` in `portfolio.json`, commit, and push.
3. The integration uses `anonymize_ip: true` and sets Consent Mode defaults with ad storage/personalization denied.

---

## 6. Monitor Google Rankings

- **Google Search Console → Performance:** Track impressions, clicks, CTR, and average position for queries like `Naresh Kumawat`, `Naresh Kumawat JNU`, `Naresh Kumawat portfolio`, and `Naresh Kumawat developer`.
- **Google Search Console → Indexing → Pages:** Watch for any crawl errors, redirect issues, or duplicate canonical warnings.
- **Rich Results Test:** Periodically test `https://naresh-kumawat.runs-on.dev/` at [Google Rich Results Test](https://search.google.com/test/rich-results) to verify your `Person`, `WebSite`, `ProfilePage`, and `BreadcrumbList` JSON-LD schemas.
- **PageSpeed Insights:** Test Core Web Vitals (`LCP`, `INP`, `CLS`) at [PageSpeed Insights](https://pagespeed.web.dev/).

---

## 7. Remaining Manual Actions

1. Deploy the latest commit to Vercel so `https://naresh-kumawat.runs-on.dev/` serves the updated `server.mjs`, `seo.mjs`, `sitemap.xml`, and `robots.txt`.
2. Add your real `GOOGLE_SITE_VERIFICATION` code and verify in Google Search Console.
3. Submit `https://naresh-kumawat.runs-on.dev/sitemap.xml` and request indexing for the homepage and project pages.
4. Optionally add your `GA4_MEASUREMENT_ID` if you want visitor analytics.
5. Test social link previews using LinkedIn Post Inspector and WhatsApp/OpenGraph debuggers.

## IndexNow (Bing discovery without Webmaster Tools registration)

The public verification key in `portfolio.json` maps to a root text file served by `server.mjs`. After deploying a new revision, run `npm run indexnow -- / /works/arjuna` with the exact public paths that actually changed, were added, or were removed. The script first checks the key file on the live site. It only accepts the configured HTTPS origin and does not send private URLs. Do not submit unchanged URLs on a timer. HTTP 200 or 202 acknowledges the notification, not indexing or AI citations.

For this content revision, the updated public pages are `/`, `/about`, `/works`, `/works/arjuna`, `/works/bima`, `/works/mandala`, `/works/batavia`, `/works/blockhaus`, and `/contact`. Verify the live revision before submitting them. Google Search Console verification stays independent; retain the existing verification file and settings. Bing Webmaster Tools dashboard metrics remain unavailable until registration succeeds.
