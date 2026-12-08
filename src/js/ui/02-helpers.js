/* 02-helpers.js — 64: DOM helpers, save/spider/map helpers.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- DOM helpers ---------- */
function $(selector) {
  return document.querySelector(selector);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function saveGame() {
  Save.save(game);
}

function currentSpider() {
  return getSpider(game.equipped);
}

function currentSpiderState() {
  return getSpiderState(game, game.equipped);
}

function getArenaOpponentPool() {
  return SPIDERS.filter((spider) => spider.id !== game.equipped);
}

function ensureArenaOpponent() {
  const pool = getArenaOpponentPool();
  if (!pool.some((spider) => spider.id === arenaOpponentId)) {
    arenaOpponentId = pool[0].id;
  }
}

function getMapInfo(stageIndex) {
  const base = Sprites.mapForStage(stageIndex);
  return {
    key: base.key,
    name: I18n.mapName(base.key, base.name)
  };
}

function getBattleMapInfo() {
  if (arenaMode && arenaMapKey) {
    return {
      key: arenaMapKey,
      name: I18n.mapName(arenaMapKey, arenaMapKey)
    };
  }
  return getMapInfo(game.stage);
}

function todayKey() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function isDailyBonusAvailable() {
  return game.lastDailyClaim !== todayKey();
}

function startOfferCountdown() {
  if (offerTimer) {
    clearInterval(offerTimer);
  }
  const tick = () => {
    const text = formatOfferCountdown(offerEndsAt().getTime() - Date.now());
    document.querySelectorAll(".offer-countdown").forEach((el) => {
      el.textContent = text;
    });
  };
  tick();
  offerTimer = setInterval(tick, 1000);
}

function stopOfferCountdown() {
  if (offerTimer) {
    clearInterval(offerTimer);
    offerTimer = null;
  }
}

function toggleLanguage(nextLang) {
  const target = nextLang || (I18n.getLang() === "en" ? "tl" : "en");
  game.lang = I18n.setLang(target);
  saveGame();
  if (titleScreenVisible) {
    renderTitleScreen();
  }
  renderHud();
  renderNav();
  renderView();
  if (battle && !$("#battle").hidden) {
    renderBattle();
  }
  refreshAnimatedCanvases();
}

