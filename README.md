# 🏫 Universal High School Kisaasi Website

A fast, mobile-first website for **Universal High School Kisaasi** (Kisaasi, Kampala, Uganda). It works as a 24/7 admissions desk for parents: programmes, fees, requirements, an FAQ, a photo gallery, and an inquiry form that reaches the school by **email** or **WhatsApp**.

Built by **Arinaitwe Ignatius** as a real-client capstone project (Custospark Company Ltd, coached by Opiyo Oscar, October to November 2026), then upgraded for production.

| Document | For |
| --- | --- |
| This README | Setup, configuration, deployment, Google listing |
| [docs/DEVELOPER_GUIDE.md](docs/DEVELOPER_GUIDE.md) | The next developer: how everything works and how to change it |
| [docs/STAFF_GUIDE.md](docs/STAFF_GUIDE.md) | School staff: how to add photos to the gallery |

---

## 1. Put in the school's details (`js/config.js`)

Open [js/config.js](js/config.js). These are the only lines you edit:

| Line | Setting | What to type |
| --- | --- | --- |
| **18** | `SCHOOL_EMAIL` | The inbox that receives website inquiries, e.g. `"admissions@gmail.com"` |
| **22** | `SCHOOL_WHATSAPP` | WhatsApp number, digits only, country code, no `+` or leading 0: `"256701835624"` |
| **25** | `SCHOOL_PHONE` | Number for the Call buttons: `"+256701835624"` |
| 33 | `FORMSUBMIT_ENDPOINT` | Leave as is (it uses `SCHOOL_EMAIL`). See step 2 |
| 38 | `WEB3FORMS_ACCESS_KEY` | Optional. Leave `""` unless you switch to Web3Forms |
| **42** | `SITE_URL` | The live address, no slash at the end: `"https://uhsk.netlify.app"` |

Then copy the URL and email into the HTML, sitemap and robots files (search engines and WhatsApp link previews read those directly and do not run JavaScript):

```bash
node scripts/apply-config.mjs
```

Run it again any time `SITE_URL` or `SCHOOL_EMAIL` changes. It needs [Node.js](https://nodejs.org) 18 or newer and nothing else.

> Until `SCHOOL_EMAIL` is set, the site hides email links, shows "Email address coming soon" on the contact page, and the form offers WhatsApp instead of email.

## 2. Turn on email delivery (FormSubmit, free)

1. Set `SCHOOL_EMAIL`, run the script above, deploy (step 3).
2. On the live site, send one test inquiry.
3. FormSubmit emails the school inbox an **activation** message. Click **Activate Form**. Every later inquiry arrives as an email with a table of the details.
4. Optional: the activation email gives a random alias. Put `"https://formsubmit.co/<alias>"` in `FORMSUBMIT_ENDPOINT` to keep the address out of the page source.

Spam protection: a hidden `_honey` field catches bots. To use [Web3Forms](https://web3forms.com) instead, paste its access key into `WEB3FORMS_ACCESS_KEY`.

Every form also has **Send via WhatsApp**, which opens WhatsApp with the parent's details already typed.

## 3. Free hosting with HTTPS

The site is plain static files (no build step), so any static host works. **Netlify is recommended**, because the staff photo uploader (`/admin`) logs in through Netlify.

### 3a. Push the code to GitHub

```bash
git add .
git commit -m "Set school contact details"
git push origin main
```

(New repository: create an empty repo on github.com, then `git remote add origin https://github.com/<you>/<repo>.git` and `git push -u origin main`.)

### 3b. Netlify (recommended)

1. Sign in at [app.netlify.com](https://app.netlify.com) with GitHub.
2. **Add new site → Import an existing project → GitHub**, pick this repository.
3. Branch `main`, build command **empty**, publish directory **`.`** (already set in `netlify.toml`). **Deploy**.
4. The site is live at `https://<name>.netlify.app` with HTTPS. Rename it under **Site configuration → Change site name**.
5. Custom domain (optional): **Domain management → Add a domain**, follow the DNS steps; HTTPS is issued automatically.
6. Put the final address in `SITE_URL`, run `node scripts/apply-config.mjs`, commit and push. Netlify redeploys on every push.

### 3c. Cloudflare Pages (alternative)

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Connect to Git**.
2. Pick the repository. Framework preset **None**, build command **empty**, output directory **`/`**. **Save and Deploy**.
3. Live at `https://<name>.pages.dev`. Add a domain under **Custom domains**.

Note: Cloudflare Pages redirects `/about.html` to `/about`. The site still works; the photo uploader needs extra setup there (see the developer guide).

`_redirects`, `_headers`, `netlify.toml` and `vercel.json` give every host the custom 404 page, short links (`/apply`, `/fees`, `/photos`, `/admissions`, `/contact-us`), security headers and image caching.

## 4. Get found on Google

### Google Search Console checklist

- [ ] `SITE_URL` set and `node scripts/apply-config.mjs` run, changes pushed
- [ ] Open [search.google.com/search-console](https://search.google.com/search-console) and **Add property**
- [ ] Custom domain: choose **Domain** and add the TXT record it gives you at your DNS provider. Netlify/Cloudflare subdomain: choose **URL prefix** and verify with the **HTML tag** method (paste the `<meta name="google-site-verification">` tag into the `<head>` of `index.html`, push, then click Verify)
- [ ] **Sitemaps** → enter `sitemap.xml` → Submit. Status should become "Success"
- [ ] **URL inspection** → paste the home page URL → **Request indexing**. Repeat for `services.html`
- [ ] Test the structured data at [search.google.com/test/rich-results](https://search.google.com/test/rich-results) (should find a *HighSchool*)
- [ ] Test the WhatsApp/Facebook preview at [developers.facebook.com/tools/debug](https://developers.facebook.com/tools/debug)
- [ ] Check again after a week: **Pages** report shows the 5 pages indexed

### Google Business Profile checklist

- [ ] Go to [business.google.com](https://business.google.com) with the school's Google account
- [ ] Search for "Universal High School Kisaasi". Claim it if it exists, otherwise **Add your business**
- [ ] Category: **High school** (add *Secondary school* and *Boarding school* as extra categories)
- [ ] Address: Kisaasi, Kampala; drop the map pin exactly on the school gate
- [ ] Phone: 0701 835 624; **Website**: the live `SITE_URL`
- [ ] Verify (postcard, phone, email or video, whichever Google offers)
- [ ] Add hours, the logo, and at least 10 photos (the gallery photos work)
- [ ] Copy the profile's **Share** link into `contact.html` ("Open in Google Maps" link) so the map opens the exact place
- [ ] Ask parents to leave reviews; reply to every review

## 5. Preview locally

The gallery's staff photos load with `fetch`, which browsers block on `file://`. Use a small local server:

```bash
python -m http.server 8000     # then open http://localhost:8000
```

## Project structure

```
index.html  about.html  services.html  gallery.html  contact.html  404.html
css/style.css          one stylesheet, mobile first
js/config.js           school contact settings (edit this)
js/main.js             menu, forms, floating button, gallery, lightbox
data/gallery.json      photos added by staff through /admin
images/                site photos; images/uploads/ holds staff uploads
admin/                 photo uploader (Decap CMS)
scripts/apply-config.mjs  copies SITE_URL and email into static files
sitemap.xml  robots.txt
_redirects  _headers  netlify.toml  vercel.json   hosting settings
docs/                  developer guide, staff guide, wireframes
```

## Built with

HTML5, CSS3 and plain JavaScript (no frameworks or build tools), Font Awesome icons, Google Fonts, FormSubmit for email, Decap CMS for photo uploads, Git and GitHub.

## Credits

School photos and logo: Universal High School Kisaasi, used with permission.

## Contact

To request a change, email **ignatiusarinaitwe1@gmail.com**.
