// Ejercicios interactivos (question / cloze / matching / ordering).
// Puerto simplificado, sin dependencias, de los bloques `customblocks`
// (question, cloze, matching, ordering) que usaba DaniLoquium sobre Pelican.

function shuffle(array) {
  const copy = array.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showResult(container, ok) {
  const result = container.querySelector(".exercise__result");
  if (!result) return;
  result.hidden = false;
  result.textContent = ok
    ? (result.dataset.ok || "✔ ¡Correcto!")
    : (result.dataset.fail || "✘ Todavía no. Probá de nuevo.");
  result.classList.toggle("is-correct", ok);
  result.classList.toggle("is-incorrect", !ok);
}

function initQuestions() {
  document.querySelectorAll(".exercise--question").forEach((box) => {
    const correct = (box.dataset.correct || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .sort();
    const btn = box.querySelector(".exercise__check");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const chosen = Array.from(box.querySelectorAll(".exercise__option:checked"))
        .map((el) => el.value)
        .sort();
      const ok = chosen.length === correct.length && chosen.every((v, i) => v === correct[i]);
      showResult(box, ok);
    });
  });
}

function initCloze() {
  document.querySelectorAll(".exercise--cloze").forEach((box) => {
    const answers = (box.dataset.answers || "").split("|").map((s) => s.trim().toLowerCase());
    const btn = box.querySelector(".exercise__check");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const blanks = Array.from(box.querySelectorAll(".exercise__blank"));
      const ok = blanks.every((input, i) => input.value.trim().toLowerCase() === answers[i]);
      showResult(box, ok);
    });
  });
}

function initMatching() {
  document.querySelectorAll(".exercise--matching").forEach((box) => {
    const pairs = (box.dataset.pairs || "")
      .split("|")
      .map((p) => p.split(":").map((s) => s.trim()))
      .filter((p) => p.length === 2);
    const rightValues = shuffle(pairs.map((p) => p[1]));

    box.querySelectorAll(".exercise__matching-select").forEach((select) => {
      rightValues.forEach((val) => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        select.appendChild(opt);
      });
    });

    const btn = box.querySelector(".exercise__check");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const rows = Array.from(box.querySelectorAll(".exercise__matching-row"));
      const ok = rows.every((row) => {
        const left = row.dataset.left;
        const select = row.querySelector(".exercise__matching-select");
        const expected = pairs.find((p) => p[0] === left);
        return expected && select && select.value === expected[1];
      });
      showResult(box, ok);
    });
  });
}

function initOrdering() {
  document.querySelectorAll(".exercise--ordering").forEach((box) => {
    const correctOrder = (box.dataset.order || "").split("|").map((s) => s.trim());
    const list = box.querySelector(".exercise__ordering-list");
    if (!list) return;

    // Desordenar visualmente al cargar, para que el ejercicio tenga sentido.
    const items = Array.from(list.children);
    shuffle(items).forEach((li) => list.appendChild(li));

    list.addEventListener("click", (ev) => {
      const li = ev.target.closest("li");
      if (!li) return;
      if (ev.target.classList.contains("exercise__ordering-up") && li.previousElementSibling) {
        list.insertBefore(li, li.previousElementSibling);
      } else if (ev.target.classList.contains("exercise__ordering-down") && li.nextElementSibling) {
        list.insertBefore(li.nextElementSibling, li);
      }
    });

    const btn = box.querySelector(".exercise__check");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const current = Array.from(list.children).map((li) => li.querySelector("span:nth-child(2)").textContent.trim());
      const ok = current.length === correctOrder.length && current.every((v, i) => v === correctOrder[i]);
      showResult(box, ok);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initQuestions();
  initCloze();
  initMatching();
  initOrdering();
});
