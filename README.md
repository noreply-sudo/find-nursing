# FIND · Foundation for Indian Nursing Development

Live at **https://find-india.org**

The website for FIND's **Programmes & Partnerships Dossier, 2027 edition**: a single, fast, dependency-free page that presents what FIND will do (events, learning, health camps, careers, recognition, voice and wellbeing), how partners can support it, how the trust will be governed, and the plan for its first years.

## What's here

```
index.html                 The whole site (all sections, in dossier order)
404.html                   Branded "page not found" page
favicon.ico
assets/
  css/styles.css           All styles (brand colours and type at the top as CSS variables)
  js/main.js               Menu, chart, partner table, calendar/roadmap "now" markers, contact details
  fonts/                   Libre Baskerville + Montserrat, self-hosted (SIL Open Font License)
  img/                     Crest, favicons, social-sharing image
  docs/                    The dossier PDF offered for download
.nojekyll                  Tells GitHub Pages to serve files as they are
```

No build step, no frameworks, no external requests: open `index.html` in a browser and it works.

## Common edits

- **Contact details** — open `assets/js/main.js` and fill in `FIND_CONTACT` at the top (email, phone, address, website). Empty values stay hidden. Once an email is set, the "Ways to get involved" links open a pre-addressed email.
- **Text** — every section is plain HTML in `index.html`, in the same order as the dossier. Search for the heading you want to change.
- **Brand colours and fonts** — the variables at the top of `assets/css/styles.css` (`--navy`, `--crimson`, `--gold`, …).
- **The PDF** — replace `assets/docs/FIND-Programmes-and-Partnerships-Dossier-2027.pdf` with a newer edition (keep the file name, or update the links in `index.html`).

## Publishing on GitHub Pages

1. Push these files to the repository's `main` branch (at the root).
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**, and save.
4. The site appears at `https://<your-account>.github.io/<repository>/` within a minute or two.

The custom domain `find-india.org` is set by the `CNAME` file in this repository. Its DNS (at GoDaddy) points the apex domain to GitHub Pages with four A records (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and `www` to `noreply-sudo.github.io` with a CNAME record.

## Accessibility and performance

Keyboard navigable with visible focus, a skip link, labelled landmarks, a table view for the chart, and reduced motion respected. Total page weight is roughly 300 KB before the optional PDF download.

## Credits

- Typefaces: [Libre Baskerville](https://github.com/impallari/Libre-Baskerville) and [Montserrat](https://github.com/JulietaUla/Montserrat), SIL Open Font License 1.1 (licence files in `assets/fonts/`).
- Icons: [Lucide](https://lucide.dev), ISC licence.
- Content: FIND Programmes & Partnerships Dossier, 2027 edition. Legal and tax points are a plain-language summary as of December 2026.
