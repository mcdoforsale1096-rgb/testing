/* 01-state.js — 9: Shared state + battle FX.
   UI fragments share one global scope and MUST load in the order listed in index.html. Do not wrap a fragment in its own IIFE. */
"use strict";

/* ---------- State ---------- */
let game = Save.load();
let activeTab = "menu";
let battle = null;
let arenaMode = false;
let arenaOpponentId = "tinik";
let arenaMapKey = game.arenaMapKey || "talahiban";
let homeMode = game.homeMode === "free" ? "free" : "chapter";
let battleSpeed = game.battleSpeed === 2 ? 2 : 1;
let selectedCardIndex = null;
let barahaFilter = "all";
let barahaSortCost = false;
let dailyBonusPending = false;
let offerTimer = null;
let titleScreenVisible = true;

/* Time-driven animation loop (requestAnimationFrame) */
let nowMs = 0;
let lastPaint = -Infinity;
let rafId = null;
const PAINT_INTERVAL = 32; // ~30fps canvas paint cap

/* Transient battle visual state (all times are performance.now ms) */
let battleFx = createBattleFx();
let battleActionBusy = false;
let battleAnimTimers = [];

function createBattleFx() {
  return {
    playerHurtUntil: 0,
    enemyHurtUntil: 0,
    playerLungeUntil: 0,
    enemyLungeUntil: 0,
    playerBlockFlashUntil: 0,
    enemyBlockFlashUntil: 0,
    playerShockUntil: 0,
    enemyShockUntil: 0,
    playerWalkLeft: "20%",
    enemyWalkLeft: "78%",
    playerAnim: "idle",
    enemyAnim: "idle",
    playerAnimStart: 0,
    enemyAnimStart: 0,
    playerAnimUntil: 0,
    enemyAnimUntil: 0
  };
}

function clearBattleTimers() {
  battleAnimTimers.forEach((id) => window.clearTimeout(id));
  battleAnimTimers = [];
  battleActionBusy = false;
}

function scheduleBattleTimer(fn, delayMs) {
  const scaledDelay = Math.max(1, Math.round(delayMs / (battleSpeed || 1)));
  const id = window.setTimeout(() => {
    battleAnimTimers = battleAnimTimers.filter((t) => t !== id);
    if (!battle) return;
    fn();
  }, scaledDelay);
  battleAnimTimers.push(id);
  return id;
}
