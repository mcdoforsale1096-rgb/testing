/* 08-battle-render.js — 1101: Battle setup + rendering.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- Battle ---------- */
function describeIntent(intent) {
  if (!intent) {
    return I18n.t("intentUnknown");
  }

  if (intent.t === "atk") {
    if (intent.v >= 12) {
      return I18n.t("intentHeavyCharge", { val: intent.v });
    }
    return I18n.t("intentAttack", { val: intent.v });
  }

  if (intent.t === "def") {
    return I18n.t("intentDefend", { val: intent.v });
  }

  if (intent.t === "buff") {
    return intent.detail ? I18n.t("intentChargeDetail", { detail: intent.detail }) : I18n.t("intentCharge");
  }

  return I18n.t("intentUnknown");
}

function intentClass(intent) {
  if (!intent) return "";
  if (intent.t === "atk") return "attack";
  if (intent.t === "def") return "defend";
  return "buff";
}

function resetBattleFx() {
  clearBattleTimers();
  battleFx = createBattleFx();
}

function startMainBattle() {
  arenaMode = false;
  const spider = currentSpider();
  const spiderState = currentSpiderState();
  const enemy = makeEnemy(game.stage);

  battle = createBattleState(spider, spiderState, game.deck, enemy);
  stopOfferCountdown();
  selectedCardIndex = null;
  Sfx.play("card");
  Sfx.duckMusic(true);
  resetBattleFx();
  // Telegraph if enemy opens with a big/buff intent.
  const openingIntent = getCurrentIntent(battle);
  if (openingIntent && (openingIntent.t === "buff" || openingIntent.v >= 10)) {
    setCombatAnim("enemy", "telegraph", 400);
  }

  $("#battle").hidden = false;
  renderBattle();
}

function startArenaBattle() {
  ensureArenaOpponent();
  arenaMode = true;

  const spider = currentSpider();
  const spiderState = currentSpiderState();
  const enemy = makeSpiderEnemy(arenaOpponentId, Math.floor(game.stage / 2));

  battle = createBattleState(spider, spiderState, game.deck, enemy);
  stopOfferCountdown();
  selectedCardIndex = null;
  Sfx.play("card");
  Sfx.duckMusic(true);
  resetBattleFx();
  const openingIntent = getCurrentIntent(battle);
  if (openingIntent && (openingIntent.t === "buff" || openingIntent.v >= 10)) {
    setCombatAnim("enemy", "telegraph", 400);
  }

  $("#battle").hidden = false;
  renderBattle();
}

function closeBattle() {
  clearBattleTimers();
  $("#hud").classList.remove("hud-hidden");
  Sfx.setLowHpWarning(false);
  Sfx.duckMusic(false);
  $("#battle").hidden = true;
  battle = null;
  arenaMode = false;
  renderHud();
  renderView();
  refreshAnimatedCanvases();
}

function renderEnergyPips() {
  if (!battle) {
    return "";
  }
  const pips = Array.from({ length: battle.player.maxEnergy }, (_, i) =>
    `<span class="energy-pip${i < battle.player.energy ? " filled" : ""}"></span>`
  ).join("");
  return `${pips}<span class="energy-num">⚡${battle.player.energy}/${battle.player.maxEnergy}</span>`;
}

function isRefreshDisabled() {
  return !battle || battle.over || battleActionBusy || battle.hand.length === 0 || battle.refreshUsed || battle.player.energy < 1;
}

function updateBattleControls() {
  if (!battle) {
    return;
  }
  const energyEl = $("#battle-energy");
  if (energyEl) {
    energyEl.innerHTML = renderEnergyPips();
    energyEl.setAttribute("aria-label", `Energy ${battle.player.energy}/${battle.player.maxEnergy}`);
  }
  const drawEl = $("#pile-draw");
  if (drawEl) {
    drawEl.textContent = `🂠 ${I18n.t("pileDraw", { count: battle.drawPile.length })}`;
  }
  const discardEl = $("#pile-discard");
  if (discardEl) {
    discardEl.textContent = `🗑 ${I18n.t("pileDiscard", { count: battle.discardPile.length })}`;
  }
  const refreshBtn = $("#btn-refresh");
  if (refreshBtn) {
    refreshBtn.disabled = isRefreshDisabled();
  }
  const playBtn = $("#btn-play-selected");
  if (playBtn) {
    playBtn.disabled = selectedCardIndex == null || battleActionBusy || !!battle.over;
  }
  const endTurnBtn = $("#btn-end-turn");
  if (endTurnBtn) {
    endTurnBtn.disabled = !!(battleActionBusy || battle.over);
  }
}

function bindHandButtons() {
  document.querySelectorAll("#battle [data-play-card]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      Sfx.play("click");
      selectHandCard(Number(button.getAttribute("data-play-card")));
    };
  });
}

function showDiscardPile() {
  if (!battle) {
    return;
  }
  const cards = battle.discardPile.map((card) => renderCardMarkup(card.id, !!card.up)).join("");
  showModal(`
    <h2>${escapeHtml(I18n.t("pileDiscard", { count: battle.discardPile.length }))}</h2>
    ${cards ? `<div class="cards-grid">${cards}</div>` : `<p class="muted">${escapeHtml(I18n.t("discardEmpty"))}</p>`}
    <div class="modal-actions">
      <button class="primary" id="discard-close">${escapeHtml(I18n.t("btnGotIt"))}</button>
    </div>
  `);
  $("#discard-close").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    hideModal();
  };
}

function renderBattle() {
  if (!battle) {
    return;
  }

  $("#hud").classList.add("hud-hidden");

  const player = battle.player;
  const enemy = battle.enemy;
  if (selectedCardIndex != null && (battle.over || selectedCardIndex >= battle.hand.length)) {
    selectedCardIndex = null;
  }
  Sfx.setLowHpWarning(!battle.over && player.hp > 0 && player.hp <= Math.ceil(player.maxHp * 0.25));
  const intent = getCurrentIntent(battle);
  const mapInfo = getBattleMapInfo();
  const platformImg = Sprites.platformForMap(mapInfo.key);
  const playerHpPercent = Math.max(0, Math.min(100, (Math.max(0, player.hp) / player.maxHp) * 100));
  const enemyHpPercent = Math.max(0, Math.min(100, (Math.max(0, enemy.hp) / enemy.maxHp) * 100));

  $("#battle").innerHTML = `
    <div class="battle-topbar">
      <button class="ghost" id="btn-battle-exit">${escapeHtml(I18n.t("btnLeave"))}</button>
      <div class="battle-title">${arenaMode ? escapeHtml(I18n.t("battleArenaTitle")) : escapeHtml(I18n.t("battleStageTitle", { stage: game.stage + 1 }))} • ${escapeHtml(I18n.t("battleTurnTitle", { turn: battle.turn }))}</div>
      <button class="ghost" id="btn-battle-speed" aria-label="${escapeHtml(I18n.t("settingsSpeed"))}">${battleSpeed}×</button>
      <button class="ghost" id="btn-battle-help">?</button>
    </div>

    <div class="battle-hud-row">
      <div class="battle-hud player">
        <div class="battle-info">
          <h3 class="battle-name">${escapeHtml(battle.playerSpider.name)}</h3>
          <div class="bar">
            <span class="bar-fill hp" style="width: ${playerHpPercent}%"></span>
          </div>
          <div class="battle-hp-text">${Math.max(0, player.hp)}/${player.maxHp} HP ${player.block > 0 ? escapeHtml(I18n.t("hpBlockSuffix", { block: player.block })) : ""}</div>
        </div>
      </div>

      <div class="battle-hud enemy">
        <div class="battle-info">
          <h3 class="battle-name">${escapeHtml(enemy.name)}</h3>
          <div class="bar">
            <span class="bar-fill enemy" style="width: ${enemyHpPercent}%"></span>
          </div>
          <div class="battle-hp-text">${Math.max(0, enemy.hp)}/${enemy.maxHp} HP ${enemy.block > 0 ? escapeHtml(I18n.t("hpBlockSuffix", { block: enemy.block })) : ""}</div>
          <div class="intent-badge ${intentClass(intent)}" id="enemy-intent">${escapeHtml(describeIntent(intent))}</div>
        </div>
      </div>
    </div>

    <div class="battle-scene">
      <canvas class="map-canvas" id="battle-map-canvas" data-map-key="${escapeHtml(mapInfo.key)}" width="640" height="360" aria-label="Battle map"></canvas>

      <div class="battle-overlay">
        <div class="battle-stage ${platformImg ? "has-platform" : ""}" aria-hidden="true">
          ${platformImg
            ? `<img class="stage-platform px" src="${escapeHtml(platformImg)}" alt="">`
            : `<div class="tingting-stick"></div>
               <span class="tingting-knot k1"></span>
               <span class="tingting-knot k2"></span>
               <span class="tingting-knot k3"></span>`}

          <div class="stick-fighter player ${fxActive("playerLungeUntil") ? "lunge-player" : ""}" id="player-side" style="left: ${battleFx.playerWalkLeft || "20%"};">
            <canvas id="battle-player-canvas" class="px" width="128" height="96" aria-label="Player spider"></canvas>
          </div>
          <div class="stick-fighter enemy ${fxActive("enemyLungeUntil") ? "lunge-enemy" : ""}" id="enemy-side" style="left: ${battleFx.enemyWalkLeft || "78%"};">
            <canvas id="battle-enemy-canvas" class="px" width="128" height="96" aria-label="Enemy spider"></canvas>
          </div>
        </div>
      </div>
    </div>

    ${!battle.over && player.hp > 0 && player.hp <= Math.ceil(player.maxHp * 0.25) && game.battleFxEnabled !== false ? `<div class="battle-lowhp-vignette" aria-hidden="true"></div>` : ""}

    <div class="status-row" id="battle-status-row">
      ${renderBattleStatuses()}
    </div>

    <div class="battle-controls">
      <div class="battle-controls-row">
        <div class="energy-pips" id="battle-energy" role="img" aria-label="Energy ${player.energy}/${player.maxEnergy}">${renderEnergyPips()}</div>
        <div class="pile-chips">
          <span class="pile-chip" id="pile-draw">🂠 ${escapeHtml(I18n.t("pileDraw", { count: battle.drawPile.length }))}</span>
          <button type="button" class="pile-chip pile-discard-btn" id="pile-discard" aria-label="${escapeHtml(I18n.t("pileDiscard", { count: battle.discardPile.length }))}">🗑 ${escapeHtml(I18n.t("pileDiscard", { count: battle.discardPile.length }))}</button>
        </div>
      </div>
      <div class="battle-actions-row">
        <button class="ghost battle-refresh-btn" id="btn-refresh" ${isRefreshDisabled() ? "disabled" : ""}>🔄 ${escapeHtml(I18n.t("btnRefresh"))} <span class="refresh-cost">1⚡</span></button>
        <button class="primary play-card-btn" id="btn-play-selected" ${(selectedCardIndex == null || battleActionBusy || battle.over) ? "disabled" : ""}>▶ ${escapeHtml(I18n.t("btnPlaySelected"))}</button>
        <button class="primary end-turn-btn" id="btn-end-turn" ${(battleActionBusy || battle.over) ? "disabled" : ""}>${escapeHtml(I18n.t("btnEndTurn"))}</button>
      </div>
    </div>

    <div class="hand" id="battle-hand">
      ${renderBattleHand()}
    </div>
  `;

  bindBattleEvents();
  refreshAnimatedCanvases();
  processBattleEvents();
}

function updateBattleDomPreservingStage(overrides) {
  if (!battle) return;
  const opts = overrides || {};
  const player = battle.player;
  const enemy = battle.enemy;
  const eHp = opts.enemyHp != null ? opts.enemyHp : enemy.hp;
  const eBlock = opts.enemyBlock != null ? opts.enemyBlock : enemy.block;
  const pHp = opts.playerHp != null ? opts.playerHp : player.hp;
  const pBlock = opts.playerBlock != null ? opts.playerBlock : player.block;

  const playerSide = $("#player-side");
  const enemySide = $("#enemy-side");
  if (playerSide) {
    playerSide.style.left = battleFx.playerWalkLeft || "20%";
    playerSide.classList.toggle("lunge-player", fxActive("playerLungeUntil"));
  }
  if (enemySide) {
    enemySide.style.left = battleFx.enemyWalkLeft || "78%";
    enemySide.classList.toggle("lunge-enemy", fxActive("enemyLungeUntil"));
  }

  const enemyFill = $("#battle .bar-fill.enemy");
  if (enemyFill) {
    enemyFill.style.width = `${Math.max(0, Math.min(100, (Math.max(0, eHp) / enemy.maxHp) * 100))}%`;
  }
  const enemyHpText = $("#battle .battle-hud.enemy .battle-hp-text");
  if (enemyHpText) {
    enemyHpText.textContent = `${Math.max(0, eHp)}/${enemy.maxHp} HP ${eBlock > 0 ? I18n.t("hpBlockSuffix", { block: eBlock }) : ""}`.trim();
  }

  const playerFill = $("#battle .bar-fill.hp");
  if (playerFill) {
    playerFill.style.width = `${Math.max(0, Math.min(100, (Math.max(0, pHp) / player.maxHp) * 100))}%`;
  }
  const playerHpText = $("#battle .battle-hud.player .battle-hp-text");
  if (playerHpText) {
    playerHpText.textContent = `${Math.max(0, pHp)}/${player.maxHp} HP ${pBlock > 0 ? I18n.t("hpBlockSuffix", { block: pBlock }) : ""}`.trim();
  }

  const intentEl = $("#enemy-intent");
  if (intentEl) {
    const intent = getCurrentIntent(battle);
    intentEl.className = `intent-badge ${intentClass(intent)}`.trim();
    intentEl.textContent = describeIntent(intent);
  }

  const statusRow = $("#battle-status-row");
  if (statusRow) statusRow.innerHTML = renderBattleStatuses();

  updateBattleControls();

  const handEl = $("#battle-hand");
  if (handEl) {
    const savedScrollLeft = handEl.scrollLeft || 0;
    handEl.innerHTML = renderBattleHand();
    if (savedScrollLeft) {
      handEl.scrollLeft = savedScrollLeft;
    }
    bindHandButtons();
  }

  refreshAnimatedCanvases();
}

function renderBattleStatuses() {
  if (!battle) {
    return "";
  }

  const player = battle.player;
  const enemy = battle.enemy;
  const chips = [];

  if (player.block > 0) {
    chips.push(`<span class="status-pill good">${escapeHtml(I18n.t("statusBlock", { val: player.block }))}</span>`);
  }
  if (player.retainedBlock > 0) {
    chips.push(`<span class="status-pill">${escapeHtml(I18n.t("statusRetain", { val: player.retainedBlock }))}</span>`);
  }
  if (player.thorns > 0) {
    chips.push(`<span class="status-pill warn">${escapeHtml(I18n.t("statusThorns", { val: player.thorns }))}</span>`);
  }
  if (enemy.weak > 0) {
    chips.push(`<span class="status-pill warn">${escapeHtml(I18n.t("statusEnemyWeak", { val: enemy.weak }))}</span>`);
  }
  if (enemy.poison > 0) {
    chips.push(`<span class="status-pill bad">${escapeHtml(I18n.t("statusPoison", { val: enemy.poison }))}</span>`);
  }
  if (enemy.strength > 0) {
    chips.push(`<span class="status-pill bad">${escapeHtml(I18n.t("statusEnemyStrength", { val: enemy.strength }))}</span>`);
  }

  if (chips.length === 0) {
    return `<span class="muted small">${escapeHtml(I18n.t("noActiveStatus"))}</span>`;
  }

  return chips.join("");
}

function renderBattleHand() {
  if (!battle) {
    return "";
  }

  return battle.hand.map((card, index) => {
    const stats = getCardStats(card.id, card.up);
    const disabled = !stats || battle.player.energy < stats.c || !!battle.over || battleActionBusy;
    return `
      <button class="hand-card${index === selectedCardIndex ? " selected" : ""}" data-play-card="${index}" ${disabled ? "disabled" : ""} aria-label="${escapeHtml(I18n.t("playCardAria", { name: getCardName(card.id, card.up) }))}">
        ${renderCardMarkup(card.id, !!card.up, { disabled: disabled })}
      </button>
    `;
  }).join("");
}

function selectHandCard(index) {
  if (!battle || battle.over || battleActionBusy) {
    return;
  }
  selectedCardIndex = selectedCardIndex === index ? null : index;
  document.querySelectorAll("[data-play-card]").forEach((button) => {
    button.classList.toggle("selected", Number(button.getAttribute("data-play-card")) === selectedCardIndex);
  });
  const playButton = $("#btn-play-selected");
  if (playButton) {
    playButton.disabled = selectedCardIndex == null;
  }
}

function bindBattleEvents() {
  const exitButton = $("#btn-battle-exit");
  if (exitButton) {
    exitButton.onclick = () => {
      Sfx.unlock();
      Sfx.play("click");
      confirmExitBattle();
    };
  }

  const helpButton = $("#btn-battle-help");
  if (helpButton) {
    helpButton.onclick = () => {
      Sfx.unlock();
      Sfx.play("click");
      showHowToPlay(true);
    };
  }

  const intentEl = $("#enemy-intent");
  if (intentEl) {
    intentEl.style.cursor = "pointer";
    intentEl.onclick = () => {
      Sfx.unlock();
      Sfx.play("click");
      showModal(`
        <h2>${escapeHtml(I18n.t("intentDetailTitle"))}</h2>
        <p>${escapeHtml(I18n.t("intentDetailBody"))}</p>
        <div class="modal-actions">
          <button class="primary" id="intent-detail-close">${escapeHtml(I18n.t("btnGotIt"))}</button>
        </div>
      `);
      $("#intent-detail-close").onclick = () => {
        Sfx.play("click");
        hideModal();
      };
    };
  }

  const endTurnButton = $("#btn-end-turn");
  if (endTurnButton) {
    endTurnButton.onclick = () => {
      Sfx.unlock();
      handleEndTurn();
    };
  }

  bindHandButtons();

  const refreshButton = $("#btn-refresh");
  if (refreshButton) {
    refreshButton.onclick = () => {
      Sfx.unlock();
      if (!refreshHand(battle)) {
        return;
      }
      selectedCardIndex = null;
      Sfx.play("card");
      renderBattle();
    };
  }

  const discardButton = $("#pile-discard");
  if (discardButton) {
    discardButton.onclick = () => {
      Sfx.unlock();
      Sfx.play("click");
      showDiscardPile();
    };
  }

  const playSelectedButton = $("#btn-play-selected");
  if (playSelectedButton) {
    playSelectedButton.onclick = () => {
      Sfx.unlock();
      if (selectedCardIndex == null) {
        return;
      }
      handlePlayCard(selectedCardIndex);
    };
  }

  const speedButton = $("#btn-battle-speed");
  if (speedButton) {
    speedButton.onclick = () => {
      Sfx.unlock();
      battleSpeed = battleSpeed === 2 ? 1 : 2;
      game.battleSpeed = battleSpeed;
      saveGame();
      speedButton.textContent = `${battleSpeed}×`;
      Sfx.play("click");
    };
  }
}
