// Inicialización real de H5P con h5p-standalone (bundle vendorizado en
// static/h5p/assets/, el mismo que ya estaba en DaniLoquium). A diferencia del
// loadH5P() de DaniLoquium -- definido en article.html pero jamás invocado --
// este script SÍ recorre los contenedores .h5p-embed que emite el shortcode
// `h5p` y los inicializa de verdad. Solo se carga en páginas que tienen al
// menos un h5p-embed real (ver baseof.html + shortcodes/h5p.html, que marca
// .Page.Store "hasH5P").
document.addEventListener("DOMContentLoaded", () => {
  const containers = document.querySelectorAll(".h5p-embed[data-h5p-json-path]");
  if (containers.length === 0 || !window.H5PStandalone) return;

  containers.forEach(async (el) => {
    try {
      await new window.H5PStandalone.H5P(el, {
        h5pJsonPath: el.dataset.h5pJsonPath,
        frameJs: "/h5p/assets/frame.bundle.js",
        frameCss: "/h5p/assets/styles/h5p.css",
      });
    } catch (err) {
      console.error("h5p-init: no se pudo cargar", el.dataset.h5pJsonPath, err);
      el.innerHTML =
        '<p class="exercise__h5p-placeholder">No se pudo cargar el contenido interactivo (' +
        (el.dataset.h5pTitle || "H5P") +
        ").</p>";
    }
  });
});
