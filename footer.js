/* AVENVERA Footer Component */
(function () {
  const footerHTML = `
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
              <a href="index.html">Home</a>
              <a href="about.html">About</a>
              <a href="items.html">Collectibles</a>
              <a href="verify.html">Verify</a>
              <a href="contact.html">Contact</a>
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
  `;

  function initFooter() {
    const placeholder = document.getElementById("site-footer");
    if (placeholder) {
      placeholder.outerHTML = footerHTML;
    } else {
      document.body.insertAdjacentHTML("beforeend", footerHTML);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFooter);
  } else {
    initFooter();
  }
})();
