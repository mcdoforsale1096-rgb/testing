/* 06-kahon.js — 748: Kahon (spider shop/upgrades).
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- Kahon ---------- */
function renderKahon() {
  const cards = SPIDERS.map((spider) => {
    const state = getSpiderState(game, spider.id);
    const owned = !!state.owned;
    const equipped = game.equipped === spider.id;
    const hpCost = 30 * ((state.hpLv || 0) + 1);
    const atkCost = 60 * ((state.atkLv || 0) + 1);
    const maxHealth = maxHp(spider, state);
    const limitedActive = spider.limited && isReynaOfferActive();

    return `
      <section class="panel">
        <div class="row" style="align-items: flex-start;">
          <div style="flex: 0 0 96px;">
            <div class="matchbox" style="padding: 8px;">
              <div class="sprite-wrap small">
                <canvas class="px js-spider-sprite" data-sprite-id="${escapeHtml(spider.id)}" data-sprite-color="${escapeHtml(spider.color)}" width="128" height="96" aria-label="${escapeHtml(spider.name)}"></canvas>
              </div>
              <div class="platform-stick"></div>
            </div>
          </div>
          <div style="flex: 1;">
            <div class="chip-row" style="margin-top: 0;">
              ${equipped ? `<span class="chip good">${escapeHtml(I18n.t("chipEquipped"))}</span>` : ""}
              ${!owned ? `<span class="chip warn">${escapeHtml(I18n.t("chipLocked"))}</span>` : `<span class="chip">${escapeHtml(I18n.t("chipOwned"))}</span>`}
              ${spider.limited && !owned ? `<span class="chip warn">${escapeHtml(I18n.t(limitedActive ? "limitedSpiderBadge" : "limitedEnded"))}</span>` : ""}
            </div>
            <h3 class="panel-title" style="margin: 8px 0 4px;">${escapeHtml(spider.name)}</h3>
            <p class="panel-subtitle">${escapeHtml(spider.englishName)}</p>
            <p class="muted" style="margin-top: 8px;"><strong>${escapeHtml(I18n.spiderPassiveLabel(spider))}:</strong> ${escapeHtml(I18n.spiderPassiveDesc(spider))}</p>
            ${spider.limited && limitedActive && !owned ? `<p class="muted small">⏰ ${escapeHtml(I18n.t("limitedEndsIn"))} <span class="offer-countdown"></span></p>` : ""}
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-box"><span class="label">HP</span><span class="value">${maxHealth}</span></div>
          <div class="stat-box"><span class="label">ATK</span><span class="value">+${attackBonus(spider, state)}</span></div>
          <div class="stat-box"><span class="label">${escapeHtml(I18n.t("statEnergy"))}</span><span class="value">${spider.energy}</span></div>
        </div>

        <div class="action-row">
          ${owned
            ? `
              <button class="${equipped ? "ghost" : "primary"}" data-equip="${spider.id}" ${equipped ? "disabled" : ""}>${equipped ? escapeHtml(I18n.t("btnEquipped")) : escapeHtml(I18n.t("btnEquip"))}</button>
              <button data-upgrade-hp="${spider.id}" ${game.barya < hpCost ? "disabled" : ""}>${escapeHtml(I18n.t("btnUpgradeHp", { cost: hpCost }))}</button>
              <button data-upgrade-atk="${spider.id}" ${game.barya < atkCost ? "disabled" : ""}>${escapeHtml(I18n.t("btnUpgradeAtk", { cost: atkCost }))}</button>
            `
            : spider.limited
              ? (limitedActive
                  ? `<button class="primary" data-buy-spider="${spider.id}" ${(game.gems || 0) < spider.gemPrice ? "disabled" : ""}>${escapeHtml(I18n.t("btnBuyGems", { cost: spider.gemPrice }))}</button>`
                  : `<button class="ghost" disabled>${escapeHtml(I18n.t("limitedEnded"))}</button>`)
              : `
              <button class="primary" data-buy-spider="${spider.id}" ${game.barya < spider.cost ? "disabled" : ""}>${escapeHtml(I18n.t("btnBuy", { cost: spider.cost }))}</button>
            `
          }
        </div>
      </section>
    `;
  }).join("");

  return `
    <section class="panel">
      <div class="section-label">${escapeHtml(I18n.t("kahonLabel"))}</div>
      <h2 class="panel-title">${escapeHtml(I18n.t("kahonTitle"))}</h2>
      <p class="panel-subtitle">${escapeHtml(I18n.t("kahonSubtitle"))}</p>
      <p class="muted small">💎 ${game.gems || 0} ${escapeHtml(I18n.t("gemsLabel"))}</p>
    </section>
    ${cards}
  `;
}

function bindKahonEvents() {
  startOfferCountdown();

  $("#view").querySelectorAll(".js-spider-sprite").forEach((canvas) => {
    drawSpriteCanvas(canvas, {
      id: canvas.getAttribute("data-sprite-id"),
      color: canvas.getAttribute("data-sprite-color"),
      anim: "idle",
      animTime: nowMs / 1000,
      width: 128,
      height: 96,
      scale: 4
    });
  });

  $("#view").querySelectorAll("[data-buy-spider]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      buySpider(button.getAttribute("data-buy-spider"));
    };
  });

  $("#view").querySelectorAll("[data-equip]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      equipSpider(button.getAttribute("data-equip"));
    };
  });

  $("#view").querySelectorAll("[data-upgrade-hp]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      upgradeSpider(button.getAttribute("data-upgrade-hp"), "hp");
    };
  });

  $("#view").querySelectorAll("[data-upgrade-atk]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      upgradeSpider(button.getAttribute("data-upgrade-atk"), "atk");
    };
  });
}

function buySpider(spiderId) {
  const spider = getSpider(spiderId);
  const state = getSpiderState(game, spiderId);

  if (!spider || !state || state.owned) {
    return;
  }

  if (spider.limited) {
    if (!isReynaOfferActive() || (game.gems || 0) < spider.gemPrice) {
      return;
    }
    game.gems -= spider.gemPrice;
  } else {
    if (game.barya < spider.cost) {
      return;
    }
    game.barya -= spider.cost;
  }
  state.owned = true;
  saveGame();
  Sfx.play("coin");
  renderHud();
  renderView();
  refreshAnimatedCanvases();
}

function equipSpider(spiderId) {
  const state = getSpiderState(game, spiderId);
  if (!state || !state.owned) {
    return;
  }

  game.equipped = spiderId;
  ensureArenaOpponent();
  saveGame();
  Sfx.play("click");
  renderHud();
  renderView();
  refreshAnimatedCanvases();
}

function upgradeSpider(spiderId, type) {
  const spider = getSpider(spiderId);
  const state = getSpiderState(game, spiderId);
  if (!spider || !state || !state.owned) {
    return;
  }

  if (type === "hp") {
    const cost = 30 * ((state.hpLv || 0) + 1);
    if (game.barya < cost) {
      return;
    }
    game.barya -= cost;
    state.hpLv = (state.hpLv || 0) + 1;
    if (state.currentHp != null) {
      state.currentHp = maxHp(spider, state);
    }
  } else {
    const cost = 60 * ((state.atkLv || 0) + 1);
    if (game.barya < cost) {
      return;
    }
    game.barya -= cost;
    state.atkLv = (state.atkLv || 0) + 1;
  }

  saveGame();
  Sfx.play("heal");
  renderHud();
  renderView();
  refreshAnimatedCanvases();
}
