/* AVENVERA Header Component */
(function () {
  const headerHTML = `
    <header class="site-header">
      <div class="header-inner">
        <a href="index.html" class="logo" aria-label="AVENVERA Home">
          <img src="Images/logo.webp" alt="AVENVERA" width="120" height="36" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';">
          <span class="logo-text" style="display:none;">AVENVERA</span>
        </a>
        <button class="nav-toggle" aria-label="Toggle navigation" aria-expanded="false">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <nav class="nav" role="navigation">
          <a href="index.html" data-page="home">Home</a>
          <a href="about.html" data-page="about">About</a>
          <a href="items.html" data-page="items">Collectibles</a>
          <a href="verify.html" data-page="verify">Verify</a>
          <a href="contact.html" data-page="contact">Contact</a>
        </nav>
      </div>
    </header>
  `;

  function initHeader() {
    const placeholder = document.getElementById("site-header");
    if (placeholder) {
      placeholder.outerHTML = headerHTML;
    } else {
      document.body.insertAdjacentHTML("afterbegin", headerHTML);
    }

    // Active page highlighting
    const path = window.location.pathname;
    const page = path.split("/").pop() || "index.html";
    const map = {
      "index.html": "home",
      "": "home",
      "about.html": "about",
      "items.html": "items",
      "verify.html": "verify",
      "contact.html": "contact"
    };
    const current = map[page] || "";
    document.querySelectorAll(".nav a").forEach((link) => {
      if (link.dataset.page === current) {
        link.classList.add("active");
      }
    });

    // Mobile toggle
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.querySelector(".nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("open");
        toggle.classList.toggle("open", open);
        toggle.setAttribute("aria-expanded", open);
      });

      // Close on link click (mobile)
      nav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          nav.classList.remove("open");
          toggle.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHeader);
  } else {
    initHeader();
  }
})();
