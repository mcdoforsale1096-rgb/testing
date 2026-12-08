/* 10-modals.js — 1900: Modals, legal, how-to-play, exit/reset.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- Modals / help / exit ---------- */
function showModal(html) {
  const modal = $("#modal");
  modal.innerHTML = `<div class="modal-card">${html}</div>`;
  modal.hidden = false;
}

function hideModal() {
  const modal = $("#modal");
  modal.hidden = true;
  modal.innerHTML = "";
}

const LEGAL_LAST_UPDATED = "December 9, 2026";

function legalEulaBody() {
  return `
      <p><strong>Last updated:</strong> ${LEGAL_LAST_UPDATED}</p>
      <p><strong>Gagamba: Tingting Clash</strong> ("the Game") is a personal project. By downloading or playing it, you agree to these terms.</p>
      <ul>
        <li><strong>License.</strong> You may play the Game for personal, non-commercial fun. Please don't sell, copy, or redistribute the Game or its assets.</li>
        <li><strong>Ownership.</strong> The Game — code, art, audio, names, and design — belongs to its creator(s). Playing it doesn't transfer ownership.</li>
        <li><strong>Updates.</strong> The Game may change, grow, or be discontinued at any time. Breaking these terms ends your license; you can stop anytime by closing or deleting the Game.</li>
        <li><strong>No warranty.</strong> The Game is provided "as is," with no guarantees. The creator(s) aren't liable for loss or damage from using it, to the fullest extent allowed by law.</li>
      </ul>
      <p class="muted small">Simple in-game terms for a personal project — not legal advice.</p>
    `;
}

function legalTermsBody() {
  return `
      <p><strong>Last updated:</strong> ${LEGAL_LAST_UPDATED}</p>
      <p>These are the house rules for <strong>Gagamba: Tingting Clash</strong>. By playing, you agree to them.</p>
      <ul>
        <li><strong>Personal use.</strong> Fun, non-commercial play only.</li>
        <li><strong>Offline &amp; local.</strong> The Game runs on your device. Your progress (Barya, cards, spiders, stage) is saved only in your browser/device storage — no account needed.</li>
        <li><strong>Your data.</strong> The Game collects nothing. Clearing browser data or uninstalling erases your save.</li>
        <li><strong>Your responsibility.</strong> Use the Game responsibly and follow your local laws.</li>
        <li><strong>Content.</strong> All characters and events are fictional. Any resemblance to real people or events is coincidental.</li>
        <li><strong>Changes.</strong> These terms may be updated; the date above will change too. Features may be added, changed, or removed at any time.</li>
        <li><strong>Liability.</strong> To the fullest extent allowed by law, the creator(s) aren't liable for loss or damage from using the Game.</li>
      </ul>
      <p class="muted small">If these terms don't work for you, please stop playing.</p>
    `;
}

function showLegal(kind) {
  const isEula = kind === "eula";
  const title = isEula ? "End User License Agreement (EULA)" : "Terms & Conditions";
  const body = isEula ? legalEulaBody() : legalTermsBody();

  showModal(`
    <h2>${title}</h2>
    <div class="legal-body">
      ${body}
    </div>
    <div class="modal-actions">
      <button class="primary" id="legal-back">${escapeHtml(I18n.t("legalBack"))}</button>
      <button class="ghost" id="legal-close">${escapeHtml(I18n.t("legalClose"))}</button>
    </div>
  `);

  $("#legal-back").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    showHowToPlay();
  };
  $("#legal-close").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    hideModal();
  };
}

/* ---------- App exit + credits ---------- */
function exitGame(onFail) {
  let exited = false;
  try {
    const appPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (appPlugin && appPlugin.exitApp) {
      const exiting = appPlugin.exitApp();
      if (exiting && exiting.catch) {
        exiting.catch(() => {});
      }
      exited = true;
    }
  } catch (error) {
    // Fall through to window.close() / onFail.
  }
  if (!exited && typeof window.close === "function") {
    try {
      window.close();
    } catch (error) {
      // Ignore; onFail shows the fallback message.
    }
  }
  window.setTimeout(() => {
    if (onFail) {
      onFail();
    }
  }, 500);
}

function confirmQuitGame() {
  showModal(`
    <h2>${escapeHtml(I18n.t("quitConfirmTitle"))}</h2>
    <p>${escapeHtml(I18n.t("quitConfirmBody"))}</p>
    <div class="modal-actions">
      <button class="danger" id="quit-confirm">${escapeHtml(I18n.t("btnQuit"))}</button>
      <button class="ghost" id="quit-cancel">${escapeHtml(I18n.t("btnReturn"))}</button>
    </div>
  `);

  $("#quit-confirm").onclick = () => {
    Sfx.play("click");
    exitGame(() => {
      showModal(`
        <p>${escapeHtml(I18n.t("quitFallbackBody"))}</p>
        <div class="modal-actions">
          <button class="primary" id="quit-fallback-close">${escapeHtml(I18n.t("btnGotIt"))}</button>
        </div>
      `);
      $("#quit-fallback-close").onclick = () => {
        hideModal();
      };
    });
  };

  $("#quit-cancel").onclick = () => {
    Sfx.play("click");
    hideModal();
  };
}

function showCredits() {
  const row = (labelKey, name) =>
    `<div class="credits-row"><span>${escapeHtml(I18n.t(labelKey))}</span><strong>${escapeHtml(name)}</strong></div>`;

  showModal(`
    <h2>🎬 ${escapeHtml(I18n.t("titleCreditsBtn"))}</h2>
    ${row("creditsGraphic", "Church Mallorca")}
    ${row("creditsAudio", "Jeremie Ahunin")}
    ${row("creditsBeta", "Don Diglasan")}
    ${row("creditsVisual", "Edward Malliari")}
    <p class="muted small credits-thanks">${escapeHtml(I18n.t("creditsThanks"))}</p>
    <div class="modal-actions">
      <button class="primary" id="credits-close">${escapeHtml(I18n.t("btnGotIt"))}</button>
    </div>
  `);

  $("#credits-close").onclick = () => {
    Sfx.play("click");
    hideModal();
  };
}

/* ---------- First-launch legal gate (Agree / Disagree) ---------- */
const LEGAL_VERSION = LEGAL_LAST_UPDATED;

function legalAccepted() {
  return game.legalAcceptedVersion === LEGAL_VERSION;
}

function showLegalGate() {
  const gate = $("#legal-gate");
  if (!gate || legalAccepted()) {
    return;
  }
  gate.innerHTML = `
    <div class="modal-card legal-gate-card">
      <h2>${escapeHtml(I18n.t("legalGateTitle"))}</h2>
      <div class="legal-body">
        <h3>End User License Agreement (EULA)</h3>
        ${legalEulaBody()}
        <h3>Terms &amp; Conditions</h3>
        ${legalTermsBody()}
      </div>
      <div class="modal-actions">
        <button class="primary" id="legal-agree">${escapeHtml(I18n.t("legalAgree"))}</button>
        <button class="danger" id="legal-disagree">${escapeHtml(I18n.t("legalDisagree"))}</button>
      </div>
    </div>
  `;
  gate.hidden = false;

  $("#legal-agree").onclick = () => {
    game.legalAcceptedVersion = LEGAL_VERSION;
    saveGame();
    Sfx.unlock();
    Sfx.play("click");
    gate.hidden = true;
    gate.innerHTML = "";
  };

  $("#legal-disagree").onclick = () => {
    showLegalBlocked();
  };
}

function showLegalBlocked() {
  const gate = $("#legal-gate");
  if (!gate) {
    return;
  }
  gate.innerHTML = `
    <div class="modal-card legal-gate-card">
      <h2>${escapeHtml(I18n.t("legalBlockedTitle"))}</h2>
      <p>${escapeHtml(I18n.t("legalBlockedBody"))}</p>
    </div>
  `;
  gate.hidden = false;
  window.setTimeout(() => exitGame(null), 600);
}

function showHowToPlay(fromBattle) {
  const contextNote = fromBattle ? I18n.t("helpBattleTip") : "";
  const lang = I18n.getLang();
  const rulesList = I18n.t("helpRules").map((item) => `<li>${item}</li>`).join("");

  showModal(`
    <h2>${escapeHtml(I18n.t("helpTitle"))}</h2>
    <p>${I18n.t("helpIntro")}</p>
    ${contextNote}
    <div class="note">
      <strong>${escapeHtml(I18n.t("helpLanguageLabel"))}</strong>
      <div class="modal-actions" style="margin-top: 8px;">
        <button class="${lang === "en" ? "primary" : "ghost"}" id="help-lang-en">English</button>
        <button class="${lang === "tl" ? "primary" : "ghost"}" id="help-lang-tl">Tagalog</button>
      </div>
    </div>
    <ul>
      ${rulesList}
    </ul>
    <div class="note">
      ${I18n.t("helpMapsNote")}
    </div>
    <div class="note">
      <strong>${escapeHtml(I18n.t("helpLegalLabel"))}</strong>
      <button class="link-btn" id="help-eula">EULA</button>
      <span class="muted">•</span>
      <button class="link-btn" id="help-terms">Terms &amp; Conditions</button>
    </div>
    <div class="modal-actions">
      <button class="primary" id="help-close">${escapeHtml(I18n.t("btnGotIt"))}</button>
      <button class="danger" id="help-reset">${escapeHtml(I18n.t("btnResetSave"))}</button>
    </div>
  `);

  $("#help-lang-en").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    toggleLanguage("en");
    showHowToPlay(fromBattle);
  };

  $("#help-lang-tl").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    toggleLanguage("tl");
    showHowToPlay(fromBattle);
  };

  $("#help-close").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    hideModal();
  };

  $("#help-eula").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    showLegal("eula");
  };

  $("#help-terms").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    showLegal("terms");
  };

  $("#help-reset").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    confirmResetSave(fromBattle);
  };
}

/* ---------- Settings / daily bonus / screen wake lock ---------- */
const DAILY_BONUS_AMOUNT = 50;
let wakeLockSentinel = null;

function applyWakeLock() {
  if (!game.keepScreenAwake || wakeLockSentinel) {
    return;
  }
  if (typeof navigator === "undefined" || !navigator.wakeLock) {
    return;
  }
  navigator.wakeLock.request("screen").then((sentinel) => {
    wakeLockSentinel = sentinel;
    if (sentinel && sentinel.addEventListener) {
      sentinel.addEventListener("release", () => {
        wakeLockSentinel = null;
      });
    }
  }).catch(() => {});
}

function releaseWakeLock() {
  if (wakeLockSentinel) {
    const sentinel = wakeLockSentinel;
    wakeLockSentinel = null;
    try {
      const released = sentinel.release();
      if (released && released.catch) {
        released.catch(() => {});
      }
    } catch (error) {
      // Ignore.
    }
  }
}

function fullscreenStateLabel() {
  const on = !!document.fullscreenElement;
  return `${I18n.t("settingsFullscreen")}: ${I18n.t(on ? "settingsOn" : "settingsOff")}`;
}

function toggleFullscreen() {
  try {
    if (document.fullscreenElement) {
      const exited = document.exitFullscreen();
      if (exited && exited.catch) {
        exited.catch(() => {});
      }
    } else if (document.documentElement && document.documentElement.requestFullscreen) {
      const entered = document.documentElement.requestFullscreen();
      if (entered && entered.catch) {
        entered.catch(() => {});
      }
    }
  } catch (error) {
    // Fullscreen unsupported/blocked; ignore.
  }
}

function showSettings() {
  const onOff = (on) => I18n.t(on ? "settingsOn" : "settingsOff");
  const lang = I18n.getLang();
  const isFs = !!document.fullscreenElement;

  showModal(`
    <h2>⚙️ ${escapeHtml(I18n.t("settingsTitle"))}</h2>

    <div class="note">
      <strong>${escapeHtml(I18n.t("settingsMusic"))}</strong>
      <div class="modal-actions" style="margin-top: 8px;">
        <button class="${!game.musicMute ? "primary" : "ghost"}" id="set-music">${escapeHtml(onOff(!game.musicMute))}</button>
      </div>
      <div class="slider-row">
        <input type="range" id="set-music-vol" min="0" max="100" step="1" value="${Math.round(game.musicVolume * 100)}" aria-label="${escapeHtml(I18n.t("settingsMusic"))}">
        <span class="slider-value" id="set-music-vol-label">${Math.round(game.musicVolume * 100)}%</span>
      </div>
    </div>

    <div class="note">
      <strong>${escapeHtml(I18n.t("settingsSfx"))}</strong>
      <div class="modal-actions" style="margin-top: 8px;">
        <button class="${!game.sfxMute ? "primary" : "ghost"}" id="set-sfx">${escapeHtml(onOff(!game.sfxMute))}</button>
      </div>
      <div class="slider-row">
        <input type="range" id="set-sfx-vol" min="0" max="100" step="1" value="${Math.round(game.sfxVolume * 100)}" aria-label="${escapeHtml(I18n.t("settingsSfx"))}">
        <span class="slider-value" id="set-sfx-vol-label">${Math.round(game.sfxVolume * 100)}%</span>
      </div>
    </div>

    <div class="note">
      <strong>${escapeHtml(I18n.t("settingsHaptics"))}</strong>
      <div class="modal-actions" style="margin-top: 8px;">
        <button class="${!game.hapticsMute ? "primary" : "ghost"}" id="set-haptics">${escapeHtml(onOff(!game.hapticsMute))}</button>
      </div>
    </div>

    <div class="note">
      <strong>${escapeHtml(I18n.t("settingsFx"))}</strong>
      <div class="modal-actions" style="margin-top: 8px;">
        <button class="${game.battleFxEnabled !== false ? "primary" : "ghost"}" id="set-fx">${escapeHtml(onOff(game.battleFxEnabled !== false))}</button>
      </div>
    </div>

    <div class="note">
      <strong>${escapeHtml(I18n.t("settingsSpeed"))}</strong>
      <div class="modal-actions" style="margin-top: 8px;">
        <button class="${battleSpeed === 1 ? "primary" : "ghost"}" id="set-speed-1">1×</button>
        <button class="${battleSpeed === 2 ? "primary" : "ghost"}" id="set-speed-2">2×</button>
      </div>
    </div>

    <div class="note">
      <strong>${escapeHtml(I18n.t("settingsLanguage"))}</strong>
      <div class="modal-actions" style="margin-top: 8px;">
        <button class="${lang === "en" ? "primary" : "ghost"}" id="set-lang-en">English</button>
        <button class="${lang === "tl" ? "primary" : "ghost"}" id="set-lang-tl">Tagalog</button>
      </div>
    </div>

    <div class="note">
      <strong>${escapeHtml(I18n.t("settingsWakeLock"))}</strong>
      <div class="modal-actions" style="margin-top: 8px;">
        <button class="${game.keepScreenAwake ? "primary" : "ghost"}" id="set-wake">${escapeHtml(onOff(game.keepScreenAwake))}</button>
        <button class="${isFs ? "primary" : "ghost"}" id="set-fullscreen">${escapeHtml(fullscreenStateLabel())}</button>
      </div>
    </div>

    <div class="modal-actions">
      <button class="primary" id="set-close">${escapeHtml(I18n.t("btnGotIt"))}</button>
      <button class="danger" id="set-reset">${escapeHtml(I18n.t("btnResetSave"))}</button>
    </div>
  `);

  $("#set-music").onclick = () => {
    Sfx.unlock();
    game.musicMute = !game.musicMute;
    Sfx.setMusicMute(game.musicMute);
    saveGame();
    renderHud();
    Sfx.play("click");
    showSettings();
  };

  $("#set-sfx").onclick = () => {
    Sfx.unlock();
    game.sfxMute = !game.sfxMute;
    game.mute = game.sfxMute;
    Sfx.setSfxMute(game.sfxMute);
    saveGame();
    renderHud();
    Sfx.play("click");
    showSettings();
  };

  $("#set-music-vol").oninput = (event) => {
    const pct = Number(event.target.value);
    game.musicVolume = pct / 100;
    Sfx.setMusicVolume(game.musicVolume);
    const label = $("#set-music-vol-label");
    if (label) {
      label.textContent = `${pct}%`;
    }
    saveGame();
  };

  $("#set-sfx-vol").oninput = (event) => {
    const pct = Number(event.target.value);
    game.sfxVolume = pct / 100;
    Sfx.setSfxVolume(game.sfxVolume);
    const label = $("#set-sfx-vol-label");
    if (label) {
      label.textContent = `${pct}%`;
    }
    saveGame();
  };

  $("#set-sfx-vol").onchange = () => {
    Sfx.unlock();
    Sfx.play("click");
  };

  $("#set-haptics").onclick = () => {
    Sfx.unlock();
    game.hapticsMute = !game.hapticsMute;
    Sfx.setHapticsMute(game.hapticsMute);
    saveGame();
    Sfx.play("click");
    showSettings();
  };

  $("#set-fx").onclick = () => {
    Sfx.unlock();
    game.battleFxEnabled = game.battleFxEnabled === false ? true : false;
    saveGame();
    Sfx.play("click");
    showSettings();
  };

  $("#set-speed-1").onclick = () => setBattleSpeed(1);
  $("#set-speed-2").onclick = () => setBattleSpeed(2);

  $("#set-lang-en").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    toggleLanguage("en");
    showSettings();
  };

  $("#set-lang-tl").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    toggleLanguage("tl");
    showSettings();
  };

  $("#set-wake").onclick = () => {
    Sfx.unlock();
    game.keepScreenAwake = !game.keepScreenAwake;
    saveGame();
    if (game.keepScreenAwake) {
      applyWakeLock();
    } else {
      releaseWakeLock();
    }
    Sfx.play("click");
    showSettings();
  };

  $("#set-fullscreen").onclick = () => {
    Sfx.unlock();
    toggleFullscreen();
    Sfx.play("click");
    // Fullscreen state may settle asynchronously; refresh shortly after.
    window.setTimeout(() => showSettings(), 350);
  };

  $("#set-close").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    hideModal();
  };

  $("#set-reset").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    confirmResetSave(false);
  };
}

function setBattleSpeed(speed) {
  battleSpeed = speed === 2 ? 2 : 1;
  game.battleSpeed = battleSpeed;
  saveGame();
  Sfx.unlock();
  Sfx.play("click");
  const speedButton = $("#btn-battle-speed");
  if (speedButton) {
    speedButton.textContent = `${battleSpeed}×`;
  }
  showSettings();
}

function showDailyBonus() {
  if (!isDailyBonusAvailable()) {
    dailyBonusPending = false;
    return;
  }
  showModal(`
    <h2>🎁 ${escapeHtml(I18n.t("dailyBonusTitle"))}</h2>
    <p>${escapeHtml(I18n.t("dailyBonusBody", { amount: DAILY_BONUS_AMOUNT }))}</p>
    <div class="modal-actions">
      <button class="primary" id="daily-claim">+₱${DAILY_BONUS_AMOUNT}</button>
      <button class="ghost" id="daily-later">${escapeHtml(I18n.t("dailyBonusLater"))}</button>
    </div>
  `);

  $("#daily-claim").onclick = () => {
    if (!isDailyBonusAvailable()) {
      dailyBonusPending = false;
      hideModal();
      return;
    }
    game.barya += DAILY_BONUS_AMOUNT;
    game.gems += 5;
    game.lastDailyClaim = todayKey();
    saveGame();
    dailyBonusPending = false;
    Sfx.play("coin");
    hideModal();
    renderHud();
    renderView();
    refreshAnimatedCanvases();
  };

  $("#daily-later").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    hideModal();
  };
}

function maybeShowDailyBonus() {
  if (dailyBonusPending && isDailyBonusAvailable()) {
    showDailyBonus();
  }
}

function confirmResetSave(fromBattle) {
  showModal(`
    <h2>${escapeHtml(I18n.t("resetConfirmTitle"))}</h2>
    <p>${escapeHtml(I18n.t("resetConfirmBody"))}</p>
    <div class="modal-actions">
      <button class="danger" id="confirm-reset-yes">${escapeHtml(I18n.t("btnConfirmReset"))}</button>
      <button class="ghost" id="confirm-reset-no">${escapeHtml(I18n.t("btnCancel"))}</button>
    </div>
  `);

  $("#confirm-reset-yes").onclick = () => {
    Sfx.unlock();
    const preservedLang = I18n.getLang();
    game = Save.reset();
    game.lang = I18n.setLang(preservedLang);
    saveGame();
    Sfx.setSfxMute(!!game.sfxMute);
    Sfx.setMusicMute(!!game.musicMute);
    Sfx.setHapticsMute(!!game.hapticsMute);
    Sfx.setMusicVolume(game.musicVolume);
    Sfx.setSfxVolume(game.sfxVolume);
    Sfx.setLowHpWarning(false);
    Sfx.duckMusic(false);
    releaseWakeLock();
    dailyBonusPending = false;
    battleSpeed = 1;
    barahaFilter = "all";
    barahaSortCost = false;
    selectedCardIndex = null;
    homeMode = "chapter";
    arenaMapKey = "talahiban";
    battle = null;
    arenaMode = false;
    arenaOpponentId = "tinik";
    $("#battle").hidden = true;
    $("#hud").classList.remove("hud-hidden");
    hideModal();
    renderHud();
    renderNav();
    renderView();
    renderTitleScreen();
    refreshAnimatedCanvases();
    Sfx.play("click");
  };

  $("#confirm-reset-no").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    showHowToPlay(fromBattle);
  };
}

function confirmExitBattle() {
  if (!battle) {
    closeBattle();
    return;
  }

  if (battle.over) {
    closeBattle();
    return;
  }

  if (arenaMode) {
    showModal(`
      <h2>${escapeHtml(I18n.t("exitArenaTitle"))}</h2>
      <p>${escapeHtml(I18n.t("exitArenaBody"))}</p>
      <div class="modal-actions">
        <button class="primary" id="confirm-exit-arena">${escapeHtml(I18n.t("btnConfirmLeave"))}</button>
        <button class="ghost" id="cancel-exit-arena">${escapeHtml(I18n.t("btnReturn"))}</button>
      </div>
    `);

    $("#confirm-exit-arena").onclick = () => {
      Sfx.play("click");
      hideModal();
      closeBattle();
    };
    $("#cancel-exit-arena").onclick = () => {
      Sfx.play("click");
      hideModal();
    };
    return;
  }

  showModal(`
    <h2>${escapeHtml(I18n.t("forfeitTitle"))}</h2>
    <p>${escapeHtml(I18n.t("forfeitBody"))}</p>
    <div class="note">
      ${escapeHtml(I18n.t("forfeitNote"))}
    </div>
    <div class="modal-actions">
      <button class="danger" id="confirm-forfeit">${escapeHtml(I18n.t("btnForfeit"))}</button>
      <button class="ghost" id="cancel-forfeit">${escapeHtml(I18n.t("btnContinue"))}</button>
    </div>
  `);

  $("#confirm-forfeit").onclick = () => {
    Sfx.play("click");
    forfeitMainBattle();
  };

  $("#cancel-forfeit").onclick = () => {
    Sfx.play("click");
    hideModal();
  };
}

function forfeitMainBattle() {
  const spiderState = currentSpiderState();
  game.stage = 0;
  game.streak = 0;
  game.barya += 10;
  spiderState.currentHp = null;
  saveGame();
  hideModal();
  $("#battle").hidden = true;
  battle = null;
  arenaMode = false;
  renderHud();

  showModal(`
    <h2>${escapeHtml(I18n.t("forfeitedTitle"))}</h2>
    <p>${escapeHtml(I18n.t("forfeitedBody"))}</p>
    <div class="note">${escapeHtml(I18n.t("forfeitedNote"))}</div>
    <div class="modal-actions">
      <button class="primary" id="forfeit-ok">${escapeHtml(I18n.t("btnOk"))}</button>
    </div>
  `);

  $("#forfeit-ok").onclick = () => {
    Sfx.play("click");
    hideModal();
    renderView();
    refreshAnimatedCanvases();
  };
}

