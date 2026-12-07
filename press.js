// 1997–98 Western Michigan Broncos — Press Box Archive Page Logic

(function () {
  "use strict";

  const DATA = window.BRONCO_DATA;
  if (!DATA || !Array.isArray(DATA.pressArchives)) return;

  const items = DATA.pressArchives;
  const grid = document.getElementById("press-archives-grid");
  const filterButtons = Array.from(document.querySelectorAll("#press-filters .filter-pill"));
  const filterSummary = document.getElementById("press-filter-summary");
  const scrollProgressFill = document.getElementById("scroll-progress-fill");
  const printBtn = document.getElementById("press-print-btn");

  const FILTERS = {
    all: () => true,
    clips: (item) => Boolean(item.isClip),
    ncaa: (item) => item.category === "ncaa",
    season: (item) => item.category === "season",
    retrospective: (item) => item.category === "retrospective"
  };

  let activeFilter = "all";

  function updateCounts() {
    Object.keys(FILTERS).forEach((key) => {
      const count = items.filter(FILTERS[key]).length;
      const pillCount = document.getElementById(`press-count-${key}`);
      if (pillCount) pillCount.textContent = count;
    });

    const totalEl = document.getElementById("press-stat-total");
    const clipsEl = document.getElementById("press-stat-clips");
    const ncaaEl = document.getElementById("press-stat-ncaa");
    if (totalEl) totalEl.textContent = items.length;
    if (clipsEl) clipsEl.textContent = items.filter(FILTERS.clips).length;
    if (ncaaEl) ncaaEl.textContent = items.filter(FILTERS.ncaa).length;
  }

  function renderGrid() {
    const filtered = items.filter(FILTERS[activeFilter]);

    if (filterSummary) {
      filterSummary.innerHTML = `Showing <strong>${filtered.length}</strong> of <strong>${items.length}</strong> archived articles`;
    }

    grid.innerHTML = filtered
      .map((item) => {
        const inner = `
          <div class="press-card-top">
            <span class="press-outlet">${item.outlet}</span>
            <span class="press-badge${item.isClip ? " press-badge-clip" : ""}">${item.badge}</span>
          </div>
          <h3 class="press-title">${item.title}</h3>
          <p class="press-summary">${item.summary}</p>
          ${item.quote ? `<blockquote class="press-card-quote">${item.quote}</blockquote>` : ""}
          <div class="press-card-foot">
            <span class="press-date">${item.date}</span>
            <span class="${item.url ? "press-cta" : "press-cta-muted"}">${item.url ? "Read Article ↗" : "Print Archive"}</span>
          </div>
        `;
        const cls = `press-card${item.featured ? " press-card-featured" : ""}${item.url ? "" : " press-card-static"}`;
        return item.url
          ? `<a href="${item.url}" target="_blank" rel="noopener noreferrer" class="${cls}">${inner}</a>`
          : `<article class="${cls}">${inner}</article>`;
      })
      .join("");
  }

  function updateScrollProgress() {
    if (!scrollProgressFill) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
    scrollProgressFill.style.width = `${pct}%`;
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle("active", isSelected);
        b.setAttribute("aria-selected", String(isSelected));
      });
      renderGrid();
    });
  });

  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  window.addEventListener("scroll", updateScrollProgress, { passive: true });

  updateCounts();
  renderGrid();
  updateScrollProgress();
})();
