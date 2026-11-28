// Generado en build time a partir de data/speakable_voices.yaml (ver head del archivo fuente:
// layouts genera este JS con resources.ExecuteAsTemplate). Para cambiar las voces preferidas,
// editá el YAML, no este archivo.
// Puerto de la lógica de DaniLoquium/plugins/dp_enhancements (dp_speaktext_extension + speakable.js)
// al Web Speech API estándar del navegador, sin dependencia de Python.
const VOICE_PREFERENCES = {{ hugo.Data.speakable_voices | jsonify }};

function pickVoice(lang) {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const prefs = VOICE_PREFERENCES[lang] || [];
  for (const name of prefs) {
    const match = voices.find((voice) => voice.name === name);
    if (match) return match;
  }
  return voices.find((voice) => voice.lang && voice.lang.startsWith(lang)) || null;
}

function speak(el) {
  if (!("speechSynthesis" in window)) return;
  const lang = el.dataset.lang || document.documentElement.lang || "es";
  const text = el.dataset.text || el.textContent.trim();
  const voiceName = el.dataset.voice;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;

  const voices = window.speechSynthesis.getVoices();
  const chosen = voiceName
    ? voices.find((v) => v.name === voiceName)
    : pickVoice(lang);
  if (chosen) utterance.voice = chosen;

  el.classList.add("is-speaking");
  utterance.onend = () => el.classList.remove("is-speaking");
  utterance.onerror = () => el.classList.remove("is-speaking");
  window.speechSynthesis.speak(utterance);
}

document.addEventListener("DOMContentLoaded", () => {
  // El span de texto es el control principal: clic y teclado propios. El
  // botón previo (aria-hidden, fuera del tab order) es solo un atajo de
  // ratón adicional que dispara el mismo span, ligado por data-target/id
  // -- ver layouts/shortcodes/speak.html.
  document.querySelectorAll(".speakable").forEach((el) => {
    el.addEventListener("click", () => speak(el));
    el.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        speak(el);
      }
    });
  });

  document.querySelectorAll(".speakable__btn").forEach((btn) => {
    const target = document.getElementById(btn.dataset.target);
    if (!target) return;
    btn.addEventListener("click", () => speak(target));
  });
});
