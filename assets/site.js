(() => {
  const base = document.documentElement.dataset.base || "";

  const loadFragment = async (targetId, path) => {
    const target = document.getElementById(targetId);
    if (!target) return;
    try {
      const response = await fetch(`${base}${path}`, { credentials: "same-origin" });
      if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
      target.innerHTML = await response.text();
      if (base) {
        target.querySelectorAll("a[href]").forEach((anchor) => {
          const href = anchor.getAttribute("href");
          if (
            href &&
            !href.startsWith("http") &&
            !href.startsWith("mailto:") &&
            !href.startsWith("tel:") &&
            !href.startsWith("#") &&
            !href.startsWith("../") &&
            !href.startsWith("/")
          ) {
            anchor.setAttribute("href", `${base}${href}`);
          }
        });
      }
      return target;
    } catch (error) {
      console.error(error);
      return null;
    }
  };

  const setActiveLink = () => {
    const path = location.pathname;
    const current = path.includes("/products/") ? "products.html" : path.split("/").pop() || "index.html";
    document.querySelectorAll(".primary-nav a").forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (href === current || href.endsWith(`/${current}`)) {
        link.setAttribute("aria-current", "page");
      }
    });
  };

  const setupMenu = () => {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".primary-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
      document.body.classList.toggle("menu-open", !expanded);
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        document.body.classList.remove("menu-open");
      }
    });
  };

  const setupProductSearch = () => {
    const searchInput = document.getElementById("product-search");
    const grid = document.getElementById("products-grid");
    const emptyState = document.getElementById("product-empty");
    if (!searchInput || !grid) return;

    const cards = Array.from(grid.querySelectorAll(".product-card"));
    const filterProducts = () => {
      const query = searchInput.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const haystack = `${card.dataset.search || ""} ${card.textContent || ""}`.toLowerCase();
        const match = !query || haystack.includes(query);
        card.hidden = !match;
        if (match) visible += 1;
      });
      if (emptyState) emptyState.hidden = visible > 0;
    };

    searchInput.addEventListener("input", filterProducts);
  };

  const setSiteIcon = () => {
    let icon = document.querySelector('link[rel="icon"]');
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = "/official-nextgen-web-apps-website/assets/favicon.svg?v=20261115svg3";
    icon.type = "image/svg+xml";
    icon.sizes = "any";
  };

  setSiteIcon();

  Promise.all([
    loadFragment("site-header", "src/components/header.html"),
    loadFragment("site-footer", "src/components/footer.html")
  ]).then(() => {
    setActiveLink();
    setupMenu();
    setupProductSearch();
    document.querySelectorAll("[data-current-year]").forEach((node) => {
      node.textContent = String(new Date().getFullYear());
    });
  });
})();
