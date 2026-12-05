/* AVENVERA Admin Dashboard Logic */
(function () {
  const STORAGE_KEY = "avenvera_items";
  const DELETED_KEY = "avenvera_deleted_ids";
  let items = [];
  let deletedIds = [];

  // ---------- Data ----------
  async function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        items = JSON.parse(stored);
      } catch {
        items = [];
      }
    } else {
      try {
        const res = await fetch("../items.json");
        items = await res.json();
        saveLocal();
      } catch {
        items = [];
      }
    }
    deletedIds = JSON.parse(localStorage.getItem(DELETED_KEY) || "[]");
    renderAll();
  }

  function saveLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    localStorage.setItem(DELETED_KEY, JSON.stringify(deletedIds));
  }

  // ---------- Navigation ----------
  document.querySelectorAll(".admin-nav a[data-view]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const view = link.dataset.view;
      document.querySelectorAll(".admin-nav a").forEach((a) => a.classList.remove("active"));
      link.classList.add("active");
      document.querySelectorAll(".view").forEach((v) => v.classList.add("hidden"));
      document.getElementById("view-" + view).classList.remove("hidden");
      if (view === "manage") renderManage();
      if (view === "transfer") populateTransferSelect();
      if (view === "overview") renderOverview();
    });
  });

  // ---------- Overview ----------
  function renderOverview() {
    const total = items.length;
    const published = items.filter((i) => i.published !== false).length;
    const available = items.filter((i) => i.productStatus === "Available").length;
    const sold = items.filter((i) => i.productStatus === "Sold").length;
    const review = items.filter((i) => (i.verificationStatus || "").includes("Review") || i.productStatus === "Under Review").length;
    const collections = new Set(items.map((i) => i.collection).filter(Boolean)).size;

    document.getElementById("stats-grid").innerHTML = `
      <div class="stat-card"><div class="label">Total Registered</div><div class="value">${total}</div></div>
      <div class="stat-card"><div class="label">Published</div><div class="value gold">${published}</div></div>
      <div class="stat-card"><div class="label">Available</div><div class="value">${available}</div></div>
      <div class="stat-card"><div class="label">Sold</div><div class="value">${sold}</div></div>
      <div class="stat-card"><div class="label">Under Review</div><div class="value">${review}</div></div>
      <div class="stat-card"><div class="label">Collections</div><div class="value">${collections}</div></div>
    `;

    const recent = [...items].sort((a, b) => (b.registrationDate || "").localeCompare(a.registrationDate || "")).slice(0, 5);
    document.getElementById("recent-list").innerHTML = recent.length
      ? `<table><thead><tr><th>ID</th><th>Name</th><th>Owner</th><th>Status</th></tr></thead><tbody>
          ${recent.map((i) => `<tr><td class="text-mono">${esc(i.id)}</td><td>${esc(i.name)}</td><td>${esc(i.currentOwner)}</td><td>${esc(i.productStatus)}</td></tr>`).join("")}
        </tbody></table>`
      : "<p style='color:#6b6b6b'>No items yet.</p>";
  }

  // ---------- Add Item ----------
  const today = new Date().toISOString().slice(0, 10);
  document.getElementById("add-reg-date").value = today;
  document.getElementById("add-own-date").value = today;
  document.getElementById("transfer-date").value = today;

  // Suggest next ID
  function suggestNextId() {
    const nums = items
      .map((i) => {
        const m = (i.id || "").match(/AVG-(\d+)-(\d+)/i);
        return m ? { col: parseInt(m[1], 10), num: parseInt(m[2], 10) } : null;
      })
      .filter(Boolean);
    if (nums.length === 0) return "AVG-001-0001";
    const maxCol = Math.max(...nums.map((n) => n.col));
    const sameCol = nums.filter((n) => n.col === maxCol);
    const maxNum = Math.max(...sameCol.map((n) => n.num));
    return `AVG-${String(maxCol).padStart(3, "0")}-${String(maxNum + 1).padStart(4, "0")}`;
  }
  document.getElementById("add-id").value = suggestNextId();

  document.getElementById("add-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = (fd.get("id") || "").trim().toUpperCase();
    if (!id) return alert("Item ID is required.");
    if (items.some((i) => i.id.toUpperCase() === id)) {
      return alert("An item with this ID already exists. Choose a different ID.");
    }
    if (deletedIds.includes(id)) {
      return alert("This ID was previously used and deleted. Please choose a new ID.");
    }

    const imageFile = document.getElementById("add-image").files[0];
    let imagePath = `images/products/${id}.webp`;
    if (imageFile) {
      const ext = imageFile.name.split(".").pop().toLowerCase();
      imagePath = `images/products/${id}.${ext === "jpg" ? "jpg" : ext === "png" ? "png" : "webp"}`;
      // Store base64 for later inclusion in ZIP if needed
      const reader = new FileReader();
      reader.onload = () => {
        localStorage.setItem("avenvera_img_" + id, reader.result);
      };
      reader.readAsDataURL(imageFile);
    }

    const item = {
      id,
      name: fd.get("name"),
      collection: fd.get("collection") || "The First 100",
      collectionNumber: fd.get("collectionNumber") || "001",
      itemNumber: fd.get("itemNumber") || id.split("-").pop(),
      category: fd.get("category") || "Natural Gemstones",
      description: fd.get("description") || "",
      image: imagePath,
      material: fd.get("material") || "",
      weight: fd.get("weight") || "",
      dimensions: fd.get("dimensions") || "",
      colour: fd.get("colour") || "",
      origin: fd.get("origin") || "",
      initialPrice: parseFloat(fd.get("initialPrice")) || 0,
      registrationDate: fd.get("registrationDate") || today,
      currentOwner: fd.get("currentOwner") || "AVENVERA",
      ownershipDate: fd.get("ownershipDate") || today,
      verificationStatus: fd.get("verificationStatus") || "Verified",
      sealStatus: fd.get("sealStatus") || "Intact",
      productStatus: fd.get("productStatus") || "Available",
      published: fd.get("published") === "true",
      ownershipHistory: [
        {
          owner: "AVENVERA",
          date: fd.get("registrationDate") || today,
          type: "Initial Registration",
          note: "Registered into the AVENVERA collectibles registry."
        }
      ]
    };

    if (item.currentOwner && item.currentOwner !== "AVENVERA") {
      item.ownershipHistory.push({
        owner: item.currentOwner,
        date: item.ownershipDate,
        type: "Initial Ownership",
        note: ""
      });
    }

    items.push(item);
    saveLocal();
    alert("Item added successfully. Remember to export and deploy when ready.");
    e.target.reset();
    document.getElementById("add-reg-date").value = today;
    document.getElementById("add-own-date").value = today;
    document.getElementById("add-id").value = suggestNextId();
    renderAll();
  });

  // ---------- Manage ----------
  function renderManage() {
    const q = (document.getElementById("manage-search").value || "").toLowerCase();
    const list = items.filter(
      (i) =>
        !q ||
        (i.id || "").toLowerCase().includes(q) ||
        (i.name || "").toLowerCase().includes(q)
    );
    const tbody = document.getElementById("manage-tbody");
    tbody.innerHTML = list
      .map(
        (i) => `
      <tr>
        <td>${i.image ? `<img src="../${esc(i.image)}" alt="" onerror="this.style.display='none'">` : ""}</td>
        <td style="font-family:monospace;font-size:0.8rem">${esc(i.id)}</td>
        <td>${esc(i.name)}</td>
        <td>${esc(i.collection)}</td>
        <td>${esc(i.currentOwner)}</td>
        <td><span class="badge badge-${statusBadge(i)}">${esc(i.productStatus || i.verificationStatus)}</span></td>
        <td class="actions">
          <button class="btn btn-sm btn-outline" data-action="view" data-id="${esc(i.id)}">View</button>
          <button class="btn btn-sm" data-action="edit" data-id="${esc(i.id)}">Edit</button>
          <button class="btn btn-sm btn-outline" data-action="transfer" data-id="${esc(i.id)}">Owner</button>
          <button class="btn btn-sm btn-danger" data-action="delete" data-id="${esc(i.id)}">Delete</button>
        </td>
      </tr>`
      )
      .join("");
  }

  document.getElementById("manage-search").addEventListener("input", renderManage);

  document.getElementById("manage-tbody").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if (action === "view") {
      window.open("../products/" + id + ".html", "_blank");
    } else if (action === "edit") {
      openEditModal(id);
    } else if (action === "transfer") {
      document.querySelector('[data-view="transfer"]').click();
      document.getElementById("transfer-item").value = id;
      document.getElementById("transfer-item").dispatchEvent(new Event("change"));
    } else if (action === "delete") {
      if (confirm(`Permanently remove ${id} from the registry?\n\nThis cannot be undone. The ID will not be reusable.`)) {
        items = items.filter((i) => i.id !== id);
        if (!deletedIds.includes(id)) deletedIds.push(id);
        saveLocal();
        renderAll();
      }
    }
  });

  // ---------- Edit Modal ----------
  function openEditModal(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const form = document.getElementById("edit-form");
    form.originalId.value = item.id;
    form.id.value = item.id;
    form.name.value = item.name || "";
    form.collection.value = item.collection || "";
    form.category.value = item.category || "";
    form.description.value = item.description || "";
    form.material.value = item.material || "";
    form.weight.value = item.weight || "";
    form.dimensions.value = item.dimensions || "";
    form.colour.value = item.colour || "";
    form.origin.value = item.origin || "";
    form.currentOwner.value = item.currentOwner || "";
    form.verificationStatus.value = item.verificationStatus || "Verified";
    form.productStatus.value = item.productStatus || "Available";
    form.sealStatus.value = item.sealStatus || "Intact";
    form.published.value = item.published !== false ? "true" : "false";
    document.getElementById("edit-modal").classList.remove("hidden");
  }

  document.getElementById("edit-cancel").addEventListener("click", () => {
    document.getElementById("edit-modal").classList.add("hidden");
  });

  document.getElementById("edit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const originalId = fd.get("originalId");
    const newId = (fd.get("id") || "").trim().toUpperCase();
    const idx = items.findIndex((i) => i.id === originalId);
    if (idx === -1) return;

    if (newId !== originalId && items.some((i) => i.id === newId)) {
      return alert("Another item already uses this ID.");
    }

    const item = items[idx];
    item.id = newId;
    item.name = fd.get("name");
    item.collection = fd.get("collection");
    item.category = fd.get("category");
    item.description = fd.get("description");
    item.material = fd.get("material");
    item.weight = fd.get("weight");
    item.dimensions = fd.get("dimensions");
    item.colour = fd.get("colour");
    item.origin = fd.get("origin");
    item.currentOwner = fd.get("currentOwner");
    item.verificationStatus = fd.get("verificationStatus");
    item.productStatus = fd.get("productStatus");
    item.sealStatus = fd.get("sealStatus");
    item.published = fd.get("published") === "true";
    if (newId !== originalId) {
      item.image = `images/products/${newId}.webp`;
    }
    saveLocal();
    document.getElementById("edit-modal").classList.add("hidden");
    renderAll();
  });

  // ---------- Ownership Transfer ----------
  function populateTransferSelect() {
    const sel = document.getElementById("transfer-item");
    sel.innerHTML =
      '<option value="">— Choose collectible —</option>' +
      items.map((i) => `<option value="${esc(i.id)}">${esc(i.id)} — ${esc(i.name)}</option>`).join("");
  }

  document.getElementById("transfer-item").addEventListener("change", (e) => {
    const id = e.target.value;
    const box = document.getElementById("transfer-current");
    if (!id) {
      box.classList.add("hidden");
      return;
    }
    const item = items.find((i) => i.id === id);
    if (!item) return;
    box.classList.remove("hidden");
    box.innerHTML = `<strong>Current owner:</strong> ${esc(item.currentOwner || "—")}
      ${item.ownershipDate ? ` (since ${esc(item.ownershipDate)})` : ""}
      <br><strong>Status:</strong> ${esc(item.productStatus || "—")}`;
  });

  document.getElementById("transfer-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const id = fd.get("itemId");
    const newOwner = (fd.get("newOwner") || "").trim();
    const date = fd.get("transferDate") || today;
    const note = fd.get("note") || "";
    const newStatus = fd.get("newStatus");

    const item = items.find((i) => i.id === id);
    if (!item || !newOwner) return;

    // Preserve history
    if (!item.ownershipHistory) item.ownershipHistory = [];
    item.ownershipHistory.push({
      owner: newOwner,
      date,
      type: "Ownership Transfer",
      note
    });
    item.currentOwner = newOwner;
    item.ownershipDate = date;
    if (newStatus) item.productStatus = newStatus;

    saveLocal();
    alert(`Ownership of ${id} transferred to ${newOwner}.`);
    e.target.reset();
    document.getElementById("transfer-date").value = today;
    document.getElementById("transfer-current").classList.add("hidden");
    renderAll();
  });

  // ---------- Export ----------
  document.getElementById("btn-export-json").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    saveAs(blob, "items.json");
  });

  document.getElementById("btn-import-json").addEventListener("click", () => {
    document.getElementById("import-file").click();
  });

  document.getElementById("import-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data)) throw new Error("Expected an array");
        items = data;
        saveLocal();
        alert("Imported " + items.length + " items.");
        renderAll();
      } catch (err) {
        alert("Invalid JSON file.");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("btn-reset-demo").addEventListener("click", async () => {
    if (!confirm("Reset all data to the original demo products? Local changes will be lost.")) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DELETED_KEY);
    // clear stored images
    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith("avenvera_img_")) localStorage.removeItem(k);
    });
    await loadData();
  });

  document.getElementById("btn-reload").addEventListener("click", () => loadData());

  // ---------- Generate Product HTML (browser version) ----------
  function escapeHtml(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function generateProductHTML(item) {
    const history = (item.ownershipHistory || [])
      .map(
        (h) => `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-type">${escapeHtml(h.type || "Record")}</div>
        <div class="timeline-owner">${escapeHtml(h.owner || "—")}</div>
        <div class="timeline-date">${escapeHtml(h.date || "")}${h.note ? " · " + escapeHtml(h.note) : ""}</div>
      </div>`
      )
      .join("");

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

    const specsHtml = specs
      .map(
        ([label, value]) => `
      <div class="spec-item">
        <span class="spec-label">${escapeHtml(label)}</span>
        <span class="spec-value">${escapeHtml(value)}</span>
      </div>`
      )
      .join("");

    function statusClass(status) {
      const s = (status || "").toLowerCase();
      if (s.includes("verified")) return "status-verified";
      if (s.includes("review")) return "status-review";
      if (s.includes("broken")) return "status-broken";
      return "status-available";
    }

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(item.name)} — ${escapeHtml(item.id)} | AVENVERA</title>
  <meta name="description" content="${escapeHtml(item.description || item.name + " — AVENVERA registered collectible " + item.id)}">
  <link rel="icon" type="image/webp" href="../images/favicon.webp">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../styles.css">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"><\/script>
</head>
<body>
  <div class="certificate-banner">AVENVERA Registered Collectible · <span>Digital Verification Record</span></div>
  <div id="site-header"></div>
  <section class="section">
    <div class="container">
      <div class="product-hero">
        <div class="product-image-wrap">
          ${item.image ? `<img src="../${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" onerror="this.parentElement.innerHTML='<div class=\\'placeholder\\'>${escapeHtml(item.id)}</div>'">` : `<div class="placeholder">${escapeHtml(item.id)}</div>`}
        </div>
        <div class="product-info">
          <div class="product-card-collection">${escapeHtml(item.collection || "AVENVERA")}</div>
          <h1>${escapeHtml(item.name)}</h1>
          <div class="product-id-large">${escapeHtml(item.id)}</div>
          <p style="color:var(--color-mid);margin-bottom:1.5rem">${escapeHtml(item.description || "")}</p>
          <div class="product-specs">${specsHtml}</div>
          <div class="verification-panel">
            <div class="verification-status">
              <span class="status-badge ${statusClass(item.verificationStatus)}">${escapeHtml(item.verificationStatus || "Registered")}</span>
              ${item.sealStatus ? `<span class="status-badge ${item.sealStatus.toLowerCase().includes("intact") ? "status-verified" : "status-broken"}">Seal: ${escapeHtml(item.sealStatus)}</span>` : ""}
            </div>
            <p class="text-small text-muted" style="margin-bottom:1.25rem">This page is the permanent public registration record for this collectible. A QR code link to this page does not by itself prove physical authenticity; it provides access to the documented record.</p>
            <div class="qr-wrap"><div id="qrcode"></div><span class="text-small text-muted">Scan to open this verification record</span></div>
          </div>
        </div>
      </div>
      <div class="ownership-timeline">
        <h2 style="margin-bottom:1.5rem">Ownership History</h2>
        <div class="timeline">${history || '<p class="text-muted">No ownership history recorded yet.</p>'}</div>
        <p class="text-small text-muted mt-2">Current registered owner: <strong>${escapeHtml(item.currentOwner || "—")}</strong>${item.ownershipDate ? " (since " + escapeHtml(item.ownershipDate) + ")" : ""}</p>
      </div>
      <div class="mt-3 text-center">
        <a href="../items.html" class="btn btn-secondary">Back to Collection</a>
        <a href="../verify.html" class="btn btn-primary" style="margin-left:0.75rem">Verify Another Item</a>
      </div>
    </div>
  </section>
  <div id="site-footer"></div>
  <script>
    (function(){
      const h = document.getElementById("site-header");
      if(h) h.outerHTML = '<header class="site-header"><div class="header-inner"><a href="../index.html" class="logo"><img src="../images/logo.webp" alt="AVENVERA" width="120" height="36" onerror="this.style.display=\\'none\\'"><span class="logo-text" style="display:none">AVENVERA</span></a><button class="nav-toggle" aria-label="Menu"><span></span><span></span><span></span></button><nav class="nav"><a href="../index.html">Home</a><a href="../about.html">About</a><a href="../items.html">Collectibles</a><a href="../verify.html">Verify</a><a href="../contact.html">Contact</a></nav></div></header>';
      const t = document.querySelector(".nav-toggle"); const n = document.querySelector(".nav");
      if(t&&n) t.addEventListener("click",()=>{n.classList.toggle("open");t.classList.toggle("open");});
      const f = document.getElementById("site-footer");
      if(f) f.outerHTML = '<footer class="site-footer"><div class="container"><div class="footer-grid"><div class="footer-brand"><div class="logo-text">AVENVERA</div><p>A Marketplace for Unique Collectibles &amp; Creations</p><p class="footer-tagline">Own Something Unique.</p></div><div><div class="footer-heading">Quick Links</div><div class="footer-links"><a href="../index.html">Home</a><a href="../about.html">About</a><a href="../items.html">Collectibles</a><a href="../verify.html">Verify</a><a href="../contact.html">Contact</a></div></div><div><div class="footer-heading">Contact</div><div class="footer-contact"><a href="mailto:info@avenvera.com">info@avenvera.com</a><a href="https://wa.me/923224217059" target="_blank" rel="noopener">WhatsApp: +92 322 4217059</a></div></div><div><div class="footer-heading">Follow</div><div class="social-links"><a href="https://www.facebook.com/theavenvera" target="_blank" rel="noopener">Facebook</a><a href="https://www.instagram.com/avenvera/" target="_blank" rel="noopener">Instagram</a><a href="https://www.youtube.com/@Avenvera" target="_blank" rel="noopener">YouTube</a></div></div></div><div class="footer-bottom"><span>&copy; 2026 AVENVERA. All Rights Reserved.</span><span>Registered Collectibles Registry</span></div></div></footer>';
    })();
    document.addEventListener("DOMContentLoaded",function(){
      if(typeof QRCode!=="undefined"){
        new QRCode(document.getElementById("qrcode"),{text:window.location.href.split("?")[0],width:140,height:140,colorDark:"#1a1a1a",colorLight:"#faf8f4",correctLevel:QRCode.CorrectLevel.M});
      }
    });
  <\/script>
</body>
</html>`;
  }

  // ---------- ZIP Generation ----------
  document.getElementById("btn-generate-zip").addEventListener("click", async () => {
    const status = document.getElementById("export-status");
    status.textContent = "Generating package…";

    try {
      const zip = new JSZip();
      const root = zip.folder("avenvera-deploy");

      // items.json
      root.file("items.json", JSON.stringify(items, null, 2));

      // Product pages
      const productsFolder = root.folder("products");
      items.forEach((item) => {
        productsFolder.file(item.id + ".html", generateProductHTML(item));
      });

      // Manifest of deleted pages
      const manifest = {
        generatedAt: new Date().toISOString(),
        totalItems: items.length,
        publishedItems: items.filter((i) => i.published !== false).length,
        deletedIds: deletedIds,
        instructions: [
          "1. Replace items.json in the repository root with the one in this package.",
          "2. Copy all files from the products/ folder into the repository products/ folder (overwrite existing).",
          "3. Delete any product HTML files listed in deletedIds from the products/ folder.",
          "4. Commit and push to GitHub. GitHub Pages will update automatically."
        ]
      };
      root.file("DEPLOY-MANIFEST.json", JSON.stringify(manifest, null, 2));

      const readme = `# AVENVERA Deployment Package

Generated: ${new Date().toISOString()}

## How to deploy

1. Download and unzip this package.
2. In your GitHub repository (avenvera/collector or your Pages repo):
   - Replace \`items.json\` with the version from this package.
   - Copy every file inside the \`products/\` folder into the repository's \`products/\` folder.
   - Delete any of these obsolete product pages if they exist:
${deletedIds.map((id) => `     - products/${id}.html`).join("\n") || "     (none)"}
3. Commit the changes and push to the branch that GitHub Pages uses (usually \`main\`).
4. Wait a minute for GitHub Pages to rebuild.

## Notes

- Product images must be uploaded separately into \`images/products/\` using the filenames referenced in items.json.
- The admin dashboard itself does not need to be publicly deployed if you prefer to keep it private; only the public pages and items.json are required for the live site.
- Never commit private customer contact details into public JSON or HTML files.
`;
      root.file("DEPLOY-README.md", readme);

      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(blob, "avenvera-deploy-" + new Date().toISOString().slice(0, 10) + ".zip");
      status.innerHTML = `<span style="color:#2d5a3d">Deployment ZIP downloaded successfully.</span> Extract it and follow the DEPLOY-README.md instructions to update your GitHub repository.`;
    } catch (err) {
      console.error(err);
      status.innerHTML = `<span style="color:#6b3a3a">Error generating ZIP: ${err.message}</span>`;
    }
  });

  // ---------- Helpers ----------
  function esc(s) {
    return escapeHtml(s);
  }

  function statusBadge(item) {
    const s = (item.productStatus || item.verificationStatus || "").toLowerCase();
    if (s.includes("verified") || s === "available") return "available";
    if (s.includes("sold")) return "sold";
    if (s.includes("review")) return "review";
    return "verified";
  }

  function renderAll() {
    renderOverview();
    renderManage();
    populateTransferSelect();
  }

  // Init
  loadData();
})();
