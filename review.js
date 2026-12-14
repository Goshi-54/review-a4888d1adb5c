(() => {
  "use strict";
  const get = id => document.getElementById(id);
  const list = selector => Array.from(document.querySelectorAll(selector));
  const sheets = list("[data-sheet]");
  const tabs = list("[data-switch-base]");
  function show() {
    const active = sheets.find(node => "#" + node.dataset.sheet === location.hash);
    for (const video of list("video")) video.pause();
    const modal = get("vbox-modal");
    if (modal && modal.open) modal.close();
    get("view-stage1").hidden = Boolean(active);
    get("view-stage2").hidden = !active;
    get("tab-stage1").classList.toggle("active", !active);
    get("tab-stage2").classList.toggle("active", Boolean(active));
    if (active) get("tab-stage2").setAttribute("href", "#" + active.dataset.sheet);
    for (const node of sheets) node.hidden = node !== active;
    for (const tab of tabs) {
      const current = Boolean(active && tab.dataset.switchBase === active.dataset.sheet);
      tab.classList.toggle("primary-btn", current);
      tab.classList.toggle("ghost-btn", !current);
      tab.setAttribute("aria-current",current ? "page" : "false");
    }
    if (location.hash === "#omake" || location.hash === "#B4" || location.hash === "#B6") {
      get(location.hash.slice(1)).scrollIntoView({block:"start"});
    }
    else window.scrollTo(0,0);
  }
  document.addEventListener("play", e => {
    if (e.target.tagName !== "VIDEO") return;
    for (const other of list("video")) if (other !== e.target && !other.paused) other.pause();
  }, true);
  document.addEventListener("click", e => {
    const btn = e.target.closest("[data-seek]");
    if (!btn) return;
    const sheet = btn.closest("[data-sheet]");
    if (!sheet || sheet.hidden) return;
    const dock = sheet.querySelector(".video-dock");
    const player = dock.querySelector("video");
    const t = Number(btn.dataset.seek);
    if (!Number.isFinite(t) || t < 0) return;
    if (window.matchMedia("(max-width:980px)").matches) dock.scrollIntoView({block:"start"});
    player.currentTime = t;
    player.play().catch(() => { player.focus(); });
  });
    document.addEventListener("click", function (event) {
      var play = event.target.closest("[data-play-bonus],[data-play-card]");
      if (!play) return;
      var card = play.closest(".base-box");
      var source = card.querySelector("video");
      if (!source) return;
      if (source.ended) source.currentTime = 0;
      var expand = card.querySelector(".vbox-expand-btn");
      if (expand) expand.click();
      var player = document.querySelector("#vbox-modal[open] video") || card.querySelector("video");
      player.play().catch(function () { player.focus(); });
    });
  window.addEventListener("hashchange", show);
  show();
})();
