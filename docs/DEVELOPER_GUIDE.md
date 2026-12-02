# Developer guide: Universal High School Kisaasi website

A handover guide for the next developer. Read the [README](../README.md) first for setup and deployment; this guide explains how the site works and how to change it safely.

Original developer: Arinaitwe Ignatius.

---

## 1. Overview

| | |
| --- | --- |
| Type | Static website: HTML, CSS and plain JavaScript. No framework, no build step, no package.json |
| Pages | `index`, `about`, `services` (Programmes and Admissions), `gallery`, `contact`, `404` |
| Hosting | **GitHub Pages** (live: https://ignatiusari.github.io/universal-high-kisaasi-website/). Config for Netlify, Cloudflare Pages and Vercel is included for a later move |
| School numbers | 0779 638 544 main office (calls + WhatsApp), 0706 136 528 admin (calls + WhatsApp), set in `js/config.js` |
| Email | FormSubmit.co (free) or Web3Forms, called from the browser |
| Photo uploads | Decap CMS at `/admin`, saving to the GitHub repo |
| Repo | `github.com/IgnatiusAri/universal-high-kisaasi-website`, branch `main` |

Every push to `main` redeploys the site.

## 2. File map

```
*.html                  six pages; header and footer are COPIED in each
css/style.css           one stylesheet, mobile first (360 px), then
                        @media 48em (768 px) and 64em (1024 px)
js/config.js            contact settings: the only file the school edits
js/main.js              all behaviour (see section 4)
data/gallery.json       staff photos list, written by /admin
images/                 site photos (1080 x 720 JPEG, ~100 KB each)
images/uploads/         staff uploads
admin/index.html        loads Decap CMS from unpkg
admin/config.yml        Decap settings (repo, folders, fields)
scripts/apply-config.mjs  copies SITE_URL + email into static files
sitemap.xml robots.txt  search engines
_redirects _headers     Netlify + Cloudflare Pages
netlify.toml            Netlify build settings + 404 rule
vercel.json             same settings for Vercel
docs/                   this guide, staff guide, wireframes (docs/README.md)
```

## 3. Conventions

- **Repeated markup.** Plain HTML has no includes, so the header, footer and `<head>` are copied in all six pages. Change one, change all six. The header differs per page only in `aria-current="page"` on the current menu link.
- **Mobile first CSS.** Base rules target a 360 px phone; the two media blocks at the end of `style.css` enlarge the layout. Some feature sections (forms, lightbox) keep their own small media queries next to their rules.
- **Brand colours:** green `#205B42`, dark green `#17432F`, yellow `#ECE42C`, red `#DA3C2F`, off-white `#F7F8F5`. Fonts: Montserrat 700 (headings), Open Sans 400/600/700 (body). Requesting a new weight means editing the Google Fonts link on every page.
- **Progressive enhancement.** Pages work without JavaScript: `<html class="no-js">` is switched to `js` by a one-line inline script; without JS the menu shows as a row, the form posts directly to FormSubmit, and gallery links open the full image.
- **Comments.** Each section of HTML and CSS has a comment explaining its purpose and what must stay in sync. Keep that habit.
- **Commits.** Small, one change each, written as "Area: what changed".

## 4. JavaScript (`js/main.js`)

One IIFE, loaded with `defer` after `config.js` on every page. Each feature checks its markup exists, so the same file serves every page.

| Feature | Markup it looks for | Notes |
| --- | --- | --- |
| Contact links | `a[href^="https://wa.me/"]` (main number, or admin when `data-number="admin"`), `a[data-config="phone"]` / `a[data-config="admin-phone"]` (tel: links), text spans `[data-config="phone-number"]`, `[data-config="whatsapp-number"]`, `[data-config="admin-number"]`, `a[data-config="email"]`, `[data-config="email-item"]` | HTML keeps real values as a fallback; JS overwrites them from config. Email items stay hidden until `SCHOOL_EMAIL` is no longer a placeholder |
| Mobile menu | `.menu-button[aria-controls="main-nav"]`, `#main-nav` | Toggles `aria-expanded` and `.site-header.nav-open`. Closes on Escape (focus back to button), outside click, link click, resize to desktop |
| Floating CTA | creates `.floating-cta` | Links to `#inquiry` on pages with the form, else `contact.html#inquiry`. Hidden while the form is on screen (IntersectionObserver) |
| Inquiry form | `form[data-inquiry-form]` | See section 5 |
| Staff photos | `.gallery`, `#latest` | Fetches `data/gallery.json`, appends figures to the section named by each photo's `section`; unknown sections go to `#latest`. Paths are validated (`images/...` only) and text is set with `textContent` |
| Lightbox | `.gallery-item a` | A full-screen `<dialog>` opened with `showModal()`; prev/next buttons, arrow keys, swipe; closes on Escape, close button or tap on the dark area |

## 5. Inquiry form

Same markup in `index.html`, `services.html` and `contact.html`, inside `<section id="inquiry">`. **If you change one, copy it to the others.**

- **Field `name`s are the labels the school sees in the email** ("Parent or guardian", "Student name", "Class applying for", "Phone or WhatsApp", "Message"). `main.js` reads fields by these names (`FIELD` object); rename both together.
- **Validation:** native HTML (`required`, `maxlength`) plus a phone check (9 to 15 digits) via `setCustomValidity`. `aria-invalid` is set only after the user leaves a field or tries to submit, and CSS styles `[aria-invalid="true"]` and shows the sibling `.field-error`. The error id is added to `aria-describedby` only while shown.
- **Email:** `fetch` POST of JSON to `https://formsubmit.co/ajax/<email-or-alias>` (FormSubmit answers `success: "true"` as a string) or to `https://api.web3forms.com/submit` when `WEB3FORMS_ACCESS_KEY` is set. 15 s timeout. Result shown in `.form-status` (`role="status"`), always with a WhatsApp fallback button.
- **WhatsApp:** "Send via WhatsApp" validates, then opens `wa.me/<SCHOOL_WHATSAPP>?text=` with the details formatted on separate lines.
- **Spam:** hidden `_honey` field; if filled, the script fakes success and sends nothing. FormSubmit also checks it server-side.
- **First use:** FormSubmit needs one activation click from the school inbox (README step 2). Until then submissions return `success: "false"` and the visitor sees the WhatsApp fallback.

## 6. SEO

- Each public page has `<title>`, description, canonical, Open Graph and Twitter tags. `404.html` is `noindex`.
- `index.html` has JSON-LD `HighSchool` data (name, address, phone, email, programmes). Keep the phone and address in step with the footer. Validate at [Rich Results Test](https://search.google.com/test/rich-results).
- Absolute URLs use the `SITE_URL` value. **Never hand-edit them**: change `SITE_URL` in `js/config.js` and run `node scripts/apply-config.mjs`. The script reads the current URL from the canonical in `index.html` and the current email from the JSON-LD, then replaces them in the pages, `sitemap.xml`, `robots.txt` and `admin/config.yml`.
- Adding a page: copy an existing page, update its title/description/canonical/og tags, add it to the menu and footer links on **all** pages, to `sitemap.xml`, and to the `files` list in `scripts/apply-config.mjs`.
- Share image: `images/hero-photo.jpeg` (1080 x 720). A dedicated 1200 x 630 image would crop better on Facebook; update `og:image*` on every page if you add one.

## 7. Photo uploads (Decap CMS)

**How it works:** `/admin` loads Decap CMS. Staff log in with GitHub; Decap commits uploaded images to `images/uploads/` and the list to `data/gallery.json` directly on `main`. The host redeploys and `main.js` renders the photos.

**Works today, with no setup:** staff upload through github.com (the "without /admin" method in docs/STAFF_GUIDE.md): add the image to `images/uploads/` and a line to `data/gallery.json`.

**Turning on `/admin` while the site stays on GitHub Pages (one time, free):** Decap's GitHub login needs an OAuth helper. Netlify provides one even for sites hosted elsewhere:

1. Create a GitHub account for the school and add it as a collaborator (Write) on the repo.
2. GitHub → Settings → Developer settings → **OAuth Apps → New OAuth App**. Homepage URL: the site URL. Callback URL: `https://api.netlify.com/auth/done`. Copy the Client ID and generate a Client secret.
3. Create a free Netlify site from this repo (it is only used for login; README step 3b). Netlify → that site → **Site configuration → Access & security → OAuth → Install provider → GitHub**; paste the ID and secret.
4. In `admin/config.yml`, under `backend:`, add `site_domain: <that-site>.netlify.app`. Check `backend.repo` matches the repository (`owner/name`).
5. Push, open `https://ignatiusari.github.io/universal-high-kisaasi-website/admin/`, log in with GitHub, add a test photo.

If the site itself moves to Netlify, skip `site_domain`. On Cloudflare Pages or Vercel, use a Decap OAuth proxy (search "decap cms github oauth cloudflare worker") and set `backend.base_url` to it.

**Local testing:** run `npx decap-server` in the project folder and a local web server, open `http://localhost:<port>/admin/` (uses `local_backend: true`, no login, writes to your local files).

**gallery.json format:**

```json
{
  "photos": [
    {
      "image": "images/uploads/sports-day.jpg",
      "caption": "Sports day 2026",
      "alt": "Students running a relay race on the school field",
      "section": "latest"
    }
  ]
}
```

`section` is one of `latest`, `campus`, `classrooms`, `activities` (ids of sections on `gallery.html`). To add a section: add a `<section id="..."><div class="gallery clearfix">` to `gallery.html` and an option in `admin/config.yml`.

Images are not resized automatically; the staff guide asks for photos under 500 KB. If uploads get large, consider Netlify Image CDN (`/.netlify/images?url=...&w=1080`) in `loadUploadedPhotos()`.

## 8. Hosting

- **Live on GitHub Pages**: repository → Settings → Pages → deploy from branch `main`, folder `/ (root)`. Each push to `main` publishes in 1 to 2 minutes. `_redirects`, `_headers`, `netlify.toml` and `vercel.json` are ignored there, and `robots.txt` is ignored by Google until the site has its own domain (submit the sitemap in Search Console instead).
- The Netlify CLI is cached on the original developer's machine (`npx netlify-cli`) for a future move: `npx netlify-cli login`, then `npx netlify-cli deploy --prod --dir .`. After any move, update `SITE_URL` and run `node scripts/apply-config.mjs`.
- `netlify.toml`: publish `.`, no build, explicit 404 rule.
- `_redirects` (Netlify + Cloudflare): short links `/apply`, `/admissions`, `/fees`, `/photos`, `/contact-us`. `vercel.json` repeats them.
- `_headers`: `nosniff`, referrer policy, `X-Frame-Options`, 30-day cache on `/images/*`, `noindex` on `/admin/*`. No Content-Security-Policy yet: adding one must allow the inline `no-js` script, Google Fonts, cdnjs (Font Awesome), unpkg (Decap), formsubmit.co and api.web3forms.com.
- `404.html` sets `<base>` at runtime (`/` normally, `/<repo>/` on `*.github.io`) so it renders correctly at any URL depth.
- Cloudflare Pages strips `.html` (redirects `/about.html` → `/about`). Canonicals use `.html`; if Cloudflare becomes the main host, consider switching canonicals and the sitemap to extensionless URLs.

## 9. Testing checklist before each release

- [ ] Phone (360 px), tablet (768 px), desktop (1200 px+): no sideways scrolling, menu opens and closes (button, Escape, link tap)
- [ ] Form: empty submit shows errors on all required fields; valid submit shows the success message; email arrives in the inbox; "Send via WhatsApp" opens WhatsApp with the details
- [ ] Gallery: photo opens in the viewer; next/previous, arrow keys, swipe, Escape and tapping outside all work
- [ ] FAQ items open and close; answers match the fees tables
- [ ] Floating button shows on every page and hides near the form
- [ ] A made-up URL (`/xyz/abc`) shows the styled 404 page
- [ ] [W3C HTML validator](https://validator.w3.org) and [CSS validator](https://jigsaw.w3.org/css-validator/) on changed pages
- [ ] Lighthouse (Chrome DevTools) on mobile: Performance, Accessibility, SEO
- [ ] `node scripts/apply-config.mjs` reports "Nothing to change" (static files match config)

## 10. Known follow-ups

- Office email: not supplied yet (`SCHOOL_EMAIL` is a placeholder; the form offers WhatsApp until it is set). The address on the old contact page was not a valid format.
- Directions text on `contact.html` is a placeholder; Google Maps link should become the Business Profile share link.
- S4 fees: confirm with the school (S4 is shown with upper secondary fees).
- Facebook and TikTok links are "coming soon" placeholders (footer and contact page).
- Testimonials section on the home page is planned.
