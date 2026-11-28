// Pestañas (shortcode `tabs`/`tab`). Construye la barra de navegación a partir
// de los data-tab-name de cada .tabs__item, así el shortcode `tab` no necesita
// coordinar IDs únicos entre sí.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('[data-component="tabs"]').forEach((container) => {
    const items = Array.from(container.querySelectorAll(":scope > .tabs__item"));
    if (items.length === 0) return;

    const nav = document.createElement("div");
    nav.className = "tabs__nav";
    nav.setAttribute("role", "tablist");

    items.forEach((item, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = item.dataset.tabName || `Tab ${i + 1}`;
      btn.setAttribute("role", "tab");
      if (i === 0) {
        btn.classList.add("is-active");
        item.classList.add("is-active");
      }
      btn.addEventListener("click", () => {
        nav.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
        items.forEach((it) => it.classList.remove("is-active"));
        btn.classList.add("is-active");
        item.classList.add("is-active");
      });
      nav.appendChild(btn);
    });

    container.insertBefore(nav, container.firstChild);
  });
});
