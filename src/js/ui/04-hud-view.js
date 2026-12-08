/* 04-hud-view.js — 357: HUD/nav + view routing.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- HUD / Nav ---------- */
function renderHud() {
  $("#hud").innerHTML = [
    `<div class="hud-pill" title="${escapeHtml(I18n.t("hudBaryaTitle"))}"><strong>₱</strong> ${game.barya}</div>`,
    `<div class="hud-pill hud-pill-gems" title="${escapeHtml(I18n.t("gemsLabel"))}">💎 ${game.gems || 0}</div>`,
    `<div class="hud-pill" title="${escapeHtml(I18n.t("hudStageTitle"))}">${I18n.t("hudStagePrefix")}${game.stage + 1} <span class="muted">|</span> 🔥${game.streak}</div>`,
    `<div class="hud-actions">`,
    `  <button class="icon-btn ghost" id="btn-settings" aria-label="${escapeHtml(I18n.t("hudSettingsLabel"))}">⚙️</button>`,
    `  <button class="icon-btn ghost" id="btn-help" aria-label="${escapeHtml(I18n.t("hudHelpLabel"))}">?</button>`,
    `</div>`
  ].join("");

  $("#btn-settings").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    showSettings();
  };

  $("#btn-help").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    showHowToPlay();
  };
}

function renderNav() {
  const tabs = [
    { id: "menu", icon: "🏠", label: I18n.t("navMenu") },
    { id: "kahon", icon: "📦", label: I18n.t("navKahon") },
    { id: "baraha", icon: "🃏", label: I18n.t("navBaraha") }
  ];

  $("#nav").innerHTML = tabs.map((tab) => {
    const activeClass = tab.id === activeTab ? "active" : "";
    return `
      <button class="${activeClass}" data-tab="${tab.id}">
        <span class="nav-icon">${tab.icon}</span>
        <span>${tab.label}</span>
      </button>
    `;
  }).join("");

  $("#nav").querySelectorAll("button[data-tab]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      const nextTab = button.getAttribute("data-tab");
      goToTab(nextTab);
    };
  });
}

function goToTab(tabId) {
  stopOfferCountdown();
  activeTab = tabId;
  if (tabId === "kahon") {
    Sfx.play("door");
  } else {
    Sfx.play("click");
  }
  renderHud();
  renderNav();
  renderView();
  refreshAnimatedCanvases();
}
/* ---------- View rendering ---------- */
function renderView() {
  const view = $("#view");

  if (activeTab === "menu") {
    view.innerHTML = renderMenu();
    bindMenuEvents();
    return;
  }

  if (activeTab === "kahon") {
    view.innerHTML = renderKahon();
    bindKahonEvents();
    return;
  }

  if (activeTab === "baraha") {
    view.innerHTML = renderBaraha();
    bindBarahaEvents();
    return;
  }

  activeTab = "menu";
  view.innerHTML = renderMenu();
  bindMenuEvents();
}

