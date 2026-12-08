/* 11-title-init.js — 2166: Title screen + init.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- Title Screen ---------- */
function renderTitleScreen() {
  const screen = $("#title-screen");
  if (!screen) {
    return;
  }

  if (!titleScreenVisible) {
    screen.hidden = true;
    screen.innerHTML = "";
    return;
  }

  const spider = currentSpider();
  const lang = I18n.getLang();

  screen.hidden = false;
  screen.innerHTML = `
    <div class="title-card">
      <div class="section-label">${escapeHtml(I18n.t("titleTagline"))}</div>
      <h1 class="game-title">GAGAMBA</h1>
      <p class="game-subtitle">Tingting Clash</p>

      <div class="title-stage">
        <div class="sprite-wrap">
          <canvas id="title-spider-canvas" class="px" width="128" height="96" aria-label="${escapeHtml(spider.name)}"></canvas>
        </div>
        <div class="platform-stick"></div>
      </div>

      <button class="primary title-play-btn" id="btn-title-play">${escapeHtml(I18n.t("btnPlay"))}</button>

      <div class="title-actions-row">
        <button class="ghost title-action-btn" id="btn-title-settings">⚙️ ${escapeHtml(I18n.t("settingsTitle"))}</button>
        <button class="ghost title-action-btn" id="btn-title-credits">🎬 ${escapeHtml(I18n.t("titleCreditsBtn"))}</button>
        <button class="ghost title-action-btn" id="btn-title-quit">🚪 ${escapeHtml(I18n.t("titleQuitBtn"))}</button>
      </div>

      <div class="title-lang-row">
        <span class="muted small">${escapeHtml(I18n.t("titleLangHint"))}</span>
        <button class="title-lang-btn ${lang === "en" ? "primary" : "ghost"}" id="title-lang-en">English</button>
        <button class="title-lang-btn ${lang === "tl" ? "primary" : "ghost"}" id="title-lang-tl">Tagalog</button>
      </div>
      <div class="muted small title-version">v0.5.0</div>
    </div>
  `;

  $("#btn-title-play").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    titleScreenVisible = false;
    renderTitleScreen();
    refreshAnimatedCanvases();
    applyWakeLock();
    maybeShowDailyBonus();
  };

  $("#title-lang-en").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    toggleLanguage("en");
  };

  $("#title-lang-tl").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    toggleLanguage("tl");
  };

  $("#btn-title-settings").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    showSettings();
  };

  $("#btn-title-credits").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    showCredits();
  };

  $("#btn-title-quit").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    confirmQuitGame();
  };
}

/* ---------- Init ---------- */
function init() {
  nowMs = clockNow();
  lastPaint = nowMs;
  I18n.setLang(game.lang);
  Sfx.setSfxMute(game.sfxMute != null ? game.sfxMute : !!game.mute);
  Sfx.setMusicMute(!!game.musicMute);
  Sfx.setHapticsMute(!!game.hapticsMute);
  Sfx.setMusicVolume(game.musicVolume != null ? game.musicVolume : 0.5);
  Sfx.setSfxVolume(game.sfxVolume != null ? game.sfxVolume : 0.85);
  dailyBonusPending = isDailyBonusAvailable();
  showLegalGate();
  ensureArenaOpponent();
  renderTitleScreen();
  renderHud();
  renderNav();
  renderView();
  startAnimationLoop();
  refreshAnimatedCanvases();

  // Preload sprite sheets (non-blocking). Re-render when ready.
  if (typeof Sprites !== "undefined" && typeof Sprites.preloadAll === "function") {
    Sprites.preloadAll().then(() => {
      renderView();
      refreshAnimatedCanvases();
    }).catch(() => {
      // Procedural fallback remains active.
    });
  }

  // Unlock audio on first user gesture.
  window.addEventListener("pointerdown", () => { Sfx.unlock(); applyWakeLock(); }, { once: true });
  window.addEventListener("keydown", () => { Sfx.unlock(); applyWakeLock(); }, { once: true });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      applyWakeLock();
    }
  });
  document.addEventListener("fullscreenchange", () => {
    const fsButton = $("#set-fullscreen");
    if (fsButton) {
      fsButton.textContent = fullscreenStateLabel();
      fsButton.className = document.fullscreenElement ? "primary" : "ghost";
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
