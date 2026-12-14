(function () {
  "use strict";

  var THEME_KEY = "depure_review_theme";
  var SNS_UI_KEY = "depure_review_sns";

  function applySavedTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        document.documentElement.setAttribute("data-theme", saved);
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
    } catch (e) {}
    updateThemeButtons();
  }

  function isDarkNow() {
    var attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark") return true;
    if (attr === "light") return false;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  }

  function toggleTheme() {
    var next = isDarkNow() ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (e) {}
    updateThemeButtons();
  }

  function updateThemeButtons() {
    var dark = isDarkNow();
    var btns = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].textContent = dark ? "ライト表示" : "ダーク表示";
    }
  }

  function isSnsUiOn() {
    return document.documentElement.classList.contains("sns-ui-on");
  }

  function updateSnsButtons() {
    var on = isSnsUiOn();
    var btns = document.querySelectorAll("[data-sns-toggle]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].textContent = on ? "SNS UI枠 ON" : "SNS UI枠 OFF";
      btns[i].classList.toggle("sns-active", on);
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function applySavedSnsUi() {
    var on = false;
    try {
      on = localStorage.getItem(SNS_UI_KEY) === "1";
    } catch (e) {}
    document.documentElement.classList.toggle("sns-ui-on", on);
    updateSnsButtons();
  }

  function toggleSnsUi() {
    var next = !isSnsUiOn();
    document.documentElement.classList.toggle("sns-ui-on", next);
    try {
      localStorage.setItem(SNS_UI_KEY, next ? "1" : "0");
    } catch (e) {}
    updateSnsButtons();
  }

  function createSnsOverlayEl() {
    var ov = document.createElement("div");
    ov.className = "vbox-sns-overlay";
    ov.setAttribute("aria-hidden", "true");
    ov.innerHTML =
      '<div class="vbox-sns-top"><span>上部UI 14%</span><span>Reels</span></div>' +
      '<div class="vbox-sns-telop"><span>Y=46.0%</span></div>' +
      '<div class="vbox-sns-right">' +
        '<div class="vbox-sns-ic">好</div>' +
        '<div class="vbox-sns-ic">コ</div>' +
        '<div class="vbox-sns-ic">送</div>' +
        '<div class="vbox-sns-ic">保</div>' +
      '</div>' +
      '<div class="vbox-sns-bottom">' +
        '<div style="font-weight:700;">@depure_ai・フォロー</div>' +
        '<div style="opacity:0.86;">下部UI 24%（キャプション領域）</div>' +
      '</div>';
    return ov;
  }

  function initSidebar() {
    var btn = document.getElementById("menu-btn");
    var scrim = document.getElementById("scrim");
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (window.innerWidth <= 860) {
        document.body.classList.toggle("side-open");
      } else {
        document.body.classList.toggle("side-collapsed");
      }
    });
    if (scrim) {
      scrim.addEventListener("click", function () {
        document.body.classList.remove("side-open");
      });
    }
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fallbackExecCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "readonly");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, onDone) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { if (onDone) onDone(true); },
        function () {
          var ok = fallbackExecCopy(text);
          if (onDone) onDone(ok);
        }
      );
    } else {
      var ok = fallbackExecCopy(text);
      if (onDone) onDone(ok);
    }
  }

  /* 9:16 Vertical Video Large Preview Modal (syncs currentTime with inline player) */
  var activeSourceVideo = null;
  var modalEl = null;
  var modalVideoEl = null;

  function ensureVideoModal() {
    if (modalEl) return modalEl;
    var dlg = document.createElement("dialog");
    dlg.className = "vbox-modal";
    dlg.id = "vbox-modal";
    dlg.setAttribute("aria-label", "縦型拡大プレビュー");
    dlg.innerHTML =
      '<div class="vbox-modal-frame">' +
        '<div class="vbox-modal-bar">' +
          '<span class="vbox-modal-title" id="vbox-modal-title">縦型プレビュー</span>' +
          '<div class="vbox-modal-actions">' +
            '<button type="button" class="vbox-close-btn" data-sns-toggle>SNS UI枠 OFF</button>' +
            '<button type="button" class="vbox-close-btn" id="vbox-close-btn">閉じる ✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="vbox-modal-stage">' +
          '<video id="vbox-modal-video" controls playsinline preload="metadata"></video>' +
        '</div>' +
      '</div>';
    var stageEl = dlg.querySelector(".vbox-modal-stage");
    if (stageEl) stageEl.appendChild(createSnsOverlayEl());
    document.body.appendChild(dlg);
    updateSnsButtons();

    modalEl = dlg;
    modalVideoEl = dlg.querySelector("#vbox-modal-video");
    var closeBtn = dlg.querySelector("#vbox-close-btn");

    function closeVideoModal() {
      if (!modalEl || !modalEl.open) return;
      modalEl.close();
    }

    closeBtn.addEventListener("click", closeVideoModal);
    dlg.addEventListener("click", function (ev) {
      if (ev.target === dlg) {
        closeVideoModal();
      }
    });
    dlg.addEventListener("close", function () {
      if (modalVideoEl) {
        var t = modalVideoEl.currentTime || 0;
        modalVideoEl.pause();
        if (activeSourceVideo && t > 0) {
          try {
            activeSourceVideo.currentTime = t;
          } catch (e) {}
        }
        modalVideoEl.removeAttribute("src");
        modalVideoEl.load();
      }
      activeSourceVideo = null;
    });

    return dlg;
  }

  function findVideoLabel(vid) {
    var card = vid.closest(".base-box");
    if (card) {
      var h3 = card.querySelector(".base-box-head h3");
      var badge = card.querySelector(".base-box-head .badge");
      if (badge && h3) return badge.textContent.trim() + "｜" + h3.textContent.trim();
      if (h3) return h3.textContent.trim();
    }
    var dock = vid.closest(".video-dock");
    if (dock) {
      var badges = dock.querySelectorAll(".badges .badge");
      if (badges.length >= 2) {
        return badges[1].textContent.trim() + "｜" + badges[0].textContent.trim();
      }
      return "通し動画";
    }
    return "縦型プレビュー";
  }

  function openVerticalVideoModal(sourceVid) {
    if (!sourceVid) return;
    var src = sourceVid.currentSrc || sourceVid.getAttribute("src");
    if (!src) return;
    var startAt = sourceVid.currentTime || 0;
    var wasPlaying = !sourceVid.paused && !sourceVid.ended;
    sourceVid.pause();

    var dlg = ensureVideoModal();
    activeSourceVideo = sourceVid;
    var titleEl = dlg.querySelector("#vbox-modal-title");
    if (titleEl) titleEl.textContent = findVideoLabel(sourceVid);

    var poster = sourceVid.getAttribute("poster");
    if (poster) {
      modalVideoEl.setAttribute("poster", poster);
    } else {
      modalVideoEl.removeAttribute("poster");
    }
    modalVideoEl.src = src;

    var onLoaded = function () {
      modalVideoEl.removeEventListener("loadedmetadata", onLoaded);
      if (startAt > 0) {
        try {
          modalVideoEl.currentTime = startAt;
        } catch (e) {}
      }
      if (wasPlaying) {
        modalVideoEl.play().catch(function () {});
      }
    };
    modalVideoEl.addEventListener("loadedmetadata", onLoaded);

    if (typeof dlg.showModal === "function") {
      dlg.showModal();
    } else {
      dlg.setAttribute("open", "open");
    }
    if (wasPlaying) {
      modalVideoEl.play().catch(function () {});
    }
  }

  function enhanceVerticalVideos(root) {
    var scope = root || document;
    var frames = scope.querySelectorAll ? scope.querySelectorAll(".frame-916") : [];
    for (var i = 0; i < frames.length; i++) {
      var frame = frames[i];
      var vid = frame.querySelector("video");
      if (!vid) continue;
      if (!frame.querySelector(".vbox-sns-overlay")) {
        frame.appendChild(createSnsOverlayEl());
      }
      if (frame.querySelector(".vbox-expand-btn")) continue;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "vbox-expand-btn";
      btn.setAttribute("aria-label", "縦型で拡大表示");
      btn.title = "縦型で大きく表示";
      btn.textContent = "⤢ 拡大";
      (function (targetVid) {
        btn.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          openVerticalVideoModal(targetVid);
        });
      })(vid);
      frame.appendChild(btn);
    }
    updateSnsButtons();
  }

  function initVideoEnhancer() {
    enhanceVerticalVideos(document);
    if (typeof MutationObserver !== "undefined" && document.body) {
      var obs = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var added = mutations[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            var node = added[j];
            if (node && node.nodeType === 1) {
              if (node.classList && node.classList.contains("frame-916")) {
                enhanceVerticalVideos(node.parentNode || document);
              } else if (node.querySelectorAll) {
                enhanceVerticalVideos(node);
              }
            }
          }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    applySavedTheme();
    applySavedSnsUi();
    initSidebar();
    initVideoEnhancer();
    var btns = document.querySelectorAll("[data-theme-toggle]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", toggleTheme);
    }
    document.addEventListener("click", function (ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest("[data-sns-toggle]") : null;
      if (!target) return;
      ev.preventDefault();
      toggleSnsUi();
    });
  });

  window.EditBox = {
    esc: esc,
    copyText: copyText,
    openVerticalVideoModal: openVerticalVideoModal,
    toggleSnsUi: toggleSnsUi
  };
})();
