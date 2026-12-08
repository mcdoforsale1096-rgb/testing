/* combat.js
 * Pure-ish combat logic for Gagamba: Tingting Clash.
 * UI rendering and animations live in ui.js.
 */

function shuffleArray(items) {
  const array = items.slice();

  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = array[i];
    array[i] = array[j];
    array[j] = temp;
  }

  return array;
}

function createBattleState(playerSpider, playerState, deckCards, enemyData) {
  const battle = {
    playerSpider: playerSpider,
    playerState: playerState,
    turn: 0,
    over: null,
    rewardClaimed: false,
    refreshUsed: false,
    events: [],
    player: {
      hp: playerState.currentHp == null ? maxHp(playerSpider, playerState) : playerState.currentHp,
      maxHp: maxHp(playerSpider, playerState),
      block: playerSpider.passive === "royal_guard" ? 6 : playerSpider.passive === "ceiling_survivor" ? 4 : 0,
      energy: 0,
      maxEnergy: playerSpider.energy,
      atkBonus: attackBonus(playerSpider, playerState),
      retainedBlock: 0,
      thorns: 0,
      ambushUsed: false,
      defendsPlayed: 0
    },
    enemy: {
      ...enemyData,
      maxHp: enemyData.maxHp || enemyData.hp,
      block: 0,
      poison: 0,
      weak: 0,
      strength: 0,
      intentIndex: 0
    },
    drawPile: shuffleArray(deckCards.map((card) => ({ ...card }))),
    discardPile: [],
    hand: []
  };

  startPlayerTurn(battle);
  return battle;
}

function getCurrentIntent(battle) {
  const enemy = battle.enemy;
  const baseIntent = enemy.pattern[enemy.intentIndex % enemy.pattern.length];

  if (baseIntent.t === "atk") {
    const weakenedMultiplier = enemy.weak > 0 ? 0.75 : 1;
    const value = Math.floor((baseIntent.v + enemy.strength) * weakenedMultiplier);
    return { ...baseIntent, v: Math.max(0, value) };
  }

  return { ...baseIntent };
}

function drawCards(battle, amount) {
  for (let i = 0; i < amount; i += 1) {
    if (battle.drawPile.length === 0) {
      if (battle.discardPile.length === 0) {
        return;
      }
      battle.drawPile = shuffleArray(battle.discardPile);
      battle.discardPile = [];
    }

    const card = battle.drawPile.pop();
    if (card) {
      battle.hand.push(card);
    }
  }
}

function refreshHand(battle) {
  if (!battle || battle.over || battle.hand.length === 0 || battle.refreshUsed || battle.player.energy < 1) {
    return false;
  }

  battle.player.energy -= 1;
  battle.refreshUsed = true;
  const count = battle.hand.length;
  while (battle.hand.length > 0) {
    battle.discardPile.push(battle.hand.pop());
  }
  drawCards(battle, count);
  battle.events.push({ type: "refresh" });
  return true;
}

function startPlayerTurn(battle) {
  const player = battle.player;
  const spider = battle.playerSpider;

  battle.turn += 1;

  if (battle.turn > 1) {
    player.block = Math.min(player.block, player.retainedBlock || 0);
  }

  player.retainedBlock = 0;
  player.thorns = 0;
  player.ambushUsed = false;
  player.energy = player.maxEnergy;
  battle.refreshUsed = false;

  const openingDrawBonus = battle.turn === 1 && spider.passive === "high_voltage" ? 1 : 0;
  drawCards(battle, 5 + openingDrawBonus);
}

function applyDamageToEnemy(battle, amount, options) {
  const settings = options || {};
  const enemy = battle.enemy;
  let remaining = amount;

  if (!settings.ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, remaining);
    enemy.block -= absorbed;
    remaining -= absorbed;
  }

  enemy.hp -= remaining;
  battle.events.push({ type: "hitEnemy", amount: amount });

  if (enemy.hp <= 0 && !battle.over) {
    winBattle(battle);
  }
}

function winBattle(battle) {
  battle.over = "win";

  if (battle.playerSpider.passive === "ceiling_survivor") {
    battle.player.hp = Math.min(battle.player.maxHp, battle.player.hp + 3);
  }
}

function canPlayCard(battle, handIndex) {
  const card = battle.hand[handIndex];
  if (!card || battle.over) {
    return false;
  }

  const stats = getCardStats(card.id, card.up);
  return !!stats && battle.player.energy >= stats.c;
}

function playCard(battle, handIndex) {
  if (!canPlayCard(battle, handIndex)) {
    return false;
  }

  const player = battle.player;
  const enemy = battle.enemy;
  const spider = battle.playerSpider;
  const card = battle.hand[handIndex];
  const stats = getCardStats(card.id, card.up);

  player.energy -= stats.c;
  battle.hand.splice(handIndex, 1);
  battle.discardPile.push(card);
  battle.events.push({ type: "card" });

  if (stats.strip) {
    enemy.block = Math.max(0, enemy.block - stats.strip);
  }

  if (stats.dmg || stats.slam) {
    let baseDamage = stats.slam ? Math.max(stats.slam, player.block) : stats.dmg;
    baseDamage += player.atkBonus;

    if (spider.passive === "ambush_leap" && !player.ambushUsed) {
      baseDamage += 4;
      player.ambushUsed = true;
    }

    const hits = stats.hits || 1;
    for (let hit = 0; hit < hits; hit += 1) {
      if (battle.over) {
        break;
      }
      applyDamageToEnemy(battle, baseDamage, { ignoreBlock: false });
    }
  }

  if (stats.poison) {
    enemy.poison += stats.poison;
  }

  if (stats.blk) {
    player.block += stats.blk;
    battle.events.push({ type: "block" });
  }

  if (stats.keep) {
    player.retainedBlock = Math.max(player.retainedBlock, stats.keep);
  }

  if (stats.thorn) {
    player.thorns += stats.thorn;
  }

  if (stats.weak) {
    enemy.weak += stats.weak;
  }

  if (stats.heal) {
    const before = player.hp;
    player.hp = Math.min(player.maxHp, player.hp + stats.heal);
    battle.events.push({ type: "heal", amount: player.hp - before });
  }

  if (stats.nrg) {
    player.energy += stats.nrg;
  }

  if (stats.draw) {
    drawCards(battle, stats.draw);
  }

  if (stats.t === "D" && spider.passive === "cross_web") {
    player.defendsPlayed += 1;
    if (player.defendsPlayed % 3 === 0) {
      enemy.weak += 1;
      battle.events.push({ type: "weak" });
    }
  }

  if (stats.t === "D" && spider.passive === "royal_guard") {
    player.block += 2;
    battle.events.push({ type: "block", amount: 2 });
  }

  return true;
}

function endPlayerTurn(battle) {
  if (battle.over) {
    return;
  }

  const player = battle.player;
  const enemy = battle.enemy;
  const spider = battle.playerSpider;

  // Discard hand at end of turn.
  while (battle.hand.length > 0) {
    battle.discardPile.push(battle.hand.pop());
  }

  // Poison triggers at the start of the enemy turn, then decays.
  if (enemy.poison > 0) {
    const poisonDamage = enemy.poison;
    enemy.hp -= poisonDamage;
    enemy.poison -= 1;
    battle.events.push({ type: "poison", amount: poisonDamage });

    if (enemy.hp <= 0) {
      winBattle(battle);
      return;
    }
  }

  // Enemy block resets on their action turn.
  enemy.block = 0;

  const intent = getCurrentIntent(battle);

  if (intent.t === "atk") {
    const hadBlock = player.block > 0;
    const absorbed = Math.min(player.block, intent.v);
    const damageTaken = intent.v - absorbed;

    player.block -= absorbed;
    player.hp -= damageTaken;
    battle.events.push({ type: "hitPlayer", amount: intent.v });

    if (hadBlock && spider.passive === "thorny_carapace" && !battle.over) {
      applyDamageToEnemy(battle, 3, { ignoreBlock: true });
    }

    if (player.thorns > 0 && !battle.over) {
      applyDamageToEnemy(battle, player.thorns, { ignoreBlock: true });
    }
  } else if (intent.t === "def") {
    enemy.block += intent.v;
    battle.events.push({ type: "enemyBlock", amount: intent.v });
  } else {
    enemy.strength += 2;
    battle.events.push({ type: "enemyBuff", amount: 2 });
  }

  if (enemy.weak > 0) {
    enemy.weak -= 1;
  }

  enemy.intentIndex += 1;

  if (player.hp <= 0 && !battle.over) {
    battle.over = "lose";
    return;
  }

  if (!battle.over) {
    startPlayerTurn(battle);
  }
}
