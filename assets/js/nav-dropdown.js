// Menú desplegable de "Categorías"/"Series" en la cabecera -- patrón
// "disclosure navigation menu" de las WAI-ARIA Authoring Practices: cada
// <button class="site-nav__dropdown-toggle"> controla su <ul> hermana
// únicamente a través de aria-expanded (el CSS hace el show/hide sobre ese
// atributo, ver assets/css/_base.scss). Sin role="menu"/"menuitem" a
// propósito: son enlaces de navegación normales, así que Tab y las flechas
// deben comportarse como en cualquier lista de enlaces, no como un menú de
// aplicación.
document.addEventListener("DOMContentLoaded", () => {
  const toggles = Array.from(document.querySelectorAll(".site-nav__dropdown-toggle"));
  if (toggles.length === 0) return;

  const closeAll = (except) => {
    toggles.forEach((btn) => {
      if (btn !== except) btn.setAttribute("aria-expanded", "false");
    });
  };

  toggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      closeAll(btn);
      btn.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  // Clic fuera de cualquier desplegable: cierra todos.
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-nav__dropdown")) closeAll();
  });

  // Escape cierra el desplegable abierto y devuelve el foco a su botón.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openToggle = toggles.find((btn) => btn.getAttribute("aria-expanded") === "true");
    if (!openToggle) return;
    closeAll();
    openToggle.focus();
  });
});
