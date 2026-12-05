/**
 * Product page HTML generator (used by admin dashboard and for initial samples)
 * This is a Node-friendly template; the admin uses an equivalent browser version.
 */

function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function statusClass(status) {
  const s = (status || "").toLowerCase();
  if (s.includes("verified")) return "status-verified";
  if (s.includes("review")) return "status-review";
  if (s.includes("broken") || s.includes("seal")) return "status-broken";
  return "status-available";
}

function generateProductPage(item) {
  const history = (item.ownershipHistory || []).map(h => `
    <div class="timeline-item">
      <div class="timeline-dot"></div>
      <div class="timeline-type">${escapeHtml(h.type || "Record")}</div>
      <div class="timeline-owner">${escapeHtml(h.owner || "—")}</div>
      <div class="timeline-date">${escapeHtml(h.date || "")}${h.note ? " · " + escapeHtml(h.note) : ""}</div>
    </div>
  `).join("");

  const specs = [
    ["Material", item.material],
    ["Weight", item.weight],
    ["Dimensions", item.dimensions],
    ["Colour", item.colour],
    ["Origin", item.origin],
    ["Collection", item.collection],
    ["Category", item.category],
    ["Registration Date", item.registrationDate],
    ["Product Status", item.productStatus],
    ["Seal Status", item.sealStatus]
  ].filter(([, v]) => v);

  const specsHtml = specs.map(([label, value]) => `
    <div class="spec-item">
      <span class="spec-label">${escapeHtml(label)}</span>
      <span class="spec-value">${escapeHtml(value)}</span>
    </div>
  `).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(item.name)} — ${escapeHtml(item.id)} | AVENVERA</title>
  <meta name="description" content="${escapeHtml(item.description || item.name + ' — AVENVERA registered collectible ' + item.id)}">
  <meta property="og:title" content="${escapeHtml(item.name)} — ${escapeHtml(item.id)}">
  <meta property="og:description" content="${escapeHtml(item.description || '')}">
  <meta property="og:type" content="website">
  <link rel="icon" type="image/webp" href="../images/favicon.webp">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>
</head>
<body>
  <div class="certificate-banner">AVENVERA Registered Collectible · <span>Digital Verification Record</span></div>
  <div id="site-header"></div>

  <section class="section">
    <div class="container">
      <div class="product-hero">
        <div class="product-image-wrap">
          ${item.image
            ? `<img src="../${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" onerror="this.parentElement.innerHTML='<div class=\\'placeholder\\'>${escapeHtml(item.id)}</div>'">`
            : `<div class="placeholder">${escapeHtml(item.id)}</div>`}
        </div>
        <div class="product-info">
          <div class="product-card-collection">${escapeHtml(item.collection || "AVENVERA")}</div>
          <h1>${escapeHtml(item.name)}</h1>
          <div class="product-id-large">${escapeHtml(item.id)}</div>
          <p style="color: var(--color-mid); margin-bottom: 1.5rem;">${escapeHtml(item.description || "")}</p>

          <div class="product-specs">
            ${specsHtml}
          </div>

          <div class="verification-panel">
            <div class="verification-status">
              <span class="status-badge ${statusClass(item.verificationStatus)}">${escapeHtml(item.verificationStatus || "Registered")}</span>
              ${item.sealStatus ? `<span class="status-badge ${item.sealStatus.toLowerCase().includes('intact') ? 'status-verified' : 'status-broken'}">Seal: ${escapeHtml(item.sealStatus)}</span>` : ""}
            </div>
            <p class="text-small text-muted" style="margin-bottom: 1.25rem;">This page is the permanent public registration record for this collectible. A QR code link to this page does not by itself prove physical authenticity; it provides access to the documented record.</p>
            <div class="qr-wrap">
              <div id="qrcode"></div>
              <span class="text-small text-muted">Scan to open this verification record</span>
            </div>
          </div>
        </div>
      </div>

      <div class="ownership-timeline">
        <h2 style="margin-bottom: 1.5rem;">Ownership History</h2>
        <div class="timeline">
          ${history || '<p class="text-muted">No ownership history recorded yet.</p>'}
        </div>
        <p class="text-small text-muted mt-2">Current registered owner: <strong>${escapeHtml(item.currentOwner || "—")}</strong>${item.ownershipDate ? " (since " + escapeHtml(item.ownershipDate) + ")" : ""}</p>
      </div>

      <div class="mt-3 text-center">
        <a href="../items.html" class="btn btn-secondary">Back to Collection</a>
        <a href="../verify.html" class="btn btn-primary" style="margin-left: 0.75rem;">Verify Another Item</a>
      </div>
    </div>
  </section>

  <div id="site-footer"></div>
  <script>
    // Adjust header/footer paths for products/ subdirectory
    (function() {
      const headerScript = document.createElement("script");
      headerScript.textContent = \`
        (function () {
          const headerHTML = \\\`
            <header class="site-header">
              <div class="header-inner">
                <a href="../index.html" class="logo" aria-label="AVENVERA Home">
                  <img src="../images/logo.webp" alt="AVENVERA" width="120" height="36" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';">
                  <span class="logo-text" style="display:none;">AVENVERA</span>
                </a>
                <button class="nav-toggle" aria-label="Toggle navigation" aria-expanded="false">
                  <span></span><span></span><span></span>
                </button>
                <nav class="nav" role="navigation">
                  <a href="../index.html">Home</a>
                  <a href="../about.html">About</a>
                  <a href="../items.html">Collectibles</a>
                  <a href="../verify.html">Verify</a>
                  <a href="../contact.html">Contact</a>
                </nav>
              </div>
            </header>
          \\\`;
          const placeholder = document.getElementById("site-header");
          if (placeholder) placeholder.outerHTML = headerHTML;
          const toggle = document.querySelector(".nav-toggle");
          const nav = document.querySelector(".nav");
          if (toggle && nav) {
            toggle.addEventListener("click", () => {
              const open = nav.classList.toggle("open");
              toggle.classList.toggle("open", open);
            });
          }
        })();
      \`;
      document.body.appendChild(headerScript);

      const footerScript = document.createElement("script");
      footerScript.textContent = \`
        (function () {
          const footerHTML = \\\`
            <footer class="site-footer">
              <div class="container">
                <div class="footer-grid">
                  <div class="footer-brand">
                    <div class="logo-text">AVENVERA</div>
                    <p>A Marketplace for Unique Collectibles &amp; Creations</p>
                    <p class="footer-tagline">Own Something Unique.</p>
                  </div>
                  <div>
                    <div class="footer-heading">Quick Links</div>
                    <div class="footer-links">
                      <a href="../index.html">Home</a>
                      <a href="../about.html">About</a>
                      <a href="../items.html">Collectibles</a>
                      <a href="../verify.html">Verify</a>
                      <a href="../contact.html">Contact</a>
                    </div>
                  </div>
                  <div>
                    <div class="footer-heading">Contact</div>
                    <div class="footer-contact">
                      <a href="mailto:info@avenvera.com">info@avenvera.com</a>
                      <a href="https://wa.me/923224217059" target="_blank" rel="noopener noreferrer">WhatsApp: +92 322 4217059</a>
                    </div>
                  </div>
                  <div>
                    <div class="footer-heading">Follow</div>
                    <div class="social-links">
                      <a href="https://www.facebook.com/theavenvera" target="_blank" rel="noopener noreferrer">Facebook</a>
                      <a href="https://www.instagram.com/avenvera/" target="_blank" rel="noopener noreferrer">Instagram</a>
                      <a href="https://www.youtube.com/@Avenvera" target="_blank" rel="noopener noreferrer">YouTube</a>
                    </div>
                  </div>
                </div>
                <div class="footer-bottom">
                  <span>&copy; 2026 AVENVERA. All Rights Reserved.</span>
                  <span>Registered Collectibles Registry</span>
                </div>
              </div>
            </footer>
          \\\`;
          const placeholder = document.getElementById("site-footer");
          if (placeholder) placeholder.outerHTML = footerHTML;
        })();
      \`;
      document.body.appendChild(footerScript);
    })();
  </script>
  <script>
    // Generate QR code pointing to this page
    document.addEventListener("DOMContentLoaded", function() {
      const url = window.location.href.split("?")[0];
      if (typeof QRCode !== "undefined") {
        new QRCode(document.getElementById("qrcode"), {
          text: url,
          width: 140,
          height: 140,
          colorDark: "#1a1a1a",
          colorLight: "#faf8f4",
          correctLevel: QRCode.CorrectLevel.M
        });
      }
    });
  </script>
</body>
</html>`;
}

// For Node usage if needed
if (typeof module !== "undefined") {
  module.exports = { generateProductPage };
}
