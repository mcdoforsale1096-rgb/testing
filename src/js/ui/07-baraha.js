/* 07-baraha.js — 918: Baraha (deck/cards).
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- Baraha ---------- */
function cardTypeLabel(type) {
  if (type === "A") return I18n.t("cardTypeAttack");
  if (type === "D") return I18n.t("cardTypeDefend");
  return I18n.t("cardTypeUtility");
}

function cardTypeClass(type) {
  if (type === "A") return "attack";
  if (type === "D") return "defend";
  return "utility";
}

function cardEmblem(type) {
  if (type === "A") return "⚔️";
  if (type === "D") return "🛡️";
  return "✨";
}

function cardRarity(stats, upgraded) {
  if (stats.rarity) return stats.rarity;
  if (upgraded) return "rare";
  if (stats.c >= 3) return "rare";
  if (stats.c === 2) return "uncommon";
  return "common";
}

function formatCardDescription(text) {
  return escapeHtml(text)
    .replace(/\b(\d+)\b/g, '<span class="num">$1</span>')
    .replace(/\b(Block|Weak|Poison|Thorns|Retain|Energy|damage|heal|HP)\b/gi, '<span class="kw">$1</span>');
}

function renderCardMarkup(cardId, upgraded, options) {
  const settings = options || {};
  const stats = getCardStats(cardId, upgraded);
  if (!stats) {
    return "";
  }

  const disabledClass = settings.disabled ? "disabled" : "";
  const upgradedClass = upgraded ? "upgraded" : "";
  const rarity = cardRarity(stats, upgraded);

  return `
    <div class="card ${cardTypeClass(stats.t)} ${upgradedClass} ${disabledClass}${rarity === "epic" ? " epic" : ""}" ${settings.dataAttr || ""}>
      <div class="card-cost">${stats.c}</div>
      <div class="card-rarity rarity-${rarity}" aria-hidden="true"></div>
      <div class="card-art" data-emblem="${cardEmblem(stats.t)}" aria-hidden="true"></div>
      <div class="card-type">${escapeHtml(cardTypeLabel(stats.t))}</div>
      <h4 class="card-name">${escapeHtml(getCardName(cardId, upgraded))}</h4>
      <p class="card-desc">${formatCardDescription(getCardDescription(stats))}</p>
      ${settings.footer ? `<div class="card-footer">${escapeHtml(settings.footer)}</div>` : ""}
    </div>
  `;
}

function renderBaraha() {
  const deckCount = game.deck.length;
  const upgradedCount = game.deck.filter((card) => card.up).length;

  const groups = [
    { type: "A", label: I18n.t("groupAttack") },
    { type: "D", label: I18n.t("groupDefend") },
    { type: "H", label: I18n.t("groupUtility") }
  ];

  const visibleGroups = groups.filter((group) => barahaFilter === "all" || barahaFilter === group.type);

  const deckSections = visibleGroups.map((group) => {
    const entries = game.deck
      .map((card, index) => ({ card, index, stats: getCardStats(card.id, card.up) }))
      .filter((entry) => entry.stats && entry.stats.t === group.type);
    if (barahaSortCost) {
      entries.sort((a, b) => a.stats.c - b.stats.c || a.index - b.index);
    }

    if (entries.length === 0) {
      return "";
    }

    const cardsMarkup = entries.map((entry) => {
      const price = UPGRADE_PRICE;
      const canUpgrade = !entry.card.up && game.barya >= price;

      return `
        <div class="deck-card-wrap">
          ${renderCardMarkup(entry.card.id, !!entry.card.up, { footer: entry.card.up ? I18n.t("cardFooterUpgraded") : I18n.t("cardFooterUpgradeCost", { cost: price }) })}
          ${entry.card.up
            ? `<button disabled>${escapeHtml(I18n.t("btnMaxUpgrade"))}</button>`
            : `<button data-upgrade-card="${entry.index}" ${canUpgrade ? "" : "disabled"}>${escapeHtml(I18n.t("btnUpgradeCard", { cost: price }))}</button>`
          }
        </div>
      `;
    }).join("");

    return `
      <div style="margin-top: 12px;">
        <div class="chip-row" style="margin-bottom: 8px;">
          <span class="chip">${escapeHtml(group.label)} (${entries.length})</span>
        </div>
        <div class="cards-grid">
          ${cardsMarkup}
        </div>
      </div>
    `;
  }).join("");

  const shopCards = Object.keys(CARDS)
    .filter((cardId) => {
      if (CARDS[cardId].limited) {
        return false;
      }
      if (barahaFilter === "all") {
        return true;
      }
      const stats = getCardStats(cardId, false);
      return stats && stats.t === barahaFilter;
    })
    .sort((a, b) => (barahaSortCost ? cardPrice(a) - cardPrice(b) : 0))
    .map((cardId) => {
    const price = cardPrice(cardId);
    return `
      <div class="deck-card-wrap">
        ${renderCardMarkup(cardId, false, { footer: I18n.t("cardFooterPrice", { cost: price }) })}
        <button data-buy-card="${cardId}" ${game.barya < price ? "disabled" : ""}>${escapeHtml(I18n.t("btnBuy", { cost: price }))}</button>
      </div>
    `;
  }).join("");

  const deckHtml = deckSections || `<p class="muted small">${escapeHtml(I18n.t("barahaEmptyFilter"))}</p>`;

  const limitedCardsHtml = activeLimitedCardIds().map((cardId) => {
    const owned = deckHasCard(game, cardId);
    const price = CARDS[cardId].gemPrice;
    return `
      <div class="deck-card-wrap">
        ${renderCardMarkup(cardId, false, { footer: `💎 ${price}` })}
        <button data-buy-limited="${cardId}" ${owned || (game.gems || 0) < price ? "disabled" : ""}>${owned ? escapeHtml(I18n.t("ownedLabel")) : escapeHtml(I18n.t("btnBuyGems", { cost: price }))}</button>
      </div>
    `;
  }).join("");

  return `
    <section class="panel">
      <div class="section-label">${escapeHtml(I18n.t("barahaLabel"))}</div>
      <h2 class="panel-title">${escapeHtml(I18n.t("barahaTitle"))}</h2>
      <p class="panel-subtitle">${escapeHtml(I18n.t("barahaSubtitle"))}</p>

      <div class="stat-grid">
        <div class="stat-box"><span class="label">${escapeHtml(I18n.t("statDeck"))}</span><span class="value">${deckCount}</span></div>
        <div class="stat-box"><span class="label">${escapeHtml(I18n.t("deckUpgrades"))}</span><span class="value">${upgradedCount}</span></div>
        <div class="stat-box"><span class="label">${escapeHtml(I18n.t("statCoins"))}</span><span class="value">₱${game.barya}</span></div>
        <div class="stat-box"><span class="label">${escapeHtml(I18n.t("gemsLabel"))}</span><span class="value">💎${game.gems || 0}</span></div>
      </div>

      <div class="chip-row baraha-filters">
        <button type="button" class="chip filter-chip${barahaFilter === "all" ? " active" : ""}" data-filter="all" aria-pressed="${barahaFilter === "all"}">${escapeHtml(I18n.t("barahaFilterAll"))}</button>
        <button type="button" class="chip filter-chip${barahaFilter === "A" ? " active" : ""}" data-filter="A" aria-pressed="${barahaFilter === "A"}">${escapeHtml(I18n.t("groupAttack"))}</button>
        <button type="button" class="chip filter-chip${barahaFilter === "D" ? " active" : ""}" data-filter="D" aria-pressed="${barahaFilter === "D"}">${escapeHtml(I18n.t("groupDefend"))}</button>
        <button type="button" class="chip filter-chip${barahaFilter === "H" ? " active" : ""}" data-filter="H" aria-pressed="${barahaFilter === "H"}">${escapeHtml(I18n.t("groupUtility"))}</button>
        <button type="button" class="chip filter-chip${barahaSortCost ? " active" : ""}" data-sort-cost aria-pressed="${barahaSortCost}">${escapeHtml(I18n.t("barahaSortCost"))}</button>
      </div>
    </section>

    <section class="panel limited-panel">
      <div class="section-label">${escapeHtml(I18n.t("limitedLabel"))}</div>
      <p class="muted small">💎 ${game.gems || 0} ${escapeHtml(I18n.t("gemsLabel"))} · ⏰ ${escapeHtml(I18n.t("limitedEndsIn"))} <span class="offer-countdown"></span></p>
      <div class="cards-grid">
        ${limitedCardsHtml}
      </div>
      <div class="mystery-box-row">
        <canvas id="baraha-box-canvas" class="px mystery-box-canvas js-spider-sprite" data-sprite-id="mysterybox" data-sprite-color="#8a5a2b" width="128" height="96" aria-label="${escapeHtml(I18n.t("mysteryBoxTitle"))}"></canvas>
        <div>
          <h3 class="panel-title">${escapeHtml(I18n.t("mysteryBoxTitle"))}</h3>
          <p class="muted small">${escapeHtml(I18n.t("mysteryBoxDesc"))}</p>
          <p class="muted small">${escapeHtml(I18n.t("mysteryBoxOdds"))}</p>
          <button class="primary" id="btn-buy-box" ${(game.gems || 0) < MYSTERY_BOX_PRICE ? "disabled" : ""}>🎁 ${escapeHtml(I18n.t("mysteryBoxTitle"))} · 💎${MYSTERY_BOX_PRICE}</button>
        </div>
      </div>
    </section>

    <section class="panel">
      <div class="section-label">${escapeHtml(I18n.t("activeDeckLabel"))}</div>
      ${deckHtml}
    </section>

    <section class="panel">
      <div class="section-label">${escapeHtml(I18n.t("cardShopLabel"))}</div>
      <div class="cards-grid">
        ${shopCards}
      </div>
    </section>
  `;
}

function bindBarahaEvents() {
  startOfferCountdown();

  $("#view").querySelectorAll("[data-upgrade-card]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      const index = Number(button.getAttribute("data-upgrade-card"));
      upgradeDeckCard(index);
    };
  });

  $("#view").querySelectorAll("[data-buy-card]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      buyCard(button.getAttribute("data-buy-card"));
    };
  });

  $("#view").querySelectorAll("[data-filter]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      barahaFilter = button.getAttribute("data-filter") || "all";
      Sfx.play("click");
      renderView();
    };
  });

  const sortCostButton = $("#view [data-sort-cost]");
  if (sortCostButton) {
    sortCostButton.onclick = () => {
      Sfx.unlock();
      barahaSortCost = !barahaSortCost;
      Sfx.play("click");
      renderView();
    };
  }

  $("#view").querySelectorAll("[data-buy-limited]").forEach((button) => {
    button.onclick = () => {
      Sfx.unlock();
      buyCard(button.getAttribute("data-buy-limited"));
    };
  });

  const buyBoxButton = $("#btn-buy-box");
  if (buyBoxButton) {
    buyBoxButton.onclick = () => {
      Sfx.unlock();
      buyMysteryBoxFlow();
    };
  }
}

function upgradeDeckCard(index) {
  const card = game.deck[index];
  if (!card || card.up || game.barya < UPGRADE_PRICE) {
    return;
  }

  game.barya -= UPGRADE_PRICE;
  card.up = 1;
  saveGame();
  Sfx.play("coin");
  renderHud();
  renderView();
}

function buyCard(cardId) {
  const cardDef = CARDS[cardId];
  if (!cardDef) {
    return;
  }

  if (cardDef.limited) {
    if (!activeLimitedCardIds().includes(cardId) || deckHasCard(game, cardId) || (game.gems || 0) < cardDef.gemPrice) {
      return;
    }
    game.gems -= cardDef.gemPrice;
  } else {
    const price = cardPrice(cardId);
    if (game.barya < price) {
      return;
    }
    game.barya -= price;
  }

  game.deck.push({ id: cardId, up: 0 });
  saveGame();
  Sfx.play("card");
  renderHud();
  renderView();
}

function drawMysteryBoxFrame(state) {
  const canvas = $("#mystery-box-canvas");
  if (canvas) {
    drawSpriteCanvas(canvas, { id: "mysterybox", anim: state, animTime: performance.now() / 1000, width: 256, height: 192, scale: 4 });
  }
}

function mysteryRewardHtml(outcome) {
  if (outcome.kind === "card") {
    return `<p><strong>${escapeHtml(I18n.t("boxRewardCard", { name: escapeHtml(getCardName(outcome.cardId, false)) }))}</strong></p><div class="mystery-reward-card">${renderCardMarkup(outcome.cardId, false)}</div>`;
  }
  if (outcome.kind === "spider") {
    const spider = getSpider(outcome.spiderId);
    return `<p><strong>${escapeHtml(I18n.t("boxRewardSpider"))}</strong></p><div class="sprite-wrap small"><canvas class="px js-spider-sprite" data-sprite-id="${escapeHtml(spider.id)}" data-sprite-color="${escapeHtml(spider.color)}" width="128" height="96" aria-label="${escapeHtml(spider.name)}"></canvas></div><p class="muted small">${escapeHtml(spider.name)}</p>`;
  }
  if (outcome.kind === "gems") {
    return `<p class="mystery-reward-text">${escapeHtml(I18n.t(outcome.duplicate ? "boxRewardDuplicate" : "boxRewardGems", { amount: outcome.amount }))}</p>`;
  }
  return `<p class="mystery-reward-text">${escapeHtml(I18n.t("boxRewardBarya", { amount: outcome.amount }))}</p>`;
}

function buyMysteryBoxFlow() {
  const outcome = rollMysteryBox(game);
  if (!outcome) {
    return;
  }
  saveGame();
  renderHud();
  Sfx.unlock();

  showModal(`
    <h2>🎁 ${escapeHtml(I18n.t("mysteryBoxTitle"))}</h2>
    <div class="mystery-box-wrap">
      <canvas id="mystery-box-canvas" class="px" width="256" height="192"></canvas>
    </div>
    <div id="mystery-box-reward"></div>
    <div class="modal-actions">
      <button class="primary" id="mystery-claim" disabled>${escapeHtml(I18n.t("mysteryBoxClaim"))}</button>
    </div>
  `);

  drawMysteryBoxFrame("idle");
  Sfx.play("click");
  window.setTimeout(() => { drawMysteryBoxFrame("shake"); Sfx.play("click"); }, 450);
  window.setTimeout(() => { Sfx.play("click"); }, 850);
  window.setTimeout(() => {
    drawMysteryBoxFrame("open");
    Sfx.play(outcome.epicTier ? "win" : "coin");
    const rewardEl = $("#mystery-box-reward");
    if (rewardEl) {
      rewardEl.innerHTML = mysteryRewardHtml(outcome);
    }
    refreshAnimatedCanvases();
    const claimButton = $("#mystery-claim");
    if (claimButton) {
      claimButton.disabled = false;
    }
  }, 1500);

  $("#mystery-claim").onclick = () => {
    Sfx.play("click");
    hideModal();
    renderHud();
    renderView();
    refreshAnimatedCanvases();
  };
}
