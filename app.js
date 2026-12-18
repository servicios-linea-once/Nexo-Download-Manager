(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const toast = document.getElementById("toast");
  let toastTimer = 0;

  function showToast(text) {
    if (!toast) return;
    toast.textContent = text;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  function applyTheme(mode) {
    if (mode === "dark" || mode === "light") {
      root.setAttribute("data-theme", mode);
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeBtn) {
      const darkActive =
        mode === "dark" ||
        (!mode && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      themeBtn.setAttribute("aria-pressed", String(darkActive));
    }
  }

  try {
    applyTheme(window.localStorage.getItem("nexo-pages-theme") || "");
  } catch {
    applyTheme("");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme");
      const systemDark =
        window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      const next = current ? (current === "dark" ? "light" : "dark") : (systemDark ? "light" : "dark");
      applyTheme(next);
      try {
        window.localStorage.setItem("nexo-pages-theme", next);
      } catch {
        /* ignore private-mode storage restrictions */
      }
    });
  }

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function activateTab(tab, moveFocus = true) {
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panelId = item.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel) panel.hidden = !selected;
    }
    if (moveFocus) tab.focus();
  }

  for (const tab of tabs) {
    tab.addEventListener("click", () => activateTab(tab, false));
    tab.addEventListener("keydown", (event) => {
      const idx = tabs.indexOf(tab);
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        const dir = event.key === "ArrowRight" ? 1 : -1;
        activateTab(tabs[(idx + dir + tabs.length) % tabs.length]);
      } else if (event.key === "Home") {
        event.preventDefault();
        activateTab(tabs[0]);
      } else if (event.key === "End") {
        event.preventDefault();
        activateTab(tabs[tabs.length - 1]);
      }
    });
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    const text = button.getAttribute("data-copy");
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copiado: ${text.length > 24 ? `${text.slice(0, 16)}...` : text}`);
    } catch {
      showToast("No se pudo acceder al portapapeles");
    }
  });
})();
