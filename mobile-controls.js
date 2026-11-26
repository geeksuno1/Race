"use strict";
(() => {
  const held = new Map();
  const sendKey = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, key: code, bubbles: true }));
  const release = (button, pointerId) => {
    if (held.get(pointerId) !== button) return;
    held.delete(pointerId);
    if (![...held.values()].includes(button)) {
      button.classList.remove("is-held");
      sendKey("keyup", button.dataset.drive);
    }
  };
  document.querySelectorAll("[data-drive]").forEach(button => {
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      if (held.has(event.pointerId)) return;
      held.set(event.pointerId, button);
      button.setPointerCapture(event.pointerId);
      button.classList.add("is-held");
      sendKey("keydown", button.dataset.drive);
    });
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) {
      button.addEventListener(name, event => release(button, event.pointerId));
    }
  });
  const clear = () => { for (const [pointerId, button] of [...held]) release(button, pointerId); };
  window.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", () => { if (document.hidden) clear(); });
  const pause = document.getElementById("mobile-pause");
  let paused = false;
  const updatePause = () => {
    pause.setAttribute("aria-label", paused ? "Resume" : "Pause");
    pause.setAttribute("aria-pressed", String(paused));
    pause.innerHTML = paused
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 10 7-10 7z"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>';
  };
  window.addEventListener("keydown", event => {
    if (event.code === "Space" && !event.repeat) { paused = !paused; updatePause(); }
  });
  pause.addEventListener("click", () => { clear(); sendKey("keydown", "Space"); sendKey("keyup", "Space"); });
})();
