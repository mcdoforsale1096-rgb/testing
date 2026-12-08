/* 05-menu.js — 468: Menu/Labang home + arena card.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- Menu / Labang (combined home screen) ---------- */
function renderModeCards() {
  const chapterActive = homeMode !== "free";
  return `
    <section class="panel mode-select-panel" aria-label="${escapeHtml(I18n.t("modeSelectLabel"))}">
      <div class="section-label">${escapeHtml(I18n.t("modeSelectLabel"))}</div>
      <div class="mode-cards">
        <button type="button" class="mode-card${chapterActive ? " active" : ""}" data-mode="chapter" aria-pressed="${chapterActive}">
          <span class="mode-icon" aria-hidden="true">📖</span>
          <span class="mode-title">${escapeHtml(I18n.t("modeChapter"))}</span>
          <span class="mode-sub">${escapeHtml(I18n.t("stageLabel", { stage: game.stage + 1 }))} • 🔥${game.streak}</span>
          <span class="mode-desc">${escapeHtml(I18n.t("modeChapterSub"))}</span>
        </button>
        <button type="button" class="mode-card${chapterActive ? "" : " active"}" data-mode="free" aria-pressed="${!chapterActive}">
          <span class="mode-icon" aria-hidden="true">⚔️</span>
          <span class="mode-title">${escapeHtml(I18n.t("modeFree"))}</span>
          <span class="mode-sub">${escapeHtml(I18n.t("arenaWinChip"))}</span>
          <span class="mode-desc">${escapeHtml(I18n.t("modeFreeSub"))}</span>
        </button>
      </div>
    </section>
  `;
}

function renderBossWarning(nextEnemy) {
  if (!nextEnemy || !nextEnemy.boss) {
    return "";
  }
  return `
    <div class="boss-warning" role="alert">
      <strong>⚠️ ${escapeHtml(I18n.t("bossWarningTitle"))}</strong>
      <span>${escapeHtml(I18n.t("bossWarningBody"))}</span>
    </div>
  `;
}

function renderChapterProgress(stageIndex, nextEnemy) {
  const stageNumber = stageIndex + 1;
  const segIndex = stageNumber <= 3 ? 0 : stageNumber <= 6 ? 1 : 2;
  const segKeys = ["bakuran", "poste", "talahiban"];
  const remainder = stageNumber % 5;
  const bossIn = remainder === 0 ? 0 : 5 - remainder;
  const bossText = bossIn === 0 ? "👑 BOSS" : escapeHtml(I18n.t("bossInStages", { count: bossIn }));
  const segments = segKeys.map((key, i) => {
    const mapDef = (Sprites.ALL_MAPS || []).find((m) => m.key === key) || { name: key };
    return `<span class="progress-seg${i === segIndex ? " active" : ""}">${escapeHtml(I18n.mapName(key, mapDef.name))}</span>`;
  }).join("");

  return `
    <section class="panel chapter-progress-panel">
      <div class="section-label">${escapeHtml(I18n.t("chapterProgressLabel"))}</div>
      <div class="chapter-progress-row">
        <div class="progress-stage">${escapeHtml(I18n.t("stageLabel", { stage: stageNumber }))}</div>
        <div class="progress-segments">${segments}</div>
        <div class="progress-boss${bossIn === 0 ? " is-boss" : ""}">${bossText}</div>
      </div>
      ${renderBossWarning(nextEnemy)}
    </section>
  `;
}

function renderMenu() {
  const spider = currentSpider();
  const spiderState = currentSpiderState();
  const maxHealth = maxHp(spider, spiderState);
  const currentHealth = spiderState.currentHp == null ? maxHealth : spiderState.currentHp;
  const hpPercent = Math.max(0, Math.min(100, (currentHealth / maxHealth) * 100));
  const nextEnemy = makeEnemy(game.stage);
  const mapInfo = getMapInfo(game.stage);

  return `
    <section class="panel menu-hero">
      <div class="menu-title-wrap">
        <div class="section-label">${escapeHtml(I18n.t("heroTag"))}</div>
        <h1 class="game-title">GAGAMBA</h1>
        <p class="game-subtitle">Tingting Clash</p>
      </div>

      <div class="menu-stat-strip">
        <span><strong>₱${game.barya}</strong> ${escapeHtml(I18n.t("statCoins"))}</span>
        <span><strong>🔥${game.streak}</strong> ${escapeHtml(I18n.t("statStreak"))}</span>
        <span><strong>${I18n.t("hudStagePrefix")}${game.stage + 1}</strong> ${escapeHtml(I18n.t("statStage"))}</span>
        <span><strong>🃏${game.deck.length}</strong> ${escapeHtml(I18n.t("statDeck"))}</span>
      </div>
    </section>

    ${renderModeCards()}

    ${homeMode === "free" ? "" : `
    ${renderChapterProgress(game.stage, nextEnemy)}
    <section class="panel">
      <div class="section-label">${escapeHtml(I18n.t("homeArenaLabel"))}</div>
      <div class="map-frame">
        <canvas class="map-canvas" data-map-key="${escapeHtml(mapInfo.key)}" width="640" height="360" aria-label="Arena map"></canvas>
        ${Sprites.platformForMap(mapInfo.key) ? `<img class="map-frame-platform px" src="${escapeHtml(Sprites.platformForMap(mapInfo.key))}" alt="">` : ""}
      </div>
      <div class="map-caption">
        <span><strong>${escapeHtml(I18n.t("mapLabel"))}</strong> ${escapeHtml(mapInfo.name)}</span>
        <span>${escapeHtml(I18n.t("stageLabel", { stage: game.stage + 1 }))}</span>
      </div>
    </section>

    <section class="panel">
      <div class="matchbox">
        <div class="matchbox-label">${escapeHtml(I18n.t("matchboxOwner", { name: spider.name }))}</div>
        <div class="sprite-wrap">
          <canvas id="home-spider-canvas" class="px" width="128" height="96" aria-label="Current spider sprite"></canvas>
        </div>
        <div class="platform-stick"></div>
      </div>

      <h2 class="panel-title" style="margin-top: 12px;">${escapeHtml(spider.name)}</h2>
      <p class="panel-subtitle">${escapeHtml(spider.englishName)} • ${escapeHtml(I18n.spiderPassiveLabel(spider))}</p>

      <div class="stat-grid">
        <div class="stat-box">
          <span class="label">${escapeHtml(I18n.t("statLevel"))}</span>
          <span class="value">${spiderLevel(spiderState)}</span>
        </div>
        <div class="stat-box">
          <span class="label">${escapeHtml(I18n.t("statAttack"))}</span>
          <span class="value">+${attackBonus(spider, spiderState)}</span>
        </div>
        <div class="stat-box">
          <span class="label">${escapeHtml(I18n.t("statEnergy"))}</span>
          <span class="value">${spider.energy}</span>
        </div>
      </div>

      <div class="hp-row">
        <div class="bar" aria-label="HP bar">
          <span class="bar-fill hp" style="width: ${hpPercent}%"></span>
        </div>
        <div class="hp-text">${currentHealth}/${maxHealth} HP</div>
      </div>

      <div class="note">
        <strong>${escapeHtml(I18n.t("passiveLabel"))}</strong> ${escapeHtml(I18n.spiderPassiveDesc(spider))}
      </div>

      <button class="primary big-action" id="btn-start-battle">${escapeHtml(I18n.t("btnFight"))}</button>
      <button class="sub-action" id="btn-heal-home" ${currentHealth >= maxHealth || game.barya < 15 ? "disabled" : ""}>
        ${currentHealth >= maxHealth ? escapeHtml(I18n.t("btnFullHp")) : escapeHtml(I18n.t("btnHealHome"))}
      </button>
    </section>

    <section class="panel">
      <div class="section-label">${escapeHtml(I18n.t("nextOpponentLabel"))}</div>
      <div class="row" style="align-items: flex-start;">
        <div style="flex: 0 0 96px;">
          <div class="sprite-wrap small">
            <canvas id="next-enemy-canvas" class="px" width="128" height="96" aria-label="Next enemy"></canvas>
          </div>
        </div>
        <div>
          <h3 class="panel-title" style="margin-bottom: 4px;">${escapeHtml(nextEnemy.name)}</h3>
          <p class="panel-subtitle">HP ${nextEnemy.maxHp}${nextEnemy.boss ? escapeHtml(I18n.t("hpBossSuffix")) : ""}</p>
          <div class="chip-row">
            <span class="chip warn">${escapeHtml(I18n.t("intentPrefix", { intent: describeIntent(nextEnemy.pattern[0]) }))}</span>
            <span class="chip">${escapeHtml(I18n.t("stageLabel", { stage: game.stage + 1 }))}</span>
          </div>
          <p class="muted" style="margin-top: 8px;">${escapeHtml(I18n.t("menuTip"))}</p>
        </div>
      </div>
    </section>
    `}

    ${homeMode === "free" ? renderArenaCard() : ""}

    <p class="menu-legal muted small">
      <button class="link-btn" id="menu-eula">EULA</button>
      <span aria-hidden="true">•</span>
      <button class="link-btn" id="menu-terms">Terms &amp; Conditions</button>
    </p>
  `;
}

function bindMenuEvents() {
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.onclick = () => {
      const mode = button.getAttribute("data-mode");
      if (mode !== "chapter" && mode !== "free") {
        return;
      }
      Sfx.unlock();
      if (mode === homeMode) {
        return;
      }
      homeMode = mode;
      game.homeMode = mode;
      saveGame();
      Sfx.play("click");
      renderView();
      refreshAnimatedCanvases();
    };
  });

  const startButton = $("#btn-start-battle");
  if (startButton) {
    startButton.onclick = () => {
      Sfx.unlock();
      Sfx.play("click");
      startMainBattle();
    };
  }

  const healButton = $("#btn-heal-home");
  if (healButton) {
    healButton.onclick = () => {
      Sfx.unlock();
      healCurrentSpider();
    };
  }

  const arenaOppPrevButton = $("#arena-opp-prev");
  if (arenaOppPrevButton) {
    arenaOppPrevButton.onclick = () => cycleArenaOpponent(-1);
  }

  const arenaOppNextButton = $("#arena-opp-next");
  if (arenaOppNextButton) {
    arenaOppNextButton.onclick = () => cycleArenaOpponent(1);
  }

  const arenaPrevButton = $("#arena-prev");
  if (arenaPrevButton) {
    arenaPrevButton.onclick = () => cycleArena(-1);
  }

  const arenaNextButton = $("#arena-next");
  if (arenaNextButton) {
    arenaNextButton.onclick = () => cycleArena(1);
  }

  const arenaButton = $("#btn-start-arena");
  if (arenaButton) {
    arenaButton.onclick = () => {
      Sfx.unlock();
      Sfx.play("click");
      startArenaBattle();
    };
  }

  const nextEnemyCanvas = $("#next-enemy-canvas");
  if (nextEnemyCanvas) {
    const nextEnemy = makeEnemy(game.stage);
    drawSpriteCanvas(nextEnemyCanvas, {
      id: nextEnemy.id || "enemy",
      color: nextEnemy.color,
      anim: "idle",
      animTime: nowMs / 1000,
      width: 128,
      height: 96,
      scale: 4,
      sideSprite: true
    });
  }

  document.querySelectorAll("[data-map-key]").forEach((canvas) => {
    drawMapCanvas(canvas, canvas.getAttribute("data-map-key"));
  });

  const homeSprite = $("#home-spider-canvas");
  if (homeSprite) {
    const spider = currentSpider();
    drawSpriteCanvas(homeSprite, { id: spider.id, color: spider.color, anim: "idle", animTime: nowMs / 1000, width: 128, height: 96, scale: 4 });
  }

  const menuEula = $("#menu-eula");
  if (menuEula) {
    menuEula.onclick = () => { Sfx.unlock(); Sfx.play("click"); showLegal("eula"); };
  }
  const menuTerms = $("#menu-terms");
  if (menuTerms) {
    menuTerms.onclick = () => { Sfx.unlock(); Sfx.play("click"); showLegal("terms"); };
  }
}

function cycleArena(dir) {
  const maps = Sprites.ALL_MAPS || [];
  if (!maps.length) {
    return;
  }
  let index = maps.findIndex((m) => m.key === arenaMapKey);
  if (index < 0) {
    index = 0;
  }
  arenaMapKey = maps[(index + dir + maps.length) % maps.length].key;
  game.arenaMapKey = arenaMapKey;
  saveGame();
  Sfx.unlock();
  Sfx.play("click");
  renderView();
  refreshAnimatedCanvases();
}

function cycleArenaOpponent(dir) {
  const pool = getArenaOpponentPool();
  if (!pool.length) {
    return;
  }
  let index = pool.findIndex((s) => s.id === arenaOpponentId);
  if (index < 0) {
    index = 0;
  }
  arenaOpponentId = pool[(index + dir + pool.length) % pool.length].id;
  Sfx.unlock();
  Sfx.play("click");
  renderView();
  refreshAnimatedCanvases();
}

function renderArenaCard() {
  ensureArenaOpponent();

  const player = currentSpider();
  const playerState = currentSpiderState();
  const playerMax = maxHp(player, playerState);
  const playerHp = playerState.currentHp == null ? playerMax : playerState.currentHp;
  const opponent = getSpider(arenaOpponentId);
  const opponentPreview = makeSpiderEnemy(arenaOpponentId, Math.floor(game.stage / 2));
  const currentMap = (Sprites.ALL_MAPS || []).find((m) => m.key === arenaMapKey) || { key: arenaMapKey, name: arenaMapKey };
  const arenaPlatformImg = Sprites.platformForMap(arenaMapKey);

  return `
    <section class="panel">
      <div class="section-label">${escapeHtml(I18n.t("arenaLabel"))}</div>
      <h3 class="panel-title">${escapeHtml(I18n.t("arenaTitle"))}</h3>
      <p class="panel-subtitle">${escapeHtml(I18n.t("arenaSubtitle"))}</p>

      <div class="map-frame" style="margin-top: 10px;">
        <canvas class="map-canvas" data-map-key="${escapeHtml(arenaMapKey)}" width="640" height="360" aria-label="Selected arena"></canvas>
        ${arenaPlatformImg ? `<img class="map-frame-platform px" src="${escapeHtml(arenaPlatformImg)}" alt="">` : ""}
      </div>

      <div class="row" style="align-items: flex-end; margin-top: 10px;">
        <div style="text-align: center;">
          <div class="sprite-wrap small">
            <canvas id="arena-player-canvas" class="px" width="128" height="96" aria-label="Arena player"></canvas>
          </div>
          <div class="muted small"><strong>${escapeHtml(player.name)}</strong><br>${playerHp}/${playerMax} HP</div>
        </div>
        <div style="flex: 0 0 44px; text-align: center; color: var(--gold-2); font-size: 20px; font-weight: 700;">VS</div>
        <div style="text-align: center;">
          <div class="sprite-wrap small">
            <canvas id="arena-enemy-canvas" class="px" width="128" height="96" aria-label="Arena opponent"></canvas>
          </div>
          <div class="muted small"><strong>${escapeHtml(opponent.name)}</strong><br>${opponentPreview.maxHp} HP</div>
        </div>
      </div>

      <div class="muted small" style="margin-top: 10px; margin-bottom: 6px;">${escapeHtml(I18n.t("arenaChooseOpponent"))}</div>
      <div class="arena-picker-row">
        <button type="button" class="arena-arrow" id="arena-opp-prev" aria-label="${escapeHtml(I18n.t("arenaOppPrevLabel"))}">◀</button>
        <div class="arena-current"><span aria-hidden="true">🕷️</span><span>${escapeHtml(opponent.name)}</span></div>
        <button type="button" class="arena-arrow" id="arena-opp-next" aria-label="${escapeHtml(I18n.t("arenaOppNextLabel"))}">▶</button>
      </div>

      <div class="muted small" style="margin-top: 10px; margin-bottom: 6px;">${escapeHtml(I18n.t("arenaChooseMap"))}</div>
      <div class="arena-picker-row">
        <button type="button" class="arena-arrow" id="arena-prev" aria-label="${escapeHtml(I18n.t("arenaPrevLabel"))}">◀</button>
        <div class="arena-current"><span aria-hidden="true">🏟️</span><span>${escapeHtml(I18n.mapName(currentMap.key, currentMap.name))}</span></div>
        <button type="button" class="arena-arrow" id="arena-next" aria-label="${escapeHtml(I18n.t("arenaNextLabel"))}">▶</button>
      </div>

      <div class="chip-row">
        <span class="chip good">${escapeHtml(I18n.t("arenaWinChip"))}</span>
        <span class="chip warn">${escapeHtml(I18n.t("arenaLossChip"))}</span>
        <span class="chip">${escapeHtml(I18n.t("arenaNoLossChip"))}</span>
      </div>

      <button class="sub-action" id="btn-heal-home" ${playerHp >= playerMax || game.barya < 15 ? "disabled" : ""}>
        ${playerHp >= playerMax ? escapeHtml(I18n.t("btnFullHp")) : escapeHtml(I18n.t("btnHealHome"))}
      </button>
      <button class="primary sub-action" id="btn-start-arena">${escapeHtml(I18n.t("btnFreeFight"))}</button>
    </section>
  `;
}

function healCurrentSpider() {
  const spider = currentSpider();
  const spiderState = currentSpiderState();
  const maxHealth = maxHp(spider, spiderState);
  const currentHealth = spiderState.currentHp == null ? maxHealth : spiderState.currentHp;

  if (game.barya < 15 || currentHealth >= maxHealth) {
    return;
  }

  game.barya -= 15;
  spiderState.currentHp = Math.min(maxHealth, currentHealth + 15);
  saveGame();
  Sfx.play("heal");
  renderHud();
  renderView();
  refreshAnimatedCanvases();
}
