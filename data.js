/* AVENVERA shared data layer
   Loads items.json, then overlays any local admin changes from localStorage
   so products added in Admin appear immediately on the public pages (same browser).
*/
(function (global) {
  const STORAGE_KEY = "avenvera_items";

  function resolveImage(item) {
    if (!item) return "";
    // Prefer base64 stored by admin when the file is not yet on the server
    try {
      const stored = localStorage.getItem("avenvera_img_" + item.id);
      if (stored && stored.indexOf("data:") === 0) return stored;
    } catch (e) {}
    return item.image || "";
  }

  async function loadItems() {
    let remote = [];
    try {
      const res = await fetch("items.json", { cache: "no-store" });
      if (res.ok) remote = await res.json();
    } catch (e) {
      remote = [];
    }
    if (!Array.isArray(remote)) remote = [];

    let local = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) local = JSON.parse(raw);
    } catch (e) {
      local = null;
    }

    // If admin has local data, prefer it (includes newly added products)
    if (Array.isArray(local) && local.length > 0) {
      return local;
    }
    return remote;
  }

  global.AvenveraData = {
    loadItems,
    resolveImage,
    STORAGE_KEY
  };
})(typeof window !== "undefined" ? window : this);
