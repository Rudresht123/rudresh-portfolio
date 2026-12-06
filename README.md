# Rudresh Tiwari — Portfolio

A premium, fully static personal portfolio. **Zero server-side code**, zero build step,
zero database. Just open `index.html` and it works.

The Projects section shows **real screenshots** of EkBhaktiSetu, eSchoolKart and the
Clinic Management System (web + mobile, ten per project), captured by running each
project's own code locally. Click any screenshot to open it full size in a lightbox.
Every project also has its own detail page in `projects/` (overview, role, features,
architecture, tech stack and all screens), opened by clicking the project.

---

## 1. Project structure

```text
PortFolio/
├── index.html          # The entire site (all sections, semantic HTML)
├── thanks.html         # Thank-you page, only for visitors without JavaScript
├── projects/           # One detail page per project
│   ├── ekbhaktisetu.html
│   ├── eschoolkart.html
│   ├── clinic-management.html
│   ├── ticketing-delegation.html
│   └── school-erp.html
├── style.css           # All styling — design tokens at the top
├── script.js           # Vanilla JS: nav, reveal animations, menu, screenshot lightbox
├── contact-form.js     # jQuery: form validation + sending with AJAX (no redirect)
├── assets/
│   ├── favicon.svg     # Browser tab icon ("RT.")
│   ├── og-image.svg    # Social preview placeholder (export to PNG — see §5)
│   ├── Rudresh_Tiwari_Resume.pdf  # The downloadable resume
│   ├── resume-preview.webp        # Its first page, shown in the Resume section
│   └── projects/       # Real product screenshots (WebP) — see §6
│       ├── ekbhaktisetu/
│       ├── eschoolkart/
│       └── hms/
├── robots.txt          # Search engine directives
├── sitemap.xml         # Single-page sitemap
├── netlify.toml        # Netlify config (headers + caching)
├── vercel.json         # Vercel config (headers + caching)
├── .nojekyll           # Stops GitHub Pages running Jekyll
└── README.md
```

**Dependencies:** none. The only external request is Google Fonts
(Inter, Inter Tight, Instrument Serif, JetBrains Mono).

---

## 2. Everything you need to replace

Every spot needing your input is marked with `⚠` in the source. Search the project
for `⚠` and you'll find them all. Here they are in order of importance:

### A. Your email address ✓ confirmed

The contact form and links use **`rudershtiwari8@gmail.com`** (confirmed). To change
it, update all **4 places**:

| File | Location |
| --- | --- |
| `index.html` | `<form action="https://formsubmit.co/…">` |
| `index.html` | Contact section — Email row |
| `index.html` | Mobile menu footer |
| `index.html` | Site footer — "Email" link |

Find-and-replace across `index.html` is the fastest way.

### ✓ B. Your GitHub username

Set to `rudresht123` everywhere (nav, contact section, footer, JSON-LD). LinkedIn is wired to
your real profile too.

### ✓ C. Your live URL

Set to `https://rudresht123.github.io/rudresh-portfolio/` (the portfolio link on your resume). If the site ever moves, replace it in:

- `index.html` → `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`, JSON-LD `url`
- every page in `projects/` → `<link rel="canonical">` and `og:url`
- `robots.txt` → the `Sitemap:` line
- `sitemap.xml` → the `<loc>` value

### ⚠ D. Project links

EkBhaktiSetu links to `https://ekbhaktisetu.in` — **check that this is the real live
domain** (search `VERIFY` in `index.html`). The other projects are company or client
work, so they show a plain label instead of a link:

```html
<span class="card__na">Private repo</span>
```

If one of them gets a public URL, replace the label with an `<a>` like EkBhaktiSetu's.

### ⚠ E. Optional

- Add your institute names and years to the two Education timeline entries.
- The "6 Products Built" stat in the About section — adjust to taste.

---

## 3. Setting up the contact form (FormSubmit)

The form is sent to [FormSubmit](https://formsubmit.co) — a free service that
emails you the submission. `contact-form.js` sends it with jQuery AJAX, so visitors
stay on the page and see a thank-you panel inside the form card. **No backend, no API key, no account required.**
Messages currently go to **rudershtiwari8@gmail.com**.

1. To use another address, replace the email in the form's `action` (see §2A).
2. Deploy the site.
3. Submit the form **once** yourself.
4. FormSubmit emails you a one-time activation link — **click it**. The form is now live.
5. *(Recommended)* After activation FormSubmit gives you a hashed alias like
   `https://formsubmit.co/a1b2c3d4e5…`. Swap it into `action=` so your real email
   isn't sitting in public HTML.

### Hidden fields already configured

| Field | Purpose | Change it? |
| --- | --- | --- |
| `_subject` | Subject line of the email you receive | ⚠ Edit to taste |
| `_next` | Only without JavaScript: where FormSubmit redirects after sending (`https://rudresht123.github.io/rudresh-portfolio/thanks.html`). Left out of the AJAX request | Update if the live URL changes |
| `_template` | `table` — formats the email nicely | Leave as is |
| `_captcha` | `false` — skips the reCAPTCHA step | Set `true` if you get spam |
| `_honey` | Invisible bot trap | Leave as is |

> **Note:** the form will not work from `file://` — FormSubmit needs a real domain.
> Everything else on the site works offline.

### Validation

`contact-form.js` validates name, email and message before sending, shows friendly
inline errors, focuses the first invalid field and announces status via `aria-live`.
It loads jQuery from `assets/vendor/jquery-3.7.1.min.js` (official build, MIT).
If JS is disabled, the browser's native `required` attributes still apply.

---

## 4. Deploying

### GitHub Pages

```bash
cd PortFolio
git init
git add .
git commit -m "Portfolio site"
git branch -M main
git remote add origin https://github.com/rudresht123/rudresh-portfolio.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Build and deployment**
→ Source: `Deploy from a branch` → Branch: `main` / `(root)` → **Save**.

Live in ~1 minute at `https://rudresht123.github.io/rudresh-portfolio/`.

> The `.nojekyll` file is already included so GitHub serves your files as-is.
> **Want `username.github.io` instead?** Name the repo exactly `rudresht123.github.io`.

### Netlify

**Option 1 — drag & drop:** go to [app.netlify.com/drop](https://app.netlify.com/drop)
and drag the `PortFolio` folder in. Done.

**Option 2 — from Git:** New site → Import from Git → pick the repo.

| Setting | Value |
| --- | --- |
| Build command | *(leave empty)* |
| Publish directory | `.` |

`netlify.toml` already sets this plus security and caching headers.
Rename the site under **Site settings → Change site name**.

### Vercel

**CLI:**

```bash
npm i -g vercel
cd PortFolio
vercel          # preview
vercel --prod   # production
```

**Dashboard:** New Project → Import the repo → **Framework Preset: `Other`** →
leave build command and output directory empty → Deploy.

`vercel.json` handles headers and caching.

---

## 5. Social preview image

`assets/og-image.svg` is a placeholder. Most platforms (LinkedIn, X, WhatsApp) **don't
render SVG previews**, so:

1. Open `assets/og-image.svg` in a browser.
2. Screenshot / export it at exactly **1200 × 630**.
3. Save as `assets/og-image.png`.
4. Point `og:image` and `twitter:image` in `index.html` at the `.png`.

---

## 6. Customising the design

The page is white with bold colour bands: the hero, the contact section, the
project-page headers, the mobile menu and the footer.

Every colour comes from a small palette of `--p-*` tokens at the top of
`style.css`. The rest of the stylesheet only uses those tokens:

```css
:root {
  --p-accent: #2563eb;          /* buttons, links, highlights */
  --p-ink:    #06143d;          /* darkest shade of the bands */
  --p-ink-3:  #143fae;          /* lightest shade of the bands */
  --p-on:     #93c5fd;          /* accent colour on a band */
  …
}
```

If you change the palette, also update the `theme-color` meta tag in each
page. Every colour pair currently passes WCAG AA contrast, so check new
colours the same way.

Other useful knobs:

- `--section-y` — vertical rhythm between sections
- `--container` — max content width (1180px)
- `--radius` / `--radius-lg` — corner rounding
- `--t-fast` / `--t-med` / `--t-slow` — animation speeds

### Adding content

| To add… | Do this |
| --- | --- |
| A job | Copy an `<li class="tl__item">` block in the Experience section |
| A project with screenshots | Copy an `<article class="proj">` block inside `.showcase`. Add `proj--flip` to put the pictures on the left |
| A project without screenshots | Copy an `<article class="card card--icon">` block inside `.work` and swap the SVG icon |
| A project page | Copy the closest page in `projects/` (one with screens, or `ticketing-delegation.html` without), rewrite it, and link it from the project's title and "View full project" button on the home page. Update the previous / next links at the bottom of its neighbours |
| A skill | Add an `<li>` to a `.skill__pills` list. For a brand logo, use `<svg><use href="#i-name"/></svg>` with an icon from the sprite at the top of `index.html`; otherwise use the `#g-check` tick |
| A tech logo | Copy its path from [Simple Icons](https://simpleicons.org) (CC0) into a new `<symbol id="i-name">` in the sprite, with the brand colour as `fill` |
| A new resume | Replace `assets/Rudresh_Tiwari_Resume.pdf` (keep the name). Then re-render `assets/resume-preview.webp` from its first page, 900px wide, and update the "PDF · 2 pages · 390 KB" line in the Resume section |

Scroll animations are automatic — just put `data-reveal` on any element
(and `data-delay="1"`, `"2"`… to stagger it).

### Project screenshots

Every screenshot exists twice, as WebP:

| File | Web screens | Mobile screens | Used for |
| --- | --- | --- | --- |
| `name.webp` | 2880 × 1800 | 1080 × 2400 (Android) or 1170 × 2532 (mobile web) | The lightbox, "Full size" link |
| `name-thumb.webp` | 1280 × 800 | ≈ 560 px wide | The page itself, and the lightbox while the HD file loads |

They were captured from the running projects, not mocked up:

- **Web** — each Laravel / React app served locally and captured with Playwright at
  1440 × 900 (2× pixel density). eSchoolKart's admin and school-portal screens come from its end-to-end
  test database copy, signed in as the test admin.
- **Mobile** — the Flutter apps (EkBhaktiSetu, ZEVRO staff app) built and run on an
  Android emulator against the local API, captured with `adb exec-out screencap`.
  eSchoolKart has no app, so its phone shots are the responsive site at 390 × 844 (3×).

**How the gallery works.** In each `<article class="proj" data-gallery="Project name">`
the filmstrip (`.strip__item` buttons) is the list of screens, in order. Each one says
where its HD file is and what to call it:

```html
<button class="strip__item shot" type="button" data-index="0" data-kind="web"
        data-full="assets/projects/hms/01-dashboard.webp"
        data-caption="Web — Dashboard">
  <img src="assets/projects/hms/01-dashboard-thumb.webp" alt="…" width="1280" height="800" />
</button>
```

The big browser and the two phones above the strip are buttons too; their
`data-index` says which strip entry they open. To **replace a screenshot**, overwrite
both WebP files with the same names. To **add one**, add a strip button with the next
`data-index` (use `data-kind="mobile"` and `strip__item--phone` for phone screens);
the lightbox picks it up with no JS change.

Each project page in `projects/` has the same screens in its **Screens** grid
(`.cs-shot` buttons, with `../` in front of every path) and its big cover at the top.
When you replace, add or remove a screen, change it in both `index.html` and the
project's page.

> **Caching:** `netlify.toml` and `vercel.json` cache everything in `assets/` for a year.
> When you replace a screenshot on a live site, save it under a **new file name**
> (e.g. `01-dashboard-v2.webp`) and update the paths, or returning visitors keep
> seeing the old one.

To make the WebP pair from a PNG with Pillow:

```python
from PIL import Image
im = Image.open("shot.png").convert("RGB")
im.save("01-dashboard.webp", "WEBP", quality=84, method=6)
im.thumbnail((1280, 800) if im.width > im.height else (560, 1240), Image.LANCZOS)
im.save("01-dashboard-thumb.webp", "WEBP", quality=82, method=6)
```

---

## 7. Accessibility & performance notes

- Skip-to-content link, semantic landmarks, one `<h1>`
- Keyboard-navigable throughout; mobile menu traps focus and closes on `Escape`
- Screenshot lightbox is a modal dialog: focus moves in and is trapped, `←` / `→`
  move between screens, `Esc` closes and returns focus; swipe works on touch screens
- Project pages have a breadcrumb, an "On this page" contents list that tracks the
  section you're reading, and previous / next project links
- Visible focus rings via `:focus-visible`
- Form errors announced with `role="alert"`; status with `aria-live="polite"`
- Full `prefers-reduced-motion` support — all animation disabled, nothing hidden
- Every screenshot has descriptive `alt` text; the icon artwork is `aria-hidden`
- Screenshots are WebP, lazy-loaded, with fixed `width` / `height` so nothing shifts;
  pages load only the thumbnails (31–122 KB each); the HD files load on demand in the lightbox
- No frameworks, no bundler
- Scroll and pointer handlers are `requestAnimationFrame`-throttled and passive

---

## 8. Local preview

Open `index.html` directly — it works. To test the contact form flow you'll need a
server, so run any of these from the project folder:

```bash
python -m http.server 8000     # then open http://localhost:8000
npx serve .
php -S localhost:8000
```
