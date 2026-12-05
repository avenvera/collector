# AVENVERA — Static Collectibles Marketplace & Verification Registry

**Brand:** AVENVERA  
**Tagline:** Own Something Unique.  
**Positioning:** A Marketplace for Unique Collectibles & Creations

## Complete Static Website

This is a fully functional, premium static website built for GitHub Pages.

### Features Delivered

- **Public site**
  - Homepage with hero, featured collectibles, verification CTA
  - About page
  - Collectibles listing with search, filters, sorting
  - Verify page (ID lookup + URL parameter support)
  - Contact page with WhatsApp / email / social links
  - Individual product verification pages (digital certificate style)
  - QR code generation on product pages
  - Ownership history timeline
  - Responsive design (desktop / tablet / mobile)
  - Premium black / ivory / muted gold aesthetic

- **Admin Dashboard** (`/admin/`)
  - Overview statistics
  - Add new collectibles (with ID generation)
  - Manage / edit / delete items
  - Ownership transfer with full history preservation
  - Import / export `items.json`
  - Generate full deployment ZIP (items.json + all product HTML pages + manifest + README)
  - Data persisted in browser localStorage until you export

- **Data**
  - `items.json` as the single source of truth
  - Three demo products included (AVG-001-0001 to 0003)
  - Easy to remove demo data before launch

### File Structure

```
/
├── index.html
├── about.html
├── items.html
├── verify.html
├── contact.html
├── styles.css
├── header.js
├── footer.js
├── items.json
├── robots.txt
├── sitemap.xml
├── admin/
│   ├── index.html
│   ├── admin.css
│   └── admin.js
├── products/
│   ├── AVG-001-0001.html
│   ├── AVG-001-0002.html
│   └── AVG-001-0003.html
└── Images/
    ├── logo.webp          (already present)
    ├── favicon.webp       (add your favicon)
    └── products/          (add product photos here)
```

### How to Use the Admin

1. Open `/admin/index.html` in a browser (or after deploying, visit your site/admin/).
2. Add, edit, transfer ownership as needed. Changes stay in localStorage.
3. Go to **Export / Publish** → **Generate Deployment ZIP**.
4. Download the ZIP, extract it.
5. Replace `items.json` and the `products/*.html` files in this repository.
6. Commit & push. GitHub Pages will update.

### Logo & Favicon

- Place `logo.webp` and `favicon.webp` in the `Images/` folder (already has logo).
- Product photos go in `Images/products/` or `images/products/` matching the paths in `items.json`.

### Next Steps for You

1. Add your real product photographs.
2. Add favicon.webp.
3. Remove or replace the three demo items before public launch.
4. Enable GitHub Pages on this repository (Settings → Pages → Deploy from main branch).

Built as a complete, production-ready static system — no backend required.
