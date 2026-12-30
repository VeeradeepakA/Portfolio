# Veeradeepak A — Portfolio Website (V2)

Responsive static portfolio website built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript** — zero frameworks, zero backend dependencies, with a complete **Light / Dark theme system**.

## Theme System
- Supports **Light mode**, **Dark mode**, and automatic **OS preference** (`prefers-color-scheme`) when no manual preference is stored.
- Sun/Moon icon toggle inside the main navigation bar works on both desktop and mobile and announces its state accessibly (`aria-pressed`, `aria-label`).
- Inline pre-paint `<script>` in `<head>` reads `localStorage` safely (wrapped in `try/catch`) to prevent flashing the wrong theme on reload.
- Full CSS custom property architecture (`:root` + `[data-theme="dark"]`) respecting `prefers-reduced-motion`.

## Structure
- `index.html` — 10 responsive sections with SEO & Open Graph metadata
- `404.html` — Theme-aware custom not-found page
- `css/style.css` — Complete Light & Dark design system
- `js/script.js` — Theme switcher, mobile drawer, active nav tracking, scroll reveals, QC filter tabs, copy buttons & email-draft form
- `assets/` — `profile.jpg`, `favicon.svg`, `Veeradeepak_A_Professional_Resume.pdf`, `Veeradeepak_A_Professional_Resume.docx`, `Veeradeepak_A_Portfolio.pdf`

## Contact Form Note
Static website with no backend server — submitting the inquiry form opens the visitor's default email client with a pre-filled draft to `veeradeepak5898@gmail.com`.

## SEO Note
Before final production deployment, add `<link rel="canonical" href="https://YOUR-DOMAIN/">` and convert `og:image` to an absolute HTTPS URL once your real domain is known.

## Deployment
- **Netlify Drop:** Drag and drop `Website/` onto https://app.netlify.com/drop
- **GitHub Pages:** Upload the contents of `Website/` to your repo root and enable **Settings → Pages → Deploy from a branch (`main` / root)**.
