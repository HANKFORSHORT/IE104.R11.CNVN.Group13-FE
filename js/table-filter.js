(function () {
  const norm = (s) =>
    (s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

  function init(bar) {
    const target = document.querySelector(bar.dataset.filterTable);
    if (!target) return;

    const search = bar.querySelector("[data-filter-search]");
    const selects = bar.querySelectorAll("[data-filter]");
    const empty = target.querySelector("[data-filter-empty]");

    const getItems = () =>
      Array.from(target.children).filter((el) => !el.hasAttribute("data-filter-empty"));

    function matchSelect(item, sel) {
      const val = sel.value;
      if (val === "any" || val === "") return true;
      const raw = item.dataset[sel.dataset.filter];
      if (raw === undefined) return false;

      if (sel.dataset.filterType === "range") {
        const [min, max] = val.split("-").map(Number);
        const n = Number(raw);
        return n >= min && n <= max;
      }
      return norm(raw) === norm(val);
    }

    function apply() {
      const q = norm(search ? search.value : "");
      const field = search ? search.dataset.filterField : null;
      let visible = 0;

      getItems().forEach((item) => {
        const haystack = field ? item.dataset[field] : item.textContent;
        const okSearch = !q || norm(haystack).includes(q);
        const okSelect = Array.from(selects).every((s) => matchSelect(item, s));
        const show = okSearch && okSelect;
        item.hidden = !show;
        if (show) visible++;
      });

      if (empty) empty.hidden = visible > 0;
    }

    bar.addEventListener("submit", (e) => e.preventDefault());
    if (search) search.addEventListener("input", apply);
    selects.forEach((select) => select.addEventListener("change", apply));
    target.addEventListener("astra:filter-refresh", apply);

    apply(); // lần đầu hiển thị tất cả
  }

  function boot() {
    document.querySelectorAll("[data-filter-table]").forEach(init);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();