/* data.js
 * Game data and persistence for Gagamba: Tingting Clash.
 * Keep this file free of DOM logic so it is easy to test and reuse.
 */

/* Playable spiders now live in spiders.js (loaded before this file). */

/*
 * Card schema:
 * n = name, t = type (A attack, D defend, H heal/utility), c = energy cost
 * numeric fields are base values; u contains upgraded overrides.
 */
const CARDS = {
  quick_bite: {
    n: "Quick Bite",
    t: "A",
    c: 1,
    dmg: 6,
    u: { dmg: 9 }
  },
  stick_shove: {
    n: "Stick Shove",
    t: "A",
    c: 1,
    dmg: 5,
    strip: 5,
    u: { dmg: 7, strip: 8 }
  },
  venom_fang: {
    n: "Venom Fang",
    t: "A",
    c: 1,
    dmg: 4,
    poison: 3,
    u: { dmg: 5, poison: 5 }
  },
  pounce: {
    n: "Pounce",
    t: "A",
    c: 2,
    dmg: 13,
    u: { dmg: 18 }
  },
  double_fang: {
    n: "Double Fang",
    t: "A",
    c: 1,
    dmg: 4,
    hits: 2,
    u: { dmg: 6 }
  },
  silk_slam: {
    n: "Silk Slam",
    t: "A",
    c: 2,
    slam: 6,
    u: { c: 1 }
  },

  web_guard: {
    n: "Web Guard",
    t: "D",
    c: 1,
    blk: 6,
    u: { blk: 9 }
  },
  tight_grip: {
    n: "Tight Grip",
    t: "D",
    c: 1,
    blk: 5,
    keep: 3,
    u: { blk: 7, keep: 5 }
  },
  cocoon_shell: {
    n: "Cocoon Shell",
    t: "D",
    c: 2,
    blk: 14,
    u: { blk: 19 }
  },
  spiny_brace: {
    n: "Spiny Brace",
    t: "D",
    c: 1,
    blk: 5,
    thorn: 4,
    u: { blk: 7, thorn: 6 }
  },
  web_shake: {
    n: "Web Shake",
    t: "D",
    c: 0,
    blk: 3,
    weak: 1,
    u: { blk: 5 }
  },

  morning_dew: {
    n: "Morning Dew",
    t: "H",
    c: 1,
    heal: 7,
    u: { heal: 11 }
  },
  silk_focus: {
    n: "Silk Focus",
    t: "H",
    c: 0,
    nrg: 1,
    draw: 1,
    u: { draw: 2 }
  },
  sticky_wrap: {
    n: "Sticky Wrap",
    t: "H",
    c: 1,
    weak: 2,
    blk: 4,
    u: { weak: 3, blk: 6 }
  },
  matchbox_rest: {
    n: "Matchbox Rest",
    t: "H",
    c: 2,
    heal: 10,
    blk: 6,
    u: { heal: 14, blk: 9 }
  },

  // Limited-time epic cards (gems shop, weekly rotation)
  reyna_decree: {
    n: "Reyna's Decree",
    t: "D",
    c: 2,
    blk: 10,
    weak: 2,
    rarity: "epic",
    limited: true,
    gemPrice: 40,
    u: { blk: 13, weak: 3 }
  },
  golden_cocoon: {
    n: "Golden Cocoon",
    t: "H",
    c: 2,
    heal: 12,
    blk: 8,
    rarity: "epic",
    limited: true,
    gemPrice: 35,
    u: { heal: 16, blk: 11 }
  },
  talon_dive: {
    n: "Talon Dive",
    t: "A",
    c: 2,
    dmg: 12,
    rarity: "epic",
    limited: true,
    gemPrice: 40,
    u: { dmg: 16 }
  },
  void_fang: {
    n: "Void Fang",
    t: "A",
    c: 1,
    dmg: 5,
    poison: 5,
    rarity: "epic",
    limited: true,
    gemPrice: 30,
    u: { dmg: 7, poison: 7 }
  }
};

function getCardStats(cardId, upgraded) {
  const base = CARDS[cardId];
  if (!base) {
    return null;
  }

  return {
    ...base,
    id: cardId,
    up: !!upgraded,
    ...(upgraded ? base.u : {})
  };
}

function getCardName(cardId, upgraded) {
  const base = CARDS[cardId];
  if (base) {
    return base.n + (upgraded ? "+" : "");
  }
  return typeof I18n !== "undefined" ? I18n.t("unknownCard") : "Unknown Card";
}

function getCardDescription(stats, langOverride) {
  const lang = langOverride || (typeof I18n !== "undefined" ? I18n.getLang() : "en");
  const parts = [];

  if (lang === "tl") {
    if (stats.slam) {
      parts.push(`Damage na katumbas ng Block mo (min ${stats.slam})`);
    }
    if (stats.dmg) {
      parts.push(`Mag-deal ng ${stats.dmg}${stats.hits ? " x" + stats.hits : ""} damage`);
    }
    if (stats.strip) {
      parts.push(`Tanggalin ang ${stats.strip} Block ng kalaban`);
    }
    if (stats.poison) {
      parts.push(`Lagyan ng ${stats.poison} Poison ang kalaban`);
    }
    if (stats.blk) {
      parts.push(`Dagdag na ${stats.blk} Block`);
    }
    if (stats.keep) {
      parts.push(`Mananatili pa rin ang ${stats.keep} Block sa susunod na turn`);
    }
    if (stats.thorn) {
      parts.push(`Thorns: ${stats.thorn} damage kapag tinamaan ka`);
    }
    if (stats.weak) {
      parts.push(`Lagyan ng ${stats.weak} Weak ang kalaban`);
    }
    if (stats.heal) {
      parts.push(`Mag-heal ng ${stats.heal} HP`);
    }
    if (stats.nrg) {
      parts.push(`+${stats.nrg} Energy`);
    }
    if (stats.draw) {
      parts.push(`Hugot ng ${stats.draw} na card`);
    }
    return parts.join(". ") + ".";
  }

  if (stats.slam) {
    parts.push(`Deal damage equal to your Block (min ${stats.slam})`);
  }
  if (stats.dmg) {
    parts.push(`Deal ${stats.dmg}${stats.hits ? " x" + stats.hits : ""} damage`);
  }
  if (stats.strip) {
    parts.push(`Strip ${stats.strip} Block from the enemy`);
  }
  if (stats.poison) {
    parts.push(`Apply ${stats.poison} Poison`);
  }
  if (stats.blk) {
    parts.push(`Gain ${stats.blk} Block`);
  }
  if (stats.keep) {
    parts.push(`Retain ${stats.keep} Block`);
  }
  if (stats.thorn) {
    parts.push(`Deal ${stats.thorn} thorns if hit`);
  }
  if (stats.weak) {
    parts.push(`Apply ${stats.weak} Weak`);
  }
  if (stats.heal) {
    parts.push(`Heal ${stats.heal} HP`);
  }
  if (stats.nrg) {
    parts.push(`Gain +${stats.nrg} Energy`);
  }
  if (stats.draw) {
    parts.push(`Draw ${stats.draw} card${stats.draw > 1 ? "s" : ""}`);
  }

  return parts.join(". ") + ".";
}

function cardPrice(cardId) {
  const base = CARDS[cardId];
  return base ? 35 + base.c * 15 : 0;
}

const UPGRADE_PRICE = 45;

/* ---------- Limited-time offers & mystery box (gems) ---------- */
const MYSTERY_BOX_PRICE = 10;
const MYSTERY_PITY_MAX = 5;
const LIMITED_CARD_PAIRS = [
  ["reyna_decree", "golden_cocoon"],
  ["talon_dive", "void_fang"]
];

function deckHasCard(gameState, cardId) {
  return gameState.deck.some((card) => card.id === cardId);
}

function offerMonday(date) {
  const d = new Date(date || Date.now());
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function offerWeekIndex(date) {
  return Math.floor(offerMonday(date).getTime() / (7 * 86400000));
}

function offerEndsAt(date) {
  return new Date(offerMonday(date).getTime() + 7 * 86400000);
}

function isReynaOfferActive() {
  return Math.abs(offerWeekIndex()) % 2 === 0;
}

function activeLimitedCardIds() {
  return LIMITED_CARD_PAIRS[Math.abs(offerWeekIndex()) % LIMITED_CARD_PAIRS.length].slice();
}

function formatOfferCountdown(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  }
  return `${hours}h ${minutes}m ${seconds}s`;
}

/* Rolls one mystery box: deducts gems, applies the reward, updates pity.
 * Returns the outcome ({kind: "barya"|"gems"|"card"|"spider", ...}) or null
 * when the player cannot afford a box. Odds are shown in-game. */
function rollMysteryBox(gameState) {
  if (!gameState || gameState.gems < MYSTERY_BOX_PRICE) {
    return null;
  }
  gameState.gems -= MYSTERY_BOX_PRICE;

  const reynaState = getSpiderState(gameState, "reyna");
  const reynaOwned = !!(reynaState && reynaState.owned);
  const reynaActive = isReynaOfferActive() && !reynaOwned;
  const unownedEpics = activeLimitedCardIds().filter((id) => !deckHasCard(gameState, id));
  const limitedCandidates = unownedEpics.map((id) => ({ kind: "card", cardId: id }));
  if (reynaActive) {
    limitedCandidates.push({ kind: "spider", spiderId: "reyna" });
  }

  let outcome = null;
  if (gameState.mysteryPity >= MYSTERY_PITY_MAX - 1) {
    outcome = limitedCandidates.length
      ? { ...limitedCandidates[Math.floor(Math.random() * limitedCandidates.length)], epicTier: true, pityForced: true }
      : { kind: "gems", amount: 20, epicTier: true, pityForced: true, duplicate: true };
  } else {
    const roll = Math.random() * 100;
    if (roll < 50) {
      outcome = { kind: "barya", amount: 80 };
    } else if (roll < 82) {
      outcome = { kind: "gems", amount: 5 };
    } else if (roll < 94) {
      outcome = unownedEpics.length
        ? { kind: "card", cardId: unownedEpics[Math.floor(Math.random() * unownedEpics.length)], epicTier: true }
        : { kind: "gems", amount: 15, epicTier: true, duplicate: true };
    } else if (roll < 97) {
      outcome = reynaActive
        ? { kind: "spider", spiderId: "reyna", epicTier: true }
        : { kind: "gems", amount: 10 };
    } else {
      outcome = { kind: "barya", amount: 200 };
    }
  }

  if (outcome.kind === "barya") {
    gameState.barya += outcome.amount;
  } else if (outcome.kind === "gems") {
    gameState.gems += outcome.amount;
  } else if (outcome.kind === "card") {
    gameState.deck.push({ id: outcome.cardId, up: 0 });
  } else if (outcome.kind === "spider") {
    const ownedState = getSpiderState(gameState, outcome.spiderId);
    if (ownedState) {
      ownedState.owned = true;
    }
  }

  gameState.mysteryPity = outcome.epicTier ? 0 : Math.min(MYSTERY_PITY_MAX - 1, (gameState.mysteryPity || 0) + 1);
  return outcome;
}

/* ---------- Enemies / intents ---------- */
function attackIntent(value) {
  return { t: "atk", v: value, label: "Attack" };
}

function defendIntent(value) {
  return { t: "def", v: value, label: "Defend" };
}

function buffIntent() {
  return { t: "buff", label: "Charge", detail: "+2 ATK" };
}

const ENEMIES = [
  {
    id: "alikabok",
    name: "Alikabok",
    hp: 24,
    color: "#4d5966",
    pattern: [attackIntent(5), attackIntent(7), defendIntent(6)]
  },
  {
    id: "kalawang",
    name: "Kalawang",
    hp: 32,
    color: "#961e24",
    pattern: [attackIntent(6), defendIntent(8), attackIntent(9)]
  },
  {
    id: "putik",
    name: "Putik",
    hp: 40,
    color: "#3f6e27",
    pattern: [attackIntent(7), buffIntent(), attackIntent(8), defendIntent(8)]
  },
  {
    id: "hangin",
    name: "Hangin",
    hp: 36,
    color: "#344478",
    pattern: [attackIntent(6), attackIntent(6), buffIntent(), attackIntent(10)]
  },
  {
    id: "itim",
    name: "Itim",
    hp: 50,
    color: "#2b2436",
    pattern: [attackIntent(8), attackIntent(8), defendIntent(10), attackIntent(13)]
  },
  {
    id: "kidlat",
    name: "Kidlat",
    hp: 46,
    color: "#769c18",
    pattern: [attackIntent(9), buffIntent(), attackIntent(12), defendIntent(8)]
  }
];

const BOSS = {
  id: "reyna",
  name: "Reyna ng Tingting",
  hp: 90,
  color: "#7a144b",
  boss: true,
  pattern: [attackIntent(12), defendIntent(12), buffIntent(), attackIntent(16), attackIntent(9)]
};

function makeEnemy(stageIndex) {
  const stageNumber = stageIndex + 1;
  const isBoss = stageNumber % 5 === 0;
  const loop = Math.floor(stageIndex / 5);
  const base = isBoss ? BOSS : ENEMIES[stageIndex % ENEMIES.length];
  const hpScale = 1 + loop * 0.28;
  const bonusDamage = loop * 2;

  return {
    ...base,
    maxHp: Math.round(base.hp * hpScale),
    hp: Math.round(base.hp * hpScale),
    pattern: base.pattern.map((step) => {
      if (!step.v) {
        return { ...step };
      }
      return { ...step, v: step.v + bonusDamage };
    }),
    stageNumber: stageNumber
  };
}

function makeSpiderEnemy(spiderId, level) {
  const spider = SPIDERS.find((item) => item.id === spiderId) || SPIDERS[1];
  const safeLevel = Math.max(0, level | 0);
  const dummy = { hpLv: safeLevel, atkLv: safeLevel };
  const hp = maxHp(spider, dummy);

  const pattern = spider.energy >= 4
    ? [attackIntent(5 + spider.atk + safeLevel), defendIntent(6 + safeLevel), attackIntent(7 + spider.atk + safeLevel)]
    : [attackIntent(4 + spider.atk + safeLevel), buffIntent(), attackIntent(8 + spider.atk + safeLevel), defendIntent(5 + safeLevel)];

  return {
    id: spider.id,
    name: spider.name + " (Sparring)",
    hp: hp,
    maxHp: hp,
    color: spider.color,
    pattern: pattern,
    spider: true
  };
}

/* ---------- Save / progression ---------- */
const SAVE_KEY = "gagamba_v2";

const Save = {
  fresh() {
    const spiderState = {};

    SPIDERS.forEach((spider) => {
      spiderState[spider.id] = {
        owned: spider.cost === 0,
        hpLv: 0,
        atkLv: 0,
        currentHp: null
      };
    });

    const deck = [];
    const starterDeck = [
      "quick_bite",
      "quick_bite",
      "quick_bite",
      "web_guard",
      "web_guard",
      "web_guard",
      "stick_shove",
      "tight_grip",
      "silk_focus",
      "morning_dew"
    ];

    starterDeck.forEach((cardId) => {
      deck.push({ id: cardId, up: 0 });
    });

    return {
      version: 2,
      barya: 60,
      stage: 0,
      streak: 0,
      equipped: "bahay",
      spiders: spiderState,
      deck: deck,
      mute: false,
      sfxMute: false,
      musicMute: false,
      homeMode: "chapter",
      arenaMapKey: "talahiban",
      hapticsMute: false,
      battleFxEnabled: true,
      musicVolume: 0.5,
      sfxVolume: 0.85,
      battleSpeed: 1,
      lastDailyClaim: "",
      keepScreenAwake: false,
      gems: 0,
      mysteryPity: 0,
      legalAcceptedVersion: "",
      lang: "tl"
    };
  },

  normalize(saved) {
    const fresh = this.fresh();
    if (!saved || typeof saved !== "object") {
      return fresh;
    }

    // Merge spider state carefully to keep compatibility.
    const spiders = { ...fresh.spiders };
    const sourceSpiders = saved.spiders || saved.sp || {};
    Object.keys(spiders).forEach((id) => {
      const src = sourceSpiders[id] || {};
      spiders[id] = {
        owned: !!(src.owned ?? src.own ?? spiders[id].owned),
        hpLv: Number(src.hpLv || 0),
        atkLv: Number(src.atkLv || 0),
        currentHp: src.currentHp == null ? (src.cur == null ? null : Number(src.cur)) : Number(src.currentHp)
      };
    });

    const deck = Array.isArray(saved.deck) && saved.deck.length
      ? saved.deck
          .filter((card) => card && CARDS[card.id])
          .map((card) => ({ id: card.id, up: card.up ? 1 : 0 }))
      : fresh.deck;

    return {
      version: 2,
      barya: Number.isFinite(saved.barya) ? saved.barya : fresh.barya,
      stage: Math.max(0, Number(saved.stage || 0)),
      streak: Math.max(0, Number(saved.streak || 0)),
      equipped: SPIDERS.find((s) => s.id === (saved.equipped || saved.eq)) ? (saved.equipped || saved.eq) : fresh.equipped,
      spiders: spiders,
      deck: deck,
      // Legacy saves only have `mute`; it migrates to both channel mutes.
      sfxMute: saved.sfxMute != null ? !!saved.sfxMute : !!saved.mute,
      musicMute: saved.musicMute != null ? !!saved.musicMute : !!saved.mute,
      homeMode: saved.homeMode === "free" ? "free" : "chapter",
      arenaMapKey: ["bakuran", "poste", "talahiban"].includes(saved.arenaMapKey) ? saved.arenaMapKey : "talahiban",
      hapticsMute: !!saved.hapticsMute,
      battleFxEnabled: saved.battleFxEnabled != null ? !!saved.battleFxEnabled : true,
      musicVolume: Number.isFinite(saved.musicVolume) ? Math.min(1, Math.max(0, saved.musicVolume)) : 0.5,
      sfxVolume: Number.isFinite(saved.sfxVolume) ? Math.min(1, Math.max(0, saved.sfxVolume)) : 0.85,
      battleSpeed: saved.battleSpeed === 2 ? 2 : 1,
      lastDailyClaim: typeof saved.lastDailyClaim === "string" ? saved.lastDailyClaim : "",
      keepScreenAwake: !!saved.keepScreenAwake,
      gems: Number.isFinite(saved.gems) ? Math.max(0, Math.floor(saved.gems)) : 0,
      mysteryPity: Number.isFinite(saved.mysteryPity) ? Math.min(4, Math.max(0, Math.floor(saved.mysteryPity))) : 0,
      legalAcceptedVersion: typeof saved.legalAcceptedVersion === "string" ? saved.legalAcceptedVersion : "",
      mute: saved.sfxMute != null ? !!saved.sfxMute : !!saved.mute,
      lang: saved.lang === "en" ? "en" : "tl"
    };
  },

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        return this.normalize(JSON.parse(raw));
      }

      // Backward-compatible read from the earlier prototype key.
      const oldRaw = localStorage.getItem("gagamba_v1");
      if (oldRaw) {
        return this.normalize(JSON.parse(oldRaw));
      }
    } catch (error) {
      // Ignore storage/parse errors and fall back to a fresh save.
    }

    return this.fresh();
  },

  save(game) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(game));
    } catch (error) {
      // Ignore storage errors (private mode/quota) so the game still runs.
    }
  },

  reset() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (error) {
      // Ignore.
    }
    return this.fresh();
  }
};

function getSpider(spiderId) {
  return SPIDERS.find((spider) => spider.id === spiderId) || SPIDERS[0];
}

function getSpiderState(game, spiderId) {
  return game.spiders[spiderId];
}

function maxHp(spider, spiderState) {
  return spider.hp + (5 * (spiderState.hpLv || 0));
}

function attackBonus(spider, spiderState) {
  return spider.atk + (spiderState.atkLv || 0);
}

function spiderLevel(spiderState) {
  return 1 + (spiderState.hpLv || 0) + (spiderState.atkLv || 0);
}
