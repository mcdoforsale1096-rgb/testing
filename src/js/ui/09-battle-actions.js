/* 09-battle-actions.js — 1430: Battle actions, events, win/loss/rewards.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

function handlePlayCard(handIndex) {
  if (!battle || battle.over || battleActionBusy) {
    return;
  }

  const card = battle.hand[handIndex];
  const stats = card ? getCardStats(card.id, card.up) : null;
  const playedCardId = card ? card.id : null;
  const ambushPending = battle.playerSpider.passive === "ambush_leap" && !battle.player.ambushUsed && !!stats && stats.t === "A";
  const prevEnemyHp = battle.enemy.hp;
  const prevEnemyBlock = battle.enemy.block;

  const played = playCard(battle, handIndex);
  if (!played) {
    return;
  }
  selectedCardIndex = null;

  // Attack cards trigger a walk-to-enemy -> strike -> walk-back sequence.
  if (stats && stats.t === "A") {
    battleActionBusy = true;
    const queued = battle.events.splice(0, battle.events.length);
    const immediateEvents = [];
    const impactEvents = [];
    queued.forEach((ev) => {
      if (ev.type === "hitEnemy" || ev.type === "weak") {
        impactEvents.push(ev);
      } else {
        immediateEvents.push(ev);
      }
    });

    setCombatAnim("player", "walk", 280);
    battleFx.playerWalkLeft = "56%";
    updateBattleDomPreservingStage({ enemyHp: prevEnemyHp, enemyBlock: prevEnemyBlock });
    processBattleEventList(immediateEvents);

    // Impact when player spider reaches the enemy
    scheduleBattleTimer(() => {
      setCombatAnim("player", stats.slam ? "jump" : "attack", stats.slam ? 520 : 340);
      flashFx("playerLungeUntil", 240);
      if (playedCardId === "venom_fang") {
        spawnProjectile("venom", "player");
      } else if (playedCardId === "silk_slam") {
        spawnProjectile("web", "player");
      }
      if (ambushPending) {
        spawnProjectile("slash-big", "player");
      }
      updateBattleDomPreservingStage();
      processBattleEventList(impactEvents);
    }, 260);

    // Walk back to home side of the stick
    scheduleBattleTimer(() => {
      if (battle.enemy.hp <= 0) {
        setCombatAnim("enemy", "death", Infinity);
      }
      setCombatAnim("player", "walk", 280);
      battleFx.playerWalkLeft = "20%";
      battleFx.playerLungeUntil = 0;
      updateBattleDomPreservingStage();
    }, 540);

    // Finish recovery and unlock controls
    scheduleBattleTimer(() => {
      battleFx.playerWalkLeft = "20%";
      setCombatAnim("player", "idle", 0);
      battleActionBusy = false;
      renderBattle();
      if (battle.over) {
        handleBattleEnd();
      }
    }, 810);
    return;
  }

  // Visual feedback for non-attack player actions (guard dome, heal glow, web)
  if (stats) {
    if (stats.t === "D") {
      setCombatAnim("player", "guard", 900);
    } else if (stats.heal) {
      setCombatAnim("player", "recover", 950);
    } else {
      setCombatAnim("player", "web", 600);
    }
  } else {
    flashFx("playerLungeUntil", 300);
  }

  renderBattle();

  if (battle.over) {
    handleBattleEnd();
  }
}

function handleEndTurn() {
  if (!battle || battle.over || battleActionBusy) {
    return;
  }

  selectedCardIndex = null;
  const intent = getCurrentIntent(battle);
  const prevPlayerHp = battle.player.hp;
  const prevPlayerBlock = battle.player.block;

  endPlayerTurn(battle);

  const queued = battle.events.splice(0, battle.events.length);
  const poisonEvents = queued.filter((ev) => ev.type === "poison");
  const actionEvents = queued.filter((ev) => ev.type !== "poison");
  const enemyAttacked = intent && intent.t === "atk" && actionEvents.some((ev) => ev.type === "hitPlayer");

  if (enemyAttacked) {
    battleActionBusy = true;
    const walkDelay = poisonEvents.length > 0 ? 180 : 0;
    const thornsDmg = actionEvents
      .filter((ev) => ev.type === "thorns" || ev.type === "hitEnemy")
      .reduce((sum, ev) => sum + (ev.amount || 0), 0);
    const preImpactEnemyHp = battle.enemy.hp + thornsDmg;

    if (poisonEvents.length > 0) {
      updateBattleDomPreservingStage({
        playerHp: prevPlayerHp,
        playerBlock: prevPlayerBlock,
        enemyHp: preImpactEnemyHp
      });
      processBattleEventList(poisonEvents);
    }

    // Enemy walks across the stick toward the player
    scheduleBattleTimer(() => {
      setCombatAnim("enemy", "walk", 280);
      battleFx.enemyWalkLeft = "42%";
      updateBattleDomPreservingStage({
        playerHp: prevPlayerHp,
        playerBlock: prevPlayerBlock,
        enemyHp: preImpactEnemyHp
      });
    }, walkDelay);

    // Enemy strikes on arrival
    scheduleBattleTimer(() => {
      setCombatAnim("enemy", "attack", 360);
      flashFx("enemyLungeUntil", 240);
      updateBattleDomPreservingStage();
      processBattleEventList(actionEvents);
    }, walkDelay + 260);

    // Enemy walks back to its perch
    scheduleBattleTimer(() => {
      if (battle.player.hp <= 0) {
        setCombatAnim("player", "death", Infinity);
      }
      setCombatAnim("enemy", "walk", 280);
      battleFx.enemyWalkLeft = "78%";
      battleFx.enemyLungeUntil = 0;
      updateBattleDomPreservingStage();
    }, walkDelay + 540);

    // Finish enemy turn and show next-turn telegraph if applicable
    scheduleBattleTimer(() => {
      battleFx.enemyWalkLeft = "78%";
      setCombatAnim("enemy", "idle", 0);
      battleActionBusy = false;
      const nextIntent = getCurrentIntent(battle);
      if (!battle.over && nextIntent && (nextIntent.t === "buff" || nextIntent.v >= 12)) {
        setCombatAnim("enemy", "telegraph", 600);
      }
      renderBattle();
      if (battle.over) {
        handleBattleEnd();
      }
    }, walkDelay + 810);
    return;
  }

  // Non-walk enemy actions (guard dome or charge aura) or poison win
  battle.events.push(...queued);
  if (intent && !(battle.over === "win" && poisonEvents.length > 0 && actionEvents.length === 0)) {
    if (intent.t === "def") {
      setCombatAnim("enemy", "guard", 950);
    } else if (intent.t === "buff") {
      setCombatAnim("enemy", "telegraph", 950);
    } else if (intent.t === "atk") {
      setCombatAnim("enemy", "attack", 400);
    } else {
      setCombatAnim("enemy", "web", 500);
    }
  }

  renderBattle();

  if (battle.over) {
    handleBattleEnd();
  }
}

function processBattleEvents() {
  if (!battle || !Array.isArray(battle.events) || battle.events.length === 0) {
    return;
  }

  const events = battle.events.splice(0, battle.events.length);
  processBattleEventList(events);
}

function processBattleEventList(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return;
  }

  events.forEach((event) => {
    switch (event.type) {
      case "card":
        Sfx.play("card");
        break;

      case "block":
        Sfx.play("block");
        flashFx("playerBlockFlashUntil", 350);
        showFloatText("player-side", I18n.t("floatBlock", { amount: event.amount || "" }), "block");
        break;

      case "enemyBlock":
        Sfx.play("shield");
        flashFx("enemyBlockFlashUntil", 350);
        showFloatText("enemy-side", I18n.t("floatBlock", { amount: event.amount || "" }), "block");
        break;

      case "heal":
        if (event.amount > 0) {
          Sfx.play("heal");
          spawnProjectile("sparkle", "player");
          showFloatText("player-side", `+${event.amount}`, "heal");
          setCombatAnim("player", "recover", 950);
        }
        break;

      case "hitEnemy":
        Sfx.play("hit");
        spawnProjectile("slash", "player");
        if (battle && battle.playerSpider.passive === "high_voltage") {
          flashFx("playerShockUntil", 380);
        }
        flashFx("enemyHurtUntil", 300);
        showFloatText("enemy-side", `-${event.amount}`, "damage");
        shakeSide("enemy-side");
        if (battle && battle.enemy.hp > 0) setCombatAnim("enemy", "hit", 600);
        break;

      case "hitPlayer":
        Sfx.play("hit");
        if (battle && battle.enemy.spider) {
          const enemyDef = getSpider(battle.enemy.id);
          if (enemyDef && enemyDef.passive === "high_voltage") {
            flashFx("enemyShockUntil", 380);
          }
        }
        flashFx("playerHurtUntil", 300);
        showFloatText("player-side", `-${event.amount}`, "damage");
        shakeSide("player-side");
        if (battle && battle.player.hp > 0) setCombatAnim("player", "hit", 600);
        break;

      case "poison":
        Sfx.play("poison");
        spawnProjectile("venomdrop", "player");
        flashFx("enemyHurtUntil", 300);
        showFloatText("enemy-side", `-${event.amount}`, "damage");
        shakeSide("enemy-side");
        if (battle && battle.enemy.hp > 0) setCombatAnim("enemy", "hit", 600);
        break;

      case "thorns":
        Sfx.play("hit");
        spawnProjectile("thorn", "player");
        flashFx("enemyHurtUntil", 300);
        showFloatText("enemy-side", `-${event.amount}`, "damage");
        shakeSide("enemy-side");
        if (battle && battle.enemy.hp > 0) setCombatAnim("enemy", "hit", 600);
        break;

      case "enemyBuff":
        Sfx.play("poison");
        showFloatText("enemy-side", I18n.t("floatBuff"), "block");
        setCombatAnim("enemy", "telegraph", 950);
        break;

      case "weak":
        Sfx.play("shield");
        spawnProjectile("web", "player");
        showFloatText("enemy-side", I18n.t("floatWeak"), "block");
        setCombatAnim("player", "web", 500);
        break;

      case "refresh":
        showFloatText("player-side", I18n.t("floatRefresh"), "block");
        break;

      default:
        break;
    }
  });
}

function spawnProjectile(kind, fromSide) {
  if (game.battleFxEnabled === false) {
    return;
  }
  const stage = document.querySelector(".battle-stage");
  if (!stage || !stage.appendChild) {
    return;
  }
  const el = document.createElement("div");
  el.className = `fx-projectile ${kind}${fromSide === "enemy" ? " from-enemy" : ""}`;
  const duration = 420 / (battleSpeed || 1);
  el.style.animationDuration = `${duration}ms`;
  stage.appendChild(el);
  window.setTimeout(() => {
    el.remove();
  }, duration + 80);
}

function showFloatText(containerId, text, kind) {
  const container = document.getElementById(containerId);
  if (!container) {
    return;
  }

  const el = document.createElement("div");
  el.className = `float-text ${kind || ""}`.trim();
  el.style.animationDuration = `${0.9 / (battleSpeed || 1)}s`;
  el.textContent = text;
  container.appendChild(el);

  window.setTimeout(() => {
    el.remove();
  }, 900 / (battleSpeed || 1));
}

function shakeSide(containerId) {
  const container = document.getElementById(containerId);
  if (!container) {
    return;
  }

  container.classList.remove("hit-shake");
  // Force reflow so the animation can replay.
  void container.offsetWidth;
  container.classList.add("hit-shake");
}

function handleBattleEnd() {
  if (!battle || !battle.over || battle.rewardClaimed) {
    return;
  }

  battle.rewardClaimed = true;
  Sfx.setLowHpWarning(false);
  Sfx.duckMusic(false);

  if (battle.over === "win") {
    Sfx.play("win");
    setCombatAnim("enemy", "death", Infinity);
    setCombatAnim("player", "idle", 0);
    handleWin();
  } else {
    Sfx.play("lose");
    setCombatAnim("player", "death", Infinity);
    setCombatAnim("enemy", "idle", 0);
    handleLoss();
  }
}

function handleWin() {
  const spiderState = currentSpiderState();
  const enemy = battle.enemy;

  if (arenaMode) {
    game.barya += 15;
    spiderState.currentHp = Math.max(1, battle.player.hp);
    saveGame();
    renderHud();

    showModal(`
      <h2>${escapeHtml(I18n.t("arenaWinTitle"))}</h2>
      <p>${escapeHtml(I18n.t("arenaWinBody"))}</p>
      <div class="note">
        <strong>${escapeHtml(I18n.t("rewardLabel"))}</strong> +₱15<br>
        <strong>${escapeHtml(I18n.t("statusLabel"))}</strong> ${escapeHtml(I18n.t("arenaWinStatus"))}
      </div>
      <div class="modal-actions">
        <button class="primary" id="arena-win-ok">${escapeHtml(I18n.t("btnOk"))}</button>
      </div>
    `);

    $("#arena-win-ok").onclick = () => {
      Sfx.play("click");
      hideModal();
      closeBattle();
    };
    return;
  }

  const reward = 25 + (game.stage * 10) + (enemy.boss ? 60 : 0);
  game.barya += reward;
  const gemReward = enemy.boss ? 15 : 2;
  game.gems += gemReward;
  game.stage += 1;
  game.streak += 1;
  spiderState.currentHp = Math.max(1, battle.player.hp);
  saveGame();
  renderHud();

  const rewardChoices = getRewardChoices(3);
  showModal(`
    <h2>${escapeHtml(I18n.t("winTitle"))}</h2>
    <p>${I18n.t("winBody", { name: escapeHtml(enemy.name) })}</p>
    <div class="note">
      <strong>${escapeHtml(I18n.t("rewardLabel"))}</strong> +₱${reward} · ${escapeHtml(I18n.t("winGems", { amount: gemReward }))}<br>
      <strong>${escapeHtml(I18n.t("progressLabel"))}</strong> ${escapeHtml(I18n.t("winProgress", { stage: game.stage + 1, streak: game.streak }))}
    </div>
    <p style="margin-top: 12px;"><strong>${escapeHtml(I18n.t("chooseRewardPrompt"))}</strong></p>
    <div class="reward-cards">
      ${rewardChoices.map((cardId) => `
        <button class="hand-card" data-reward-card="${cardId}" style="padding:0; background:transparent; border:0; box-shadow:none;">
          ${renderCardMarkup(cardId, false)}
        </button>
      `).join("")}
    </div>
    <div class="modal-actions">
      <button class="ghost" id="skip-reward">${escapeHtml(I18n.t("btnSkipReward"))}</button>
    </div>
  `);

  document.querySelectorAll("[data-reward-card]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      const cardId = button.getAttribute("data-reward-card");
      claimRewardCard(cardId);
    };
  });

  $("#skip-reward").onclick = () => {
    Sfx.unlock();
    Sfx.play("click");
    hideModal();
    closeBattle();
  };
}

function handleLoss() {
  const spiderState = currentSpiderState();

  if (arenaMode) {
    game.barya += 5;
    spiderState.currentHp = null;
    saveGame();
    renderHud();

    showModal(`
      <h2>${escapeHtml(I18n.t("arenaLoseTitle"))}</h2>
      <p>${escapeHtml(I18n.t("arenaLoseBody"))}</p>
      <div class="note">
        <strong>${escapeHtml(I18n.t("consolationLabel"))}</strong> +₱5<br>
        <strong>${escapeHtml(I18n.t("statusLabel"))}</strong> ${escapeHtml(I18n.t("arenaLoseStatus"))}
      </div>
      <div class="modal-actions">
        <button class="primary" id="arena-lose-ok">${escapeHtml(I18n.t("btnOk"))}</button>
      </div>
    `);

    $("#arena-lose-ok").onclick = () => {
      Sfx.play("click");
      hideModal();
      closeBattle();
    };
    return;
  }

  game.stage = 0;
  game.streak = 0;
  game.barya += 10;
  spiderState.currentHp = null;
  saveGame();
  renderHud();

  showModal(`
    <h2>${escapeHtml(I18n.t("loseTitle"))}</h2>
    <p>${escapeHtml(I18n.t("loseBody"))}</p>
    <div class="note">
      <strong>${escapeHtml(I18n.t("consolationLabel"))}</strong> +₱10<br>
      <strong>${escapeHtml(I18n.t("resultLabel"))}</strong> ${escapeHtml(I18n.t("loseResult"))}
    </div>
    <div class="modal-actions">
      <button class="primary" id="lose-ok">${escapeHtml(I18n.t("btnOk"))}</button>
    </div>
  `);

  $("#lose-ok").onclick = () => {
    Sfx.play("click");
    hideModal();
    closeBattle();
  };
}

function getRewardChoices(count) {
  return shuffleArray(Object.keys(CARDS).filter((id) => !CARDS[id].limited)).slice(0, count);
}

function claimRewardCard(cardId) {
  if (!CARDS[cardId]) {
    return;
  }

  game.deck.push({ id: cardId, up: 0 });
  saveGame();
  Sfx.play("coin");
  hideModal();
  closeBattle();
}
