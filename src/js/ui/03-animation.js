/* 03-animation.js — 131: Animation loop.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- Animation loop ---------- */
function startAnimationLoop() {
  if (rafId != null) {
    return;
  }

  const frame = (timestamp) => {
    nowMs = timestamp;
    if (nowMs - lastPaint >= PAINT_INTERVAL) {
      lastPaint = nowMs;
      refreshAnimatedCanvases();
    }
    rafId = window.requestAnimationFrame(frame);
  };

  rafId = window.requestAnimationFrame(frame);
}

function setCombatAnim(target, anim, durationMs) {
  const isPlayer = target === "player";
  const animKey = isPlayer ? "playerAnim" : "enemyAnim";
  const startKey = isPlayer ? "playerAnimStart" : "enemyAnimStart";
  const untilKey = isPlayer ? "playerAnimUntil" : "enemyAnimUntil";
  const t = clockNow();
  battleFx[animKey] = anim;
  battleFx[startKey] = t;
  battleFx[untilKey] = durationMs > 0 && isFinite(durationMs) ? t + durationMs / (battleSpeed || 1) : Infinity;
}

function clockNow() {
  return typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
}

function flashFx(key, durationMs) {
  battleFx[key] = clockNow() + (durationMs || 300);
}

function fxActive(key) {
  return nowMs < battleFx[key];
}

function animElapsedSec(target) {
  const startKey = target === "player" ? "playerAnimStart" : "enemyAnimStart";
  return Math.max(0, nowMs - battleFx[startKey]) / 1000;
}

function getDisplayAnim(target) {
  if (!battle) return "idle";
  const isPlayer = target === "player";
  const hp = isPlayer ? battle.player.hp : battle.enemy.hp;
  const current = isPlayer ? battleFx.playerAnim : battleFx.enemyAnim;
  const until = isPlayer ? battleFx.playerAnimUntil : battleFx.enemyAnimUntil;
  if (hp <= 0) return "death";
  if (current && current !== "idle" && nowMs >= until) return "idle";
  return current || "idle";
}

function refreshAnimatedCanvases() {
  const idleSec = nowMs / 1000;

  // Title screen spider preview
  const titleSprite = $("#title-spider-canvas");
  if (titleSprite && titleScreenVisible) {
    drawSpriteCanvas(titleSprite, {
      id: currentSpider().id,
      color: currentSpider().color,
      anim: "idle",
      animTime: idleSec,
      width: 128,
      height: 96,
      scale: 4
    });
  }

  // Home/arena preview sprite
  const homeSprite = $("#home-spider-canvas");
  if (homeSprite && !battle) {
    drawSpriteCanvas(homeSprite, {
      id: currentSpider().id,
      color: currentSpider().color,
      anim: "idle",
      animTime: idleSec,
      width: 128,
      height: 96,
      scale: 4
    });
  }

  const arenaPlayerCanvas = $("#arena-player-canvas");
  if (arenaPlayerCanvas && !battle) {
    const spider = currentSpider();
    drawSpriteCanvas(arenaPlayerCanvas, {
      id: spider.id,
      color: spider.color,
      anim: "idle",
      animTime: idleSec,
      width: 128,
      height: 96,
      scale: 4,
      flip: true
    });
  }

  const arenaEnemyCanvas = $("#arena-enemy-canvas");
  if (arenaEnemyCanvas && !battle) {
    const spider = getSpider(arenaOpponentId);
    drawSpriteCanvas(arenaEnemyCanvas, {
      id: spider.id,
      color: spider.color,
      anim: "telegraph",
      animTime: idleSec,
      width: 128,
      height: 96,
      scale: 4,
      sideSprite: true
    });
  }

  const nextEnemyCanvas = $("#next-enemy-canvas");
  if (nextEnemyCanvas && !battle) {
    const nextEnemy = makeEnemy(game.stage);
    drawSpriteCanvas(nextEnemyCanvas, {
      id: nextEnemy.id || "enemy",
      color: nextEnemy.color,
      anim: "idle",
      animTime: idleSec,
      width: 128,
      height: 96,
      scale: 4,
      sideSprite: true
    });
  }

  if (!battle) {
    document.querySelectorAll(".js-spider-sprite").forEach((canvas) => {
      drawSpriteCanvas(canvas, {
        id: canvas.getAttribute("data-sprite-id"),
        color: canvas.getAttribute("data-sprite-color"),
        anim: "idle",
        animTime: idleSec,
        width: 128,
        height: 96,
        scale: 4
      });
    });
  }

  // Battle sprites
  if (battle && !$("#battle").hidden) {
    const playerCanvas = $("#battle-player-canvas");
    const enemyCanvas = $("#battle-enemy-canvas");
    const playerAnim = getDisplayAnim("player");
    const enemyAnim = getDisplayAnim("enemy");
    const playerHurt = fxActive("playerHurtUntil");
    const enemyHurt = fxActive("enemyHurtUntil");
    const playerLunge = fxActive("playerLungeUntil");

    const fxOn = game.battleFxEnabled !== false;

    if (playerCanvas) {
      drawSpriteCanvas(playerCanvas, {
        id: battle.playerSpider.id,
        color: battle.playerSpider.color,
        anim: playerAnim,
        animTime: animElapsedSec("player"),
        width: 128,
        height: 96,
        scale: 4,
        flip: true,
        hurt: playerHurt,
        lunge: playerLunge || playerAnim === "jump" || playerAnim === "attack",
        attack: playerLunge || playerAnim === "attack",
        hasBlock: battle.player.block > 0,
        electrified: fxOn && battle.playerSpider.passive === "high_voltage",
        shock: fxOn && fxActive("playerShockUntil"),
        thorned: fxOn && battle.player.thorns > 0
      });
    }

    if (enemyCanvas) {
      const enemyId = battle.enemy.id || "enemy";
      const enemySpiderDef = battle.enemy.spider ? getSpider(enemyId) : null;
      drawSpriteCanvas(enemyCanvas, {
        id: enemyId,
        color: battle.enemy.color,
        anim: enemyAnim,
        animTime: animElapsedSec("enemy"),
        width: 128,
        height: 96,
        scale: 4,
        sideSprite: true,
        hurt: enemyHurt,
        lunge: enemyAnim === "jump" || enemyAnim === "attack",
        attack: enemyAnim === "attack",
        hasBlock: battle.enemy.block > 0,
        poisoned: fxOn && battle.enemy.poison > 0,
        electrified: fxOn && !!(enemySpiderDef && enemySpiderDef.passive === "high_voltage"),
        shock: fxOn && fxActive("enemyShockUntil"),
        cobwebbed: fxOn && battle.enemy.weak > 0
      });
    }
  }

  // Map canvases
  document.querySelectorAll("[data-map-key]").forEach((canvas) => {
    const key = canvas.getAttribute("data-map-key");
    drawMapCanvas(canvas, key);
  });
}

function drawSpriteCanvas(canvas, options) {
  const source = Sprites.renderSpider(options);
  replaceCanvasContents(canvas, source);
}

function drawMapCanvas(canvas, mapKey) {
  const source = Sprites.renderMap(mapKey, canvas.width, canvas.height, nowMs);
  replaceCanvasContents(canvas, source);
}

function replaceCanvasContents(targetCanvas, sourceCanvas) {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;

  if (targetCanvas.width !== width || targetCanvas.height !== height) {
    targetCanvas.width = width;
    targetCanvas.height = height;
  }

  const ctx = targetCanvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(sourceCanvas, 0, 0);
}

