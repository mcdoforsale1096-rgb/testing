/* sprites.js
 * Sprite rendering for Gagamba: Tingting Clash.
 *
 * - Per-spider animation sets come from spriteManifest.js (SPRITE_MANIFEST).
 * - Falls back to the procedural pixel-art spider when a set/state/frame is missing.
 * - All animation timing is driven by real elapsed time (seconds), so the UI can
 *   run a requestAnimationFrame loop and honour each state's fps.
 */

const Sprites = (() => {
  "use strict";

  /* ------------------------------------------------------------
   * Image loading
   * ------------------------------------------------------------ */
  const imageCache = new Map();   // src -> Promise<HTMLImageElement>
  const frameCache = new Map();   // src -> HTMLImageElement (resolved only)
  const frameLoading = new Set(); // src currently loading
  const mapImageCache = new Map();// src -> HTMLImageElement (resolved only)

  // Optional full-arena background images. When set, the image is drawn with
  // cover-fit instead of the procedural scene; procedural remains a fallback.
  const MAP_IMAGES = {
    bakuran: "assets/bg/sari-sari-store.jpeg",
    talahiban: "assets/bg/bukid-pixel.jpg"
  };

  // Optional custom platform sprite replacing the brown tingting stick per arena.
  const PLATFORM_IMAGES = {
    talahiban: "assets/platforms/bukid-platform.png"
  };

  const ALL_MAPS = [
    { key: "bakuran", name: "Sari-Sari Store" },
    { key: "poste", name: "Powerline Post" },
    { key: "talahiban", name: "Bukid Field" }
  ];

  function makeCanvas(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.className = "px";
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return canvas;
  }

  function clear(ctx) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  function loadImage(src) {
    if (imageCache.has(src)) return imageCache.get(src);
    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load image: " + src));
      img.src = src;
    });
    imageCache.set(src, promise);
    return promise;
  }

  function requestFrame(src) {
    if (frameCache.has(src) || frameLoading.has(src)) return;
    frameLoading.add(src);
    loadImage(src)
      .then((img) => frameCache.set(src, img))
      .catch(() => { /* fall back to procedural */ })
      .finally(() => frameLoading.delete(src));
  }

  function requestMapImage(src) {
    if (mapImageCache.has(src)) return;
    loadImage(src).then((img) => mapImageCache.set(src, img)).catch(() => {});
  }

  /* ------------------------------------------------------------
   * Sprite manifest helpers
   * ------------------------------------------------------------ */
  function manifestFor(setId) {
    if (!setId || typeof SPRITE_MANIFEST === "undefined") return null;
    return SPRITE_MANIFEST[setId] || null;
  }

  function referenceFor(setId, state) {
    if (!setId || typeof SPRITE_REFERENCE === "undefined") return null;
    const set = SPRITE_REFERENCE[setId];
    return set ? set[state] || null : null;
  }

  function resolveSetId(options) {
    const opts = options || {};
    if (opts.spriteSet) return opts.spriteSet;
    if (opts.id && manifestFor(opts.id)) return opts.id;
    // Enemies/opponents without their own art use the clean side-facing set
    // (rather than the front-facing procedural fallback).
    if (opts.sideSprite && manifestFor("bahay")) return "bahay";
    return null;
  }

  function frameIndex(def, opts) {
    let raw;
    if (opts.animTime != null) {
      raw = Math.floor(Number(opts.animTime) * (def.fps || 8));
    } else {
      raw = Math.floor(opts.animTick != null ? opts.animTick : (opts.frame || 0));
    }
    if (def.loop) {
      const count = def.frames || 1;
      return ((raw % count) + count) % count;
    }
    return Math.max(0, Math.min((def.frames || 1) - 1, raw));
  }

  const STATE_ALIASES = {
    idle: "idle", walk: "walk", move: "walk", skitter: "walk",
    jump: "jump", leap: "jump", lunge: "jump",
    attack: "attack", bite: "attack",
    web: "web", skill: "web",
    guard: "guard", defend: "guard", shield: "guard",
    hit: "hit", hurt: "hit",
    recover: "recover", heal: "recover", recovery: "recover",
    death: "death", defeat: "death", dead: "death",
    telegraph: "telegraph", charge: "telegraph",
    status: "status"
  };

  function normalizeState(state) {
    return STATE_ALIASES[String(state || "idle").toLowerCase()] || "idle";
  }

  function getAnimNameFromOptions(opts) {
    if (opts.anim) return normalizeState(opts.anim);
    if (opts.state) return normalizeState(opts.state);
    if (opts.dead || opts.death) return "death";
    if (opts.hurt) return "hit";
    if (opts.attack && opts.lunge) return "attack";
    if (opts.lunge) return "jump";
    if (opts.attack) return "attack";
    if (opts.guard) return "guard";
    if (opts.web) return "web";
    if (opts.recover) return "recover";
    if (opts.walk) return "walk";
    return "idle";
  }

  /* ------------------------------------------------------------
   * Draw a real animation frame (stable scale + bottom anchor)
   * ------------------------------------------------------------ */
  function drawShieldDome(ctx, destW, baseY, t, isBurst) {
    const cx = Math.round(destW / 2);
    const cy = Math.round(baseY - 28);
    const rx = Math.round(Math.min(44, destW * 0.34));
    const ry = 32;
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    const alpha = isBurst ? 0.85 : 0.38 + pulse * 0.14;

    ctx.save();
    // Translucent cyan-blue dome fill
    ctx.globalAlpha = alpha * 0.28;
    ctx.fillStyle = "#5ad2ff";
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, false);
    ctx.lineTo(cx + rx, baseY - 2);
    ctx.lineTo(cx - rx, baseY - 2);
    ctx.closePath();
    ctx.fill();

    // Pixel-stepped outer rim
    ctx.globalAlpha = alpha;
    for (let a = 0; a <= Math.PI; a += 0.09) {
      const px = Math.round((cx + Math.cos(a) * rx) / 2) * 2;
      const py = Math.round((cy - Math.sin(a) * ry) / 2) * 2;
      ctx.fillStyle = (Math.floor(a * 8 + t * 6) % 4 === 0) ? "#e8fbff" : "#8fd3ff";
      ctx.fillRect(px - 1, py - 1, 2, 2);
    }

    // Hex-web pixel ribs inside dome
    ctx.globalAlpha = alpha * 0.65;
    ctx.fillStyle = "#bfeaff";
    for (let row = -1; row <= 1; row++) {
      const y = cy + row * 10 - 4;
      for (let col = -2; col <= 2; col++) {
        const x = cx + col * 14 + (row % 2 === 0 ? 0 : 7);
        if (((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry) < 0.82) {
          ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, 2);
          ctx.fillRect(Math.round((x + 4) / 2) * 2, Math.round((y + 4) / 2) * 2, 2, 2);
        }
      }
    }

    // Orbiting shield sparkles
    if (isBurst) {
      for (let i = 0; i < 6; i++) {
        const ang = (i * 1.05 + t * 4.5) % Math.PI;
        const sx = Math.round((cx + Math.cos(ang) * (rx + 4)) / 2) * 2;
        const sy = Math.round((cy - Math.sin(ang) * (ry + 3)) / 2) * 2;
        ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#8fd3ff";
        ctx.fillRect(sx, sy, 2, 2);
      }
    }
    ctx.restore();
  }

  function drawHealAura(ctx, destW, baseY, t) {
    const cx = Math.round(destW / 2);
    ctx.save();

    // Soft green ground/body glow
    const pulse = 0.55 + 0.45 * Math.sin(t * 8);
    ctx.globalAlpha = 0.24 + pulse * 0.16;
    ctx.fillStyle = "#5ee37d";
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 22, 34, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rising pixel '+' crosses and sparkles
    for (let i = 0; i < 5; i++) {
      const prog = ((t * 1.25 + i * 0.21) % 1);
      const px = Math.round((cx + Math.sin(i * 2.1 + t * 2) * 26) / 2) * 2;
      const py = Math.round((baseY - 10 - prog * 54) / 2) * 2;
      ctx.globalAlpha = Math.max(0, 1 - prog);
      ctx.fillStyle = i % 2 === 0 ? "#9effb0" : "#ffffff";
      // Pixel cross '+'
      ctx.fillRect(px - 2, py, 6, 2);
      ctx.fillRect(px, py - 2, 2, 6);
    }

    ctx.restore();
  }

  function drawChargeAura(ctx, destW, baseY, t) {
    const cx = Math.round(destW / 2);
    ctx.save();

    const pulse = 0.5 + 0.5 * Math.sin(t * 12);
    ctx.globalAlpha = 0.22 + pulse * 0.18;
    ctx.fillStyle = "#ffae2b";
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 22, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Crackling golden flame wisps & rising sparks
    for (let i = 0; i < 7; i++) {
      const prog = ((t * 1.6 + i * 0.16) % 1);
      const px = Math.round((cx + Math.cos(i * 1.7 + t * 5) * 28) / 2) * 2;
      const py = Math.round((baseY - 8 - prog * 52) / 2) * 2;
      ctx.globalAlpha = Math.max(0, 1 - prog);
      ctx.fillStyle = i % 3 === 0 ? "#fff6b3" : (i % 2 === 0 ? "#ffd86d" : "#ff8e2b");
      ctx.fillRect(px, py, 2, 2);
      if (i % 2 === 0) ctx.fillRect(px, py + 2, 2, 2);
    }

    ctx.restore();
  }

  function drawPoisonAura(ctx, destW, baseY, t) {
    const cx = Math.round(destW / 2);
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const prog = ((t * 0.9 + i * 0.25) % 1);
      const px = Math.round((cx + Math.sin(i * 1.9 + t * 3) * 22) / 2) * 2;
      const py = Math.round((baseY - 12 - prog * 40) / 2) * 2;
      ctx.globalAlpha = Math.max(0, 0.85 - prog);
      ctx.fillStyle = i % 2 === 0 ? "#a970ff" : "#72e66a";
      ctx.fillRect(px, py, 2, 2);
      // Venom drips falling from the body
      const dripProg = ((t * 0.7 + i * 0.33) % 1);
      const dy = Math.round((baseY - 34 + dripProg * 26) / 2) * 2;
      ctx.globalAlpha = Math.max(0, 0.9 - dripProg);
      ctx.fillStyle = "#72e66a";
      ctx.fillRect(px - 1, dy, 3, 4);
      ctx.fillRect(px, dy + 4, 2, 3);
    }
    ctx.restore();
  }

  function seededRand(seed) {
    const x = Math.sin(seed * 127.1) * 43758.5453;
    return x - Math.floor(x);
  }

  function drawElectricAura(ctx, destW, baseY, t, intensity) {
    const cx = Math.round(destW / 2);
    const cy = baseY - 24;
    const boost = intensity && intensity > 1 ? intensity : 1;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const ticks = Math.floor(t * 14);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + seededRand(ticks * 4 + i) * 0.7;
      const r1 = 25 + seededRand(ticks + i * 7) * 8;
      const r2 = r1 + (9 + seededRand(ticks * 3 + i) * 11) * boost;
      const startX = cx + Math.cos(ang) * r1;
      const startY = cy + Math.sin(ang) * r1 * 0.72;
      const endX = cx + Math.cos(ang) * r2;
      const endY = cy + Math.sin(ang) * r2 * 0.72;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      for (let s = 1; s <= 3; s++) {
        const f = s / 3;
        const jx = (seededRand(ticks * 13 + i * 31 + s) - 0.5) * 11 * boost;
        const jy = (seededRand(ticks * 17 + i * 41 + s) - 0.5) * 9 * boost;
        ctx.lineTo(startX + (endX - startX) * f + jx, startY + (endY - startY) * f + jy);
      }
      ctx.globalAlpha = 0.32;
      ctx.strokeStyle = "#7fd4ff";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = "#eafcff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const ang = i * 1.05 + t * 7;
      const sx = Math.round((cx + Math.cos(ang) * 36) / 2) * 2;
      const sy = Math.round((cy + Math.sin(ang) * 25) / 2) * 2;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = i % 2 === 0 ? "#bfeaff" : "#ffdc6a";
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.restore();
  }

  function drawThornSpikes(ctx, destW, baseY, t) {
    const cx = Math.round(destW / 2);
    const cy = baseY - 22;
    const rx = 33;
    const ry = 21;
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + Math.sin(t * 3 + i) * 0.04;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const bx = cx + cos * rx;
      const by = cy + sin * ry;
      const tipX = cx + cos * (rx + 9);
      const tipY = cy + sin * (ry + 7);
      const pxAmp = -sin * 4;
      const pyAmp = cos * 4;
      ctx.beginPath();
      ctx.moveTo(bx + pxAmp, by + pyAmp);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(bx - pxAmp, by - pyAmp);
      ctx.closePath();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = "#d7edae";
      ctx.fill();
      ctx.strokeStyle = "#2e4a1e";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCobweb(ctx, destW, baseY, t) {
    const cx = Math.round(destW / 2);
    const cy = baseY - 24;
    const rx = 40;
    const ry = 26;
    ctx.save();
    ctx.globalAlpha = 0.62 + 0.18 * Math.sin(t * 2.4);
    ctx.strokeStyle = "#eef6ff";
    ctx.lineWidth = 1.4;
    // Cross (X) strands
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy - ry);
    ctx.lineTo(cx + rx, cy + ry);
    ctx.moveTo(cx + rx, cy - ry);
    ctx.lineTo(cx - rx, cy + ry);
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx + rx, cy);
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx, cy + ry);
    ctx.stroke();
    // Concentric web rings
    [0.66, 0.33].forEach((f) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * f, ry * f, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Anchor strands to the top corners
    ctx.beginPath();
    ctx.moveTo(6, baseY - 62);
    ctx.lineTo(cx - rx * 0.7, cy - ry * 0.7);
    ctx.moveTo(destW - 6, baseY - 62);
    ctx.lineTo(cx + rx * 0.7, cy - ry * 0.7);
    ctx.moveTo(destW - 6, baseY - 62);
    ctx.lineTo(cx + rx * 0.2, cy - ry);
    ctx.stroke();
    ctx.restore();
  }

  function drawStatusOverlays(ctx, destW, destH, opts) {
    const animName = getAnimNameFromOptions(opts || {});
    const t = opts && opts.animTime != null ? Number(opts.animTime) : 0;
    const baseY = destH - 7;

    if (animName === "telegraph") {
      drawChargeAura(ctx, destW, baseY, t);
    }
    if (animName === "recover") {
      drawHealAura(ctx, destW, baseY, t);
    }
    if (animName === "guard" || (opts && opts.hasBlock)) {
      drawShieldDome(ctx, destW, baseY, t, animName === "guard");
    }
    if (opts && opts.poisoned) {
      drawPoisonAura(ctx, destW, baseY, t);
    }
    if (opts && opts.electrified) {
      drawElectricAura(ctx, destW, baseY, t, opts.shock ? 1.7 : 1);
    }
    if (opts && opts.thorned) {
      drawThornSpikes(ctx, destW, baseY, t);
    }
    if (opts && opts.cobwebbed) {
      drawCobweb(ctx, destW, baseY, t);
    }
  }

  function drawFrameImage(ctx, img, destW, destH, opts, ref) {
    clear(ctx);

    const baseY = destH - 7;
    const flip = !!(opts && opts.flip);

    // Ground shadow
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.ellipse(destW / 2, baseY - 1, Math.min(40, destW * 0.32), 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const pad = 5;
    const availW = destW - pad * 2;
    const availH = baseY - 8;
    const refW = ref && ref.w ? ref.w : img.width;
    const refH = ref && ref.h ? ref.h : img.height;
    let scale = Math.min(availW / refW, availH / refH);
    if (!isFinite(scale) || scale <= 0) scale = 1;
    // Never scale up so aggressively that tiny crops blur into the frame.
    scale = Math.min(scale, 2.5);
    // A few animation frames are wider/taller than the state's reference crop.
    // Fit those too so a leg is never clipped at the canvas edge.
    const fitScale = Math.min(availW / img.width, availH / img.height);
    if (isFinite(fitScale) && fitScale > 0) scale = Math.min(scale, fitScale);

    const dw = img.width * scale;
    const dh = img.height * scale;
    let dx = (destW - dw) / 2;
    if (opts && opts.lunge) dx += 5;
    const dy = baseY - dh;

    ctx.save();
    if (flip) {
      ctx.translate(destW, 0);
      ctx.scale(-1, 1);
    }
    if (opts && opts.hurt) {
      ctx.filter = "brightness(2.1) saturate(0)";
    }
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();

    drawStatusOverlays(ctx, destW, destH, opts);

    return true;
  }

  /* ------------------------------------------------------------
   * Procedural fallback (always works offline, no assets required)
   * ------------------------------------------------------------ */
  function rect(ctx, x, y, w, h, color, size = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x * size, y * size, w * size, h * size);
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (n & 255) + amt));
    return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  const SPIDER_DESIGNS = {
    bahay:    { body: "#a98467", accent: "#d8c3a0", eye: "#ff7a6a", mark: null },
    tinik:    { body: "#d94f4f", accent: "#ffd4cf", eye: "#ffe08a", mark: "spikes" },
    kuryente: { body: "#f2d134", accent: "#fff3a8", eye: "#5ad2ff", mark: "bolt" },
    ekis:     { body: "#8fd9d0", accent: "#e7fbf8", eye: "#ffffff", mark: "cross" },
    talon:    { body: "#c07fd9", accent: "#f0d8ff", eye: "#ffffff", mark: "eyes" },
    enemy:    { body: "#7a7a72", accent: "#cfcfc2", eye: "#ff6b5f", mark: "enemy" }
  };

  function getDesign(id, color) {
    const base = SPIDER_DESIGNS[id] || SPIDER_DESIGNS.enemy;
    return {
      body: color || base.body,
      accent: base.accent,
      eye: base.eye,
      mark: SPIDER_DESIGNS[id] ? base.mark : "enemy"
    };
  }

  function drawSpiderPixels(ctx, design, frame, opts) {
    const size = opts.scale || 4;
    const ox = opts.ox || 0;
    const oy = opts.oy || 0;
    const bob = frame % 2 === 0 ? 0 : 1;
    const lunge = opts.lunge ? 3 : 0;
    const hurt = !!opts.hurt;
    const body = hurt ? "#ffffff" : design.body;
    const dark = hurt ? "#ffffff" : shade(design.body, -35);
    const outline = hurt ? "#ffffff" : "#231c14";
    const accent = hurt ? "#ffffff" : design.accent;

    function P(x, y, c) { rect(ctx, ox + x + lunge, oy + y + bob, 1, 1, c, size); }
    function R(x, y, w, h, c) { rect(ctx, ox + x + lunge, oy + y + bob, w, h, c, size); }

    [10, 12, 14, 16].forEach((y, i) => {
      const lift = frame % 2 === (i % 2) ? -1 : 0;
      const al = opts.attack ? (i < 2 ? -2 : 0) : 0;
      P(4 - i, y + lift + al, outline); P(5 - i, y + lift + al, outline);
      P(6, y + 1, outline); P(7, y + 1, outline);
      P(27 + i, y + lift + al, outline); P(26 + i, y + lift + al, outline);
      P(25, y + 1, outline); P(24, y + 1, outline);
    });

    R(12, 10, 8, 8, body); R(11, 11, 10, 6, body); R(13, 11, 6, 6, dark); R(14, 12, 4, 4, body);
    [12, 13, 18, 19].forEach((x) => P(x, 9, outline));
    [11, 20].forEach((x) => P(x, 10, outline));
    [10, 21].forEach((x) => P(x, 11, outline));
    [10, 21].forEach((x) => P(x, 16, outline));
    [11, 20].forEach((x) => P(x, 17, outline));
    for (let x = 12; x <= 19; x++) P(x, 18, outline);
    R(13, 6, 6, 4, "#2a2219"); R(12, 7, 8, 2, "#2a2219");
    P(12, 6, outline); P(19, 6, outline);
    for (let x = 13; x <= 18; x++) { P(x, 5, outline); P(x, 10, outline); }
    P(11, 7, outline); P(20, 7, outline); P(11, 8, outline); P(20, 8, outline); P(12, 9, outline); P(19, 9, outline);
    P(14, 7, design.eye); P(17, 7, design.eye);
    if (design.mark === "eyes") { P(14, 8, "#ffffff"); P(17, 8, "#ffffff"); }
    if (design.mark === "spikes") { P(13, 9, accent); P(16, 8, accent); P(19, 9, accent); P(12, 12, accent); P(20, 12, accent); }
    else if (design.mark === "bolt") { P(15, 11, "#2a1a00"); P(16, 12, "#2a1a00"); P(15, 13, "#2a1a00"); P(16, 14, "#2a1a00"); P(14, 14, "#2a1a00"); }
    else if (design.mark === "cross") { P(14, 12, accent); P(16, 12, accent); P(15, 13, accent); P(14, 14, accent); P(16, 14, accent); P(15, 11, accent); P(15, 15, accent); }
    else if (design.mark === "enemy") { P(15, 13, accent); P(16, 13, accent); P(15, 14, shade(design.body, -20)); }
    else { P(15, 13, accent); P(16, 14, accent); }
    P(14, 9, "#d8c7a0"); P(17, 9, "#d8c7a0");
  }

  function renderProceduralSpider(options) {
    const opts = options || {};
    const width = opts.width || 128;
    const height = opts.height || 96;
    const canvas = makeCanvas(width, height);
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    clear(ctx);
    const design = getDesign(opts.id, opts.color);
    const scale = opts.scale || 4;
    const frame = opts.animTime != null ? Math.floor(opts.animTime * 4) : (opts.frame || 0);
    const ox = opts.ox != null ? opts.ox : Math.floor((width / scale - 32) / 2);
    const oy = opts.oy != null ? opts.oy : 2;

    // Simple ground shadow.
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.ellipse(width / 2, height - 8, Math.min(38, width * 0.3), 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (opts.flip) {
      ctx.save();
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    drawSpiderPixels(ctx, design, frame, {
      scale, ox, oy,
      lunge: opts.lunge,
      attack: opts.attack,
      hurt: opts.hurt
    });
    if (opts.flip) ctx.restore();

    drawStatusOverlays(ctx, width, height, opts);

    return canvas;
  }

  /* ------------------------------------------------------------
   * Public sprite renderer
   * ------------------------------------------------------------ */
  function renderSpider(options) {
    const opts = options || {};
    const width = opts.width || 128;
    const height = opts.height || 96;
    const animName = getAnimNameFromOptions(opts);
    const setId = resolveSetId(opts);
    const set = manifestFor(setId);
    const def = set ? (set[animName] || set.idle || null) : null;

    if (def && def.frames > 0) {
      const count = def.frames || 1;
      const idx = frameIndex(def, opts);

      // Prefer the requested frame, but reuse any already-loaded frame in this
      // state so the real art never flickers back to procedural mid-loop.
      const order = [idx];
      for (let i = 0; i < count; i++) {
        if (i !== idx) order.push(i);
      }

      for (let k = 0; k < order.length; k++) {
        const src = def.dir + "/frame_" + order[k] + ".png";
        const img = frameCache.get(src);
        if (img) {
          const canvas = makeCanvas(width, height);
          const ctx = canvas.getContext("2d");
          ctx.imageSmoothingEnabled = false;
          drawFrameImage(ctx, img, width, height, opts, referenceFor(setId, animName));
          return canvas;
        }
      }

      // Nothing loaded yet: prefetch the whole state, then draw procedural once.
      for (let i = 0; i < count; i++) {
        requestFrame(def.dir + "/frame_" + i + ".png");
      }
    }

    // Trigger loading for the next paint, then draw the procedural fallback now.
    return renderProceduralSpider({
      ...opts,
      animTime: opts.animTime,
      frame: opts.frame || 0,
      hurt: opts.hurt || animName === "hit",
      lunge: opts.lunge || animName === "jump" || animName === "attack",
      attack: opts.attack || animName === "attack" || animName === "web"
    });
  }

  function preloadAll() {
    const jobs = [];
    const sets = typeof SPRITE_MANIFEST !== "undefined" ? SPRITE_MANIFEST : {};

    // Load map background & platform images first so arenas never stall behind sprite sheets.
    Object.keys(MAP_IMAGES).forEach((key) => {
      jobs.push(loadImage(MAP_IMAGES[key]).then((img) => mapImageCache.set(MAP_IMAGES[key], img)).catch(() => null));
    });
    Object.keys(PLATFORM_IMAGES).forEach((key) => {
      jobs.push(loadImage(PLATFORM_IMAGES[key]).catch(() => null));
    });

    Object.keys(sets).forEach((setId) => {
      const set = sets[setId];
      Object.keys(set).forEach((state) => {
        const def = set[state];
        for (let i = 0; i < (def.frames || 0); i++) {
          const src = def.dir + "/frame_" + i + ".png";
          jobs.push(loadImage(src).then((img) => frameCache.set(src, img)).catch(() => null));
        }
      });
    });

    return Promise.all(jobs);
  }

  function getAnimationMeta(name) {
    const state = normalizeState(name);
    const sets = typeof SPRITE_MANIFEST !== "undefined" ? SPRITE_MANIFEST : {};
    const firstSet = sets[Object.keys(sets)[0]];
    const def = firstSet && (firstSet[state] || firstSet.idle);
    return {
      name: state,
      frames: def ? def.frames : 1,
      fps: def ? def.fps : 4,
      loop: def ? def.loop : true
    };
  }

  /* ------------------------------------------------------------
   * Maps
   * ------------------------------------------------------------ */
  function drawBakuran(ctx, w, h, tick) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#8fd3ff"); sky.addColorStop(0.55, "#f6d58a"); sky.addColorStop(1, "#d9a066");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    rect(ctx, 86, 10, 10, 10, "#ffe8a3", 2); rect(ctx, 88, 12, 6, 6, "#fff6c9", 2);
    rect(ctx, 0, 52, w / 2, 2, "#6d4b2f", 2); rect(ctx, 0, 56, w / 2, 20, "#8a5a3a", 2);
    rect(ctx, 4, 62, 10, 8, "#cfa77a", 2); rect(ctx, 18, 62, 10, 8, "#cfa77a", 2);
    ["#e05a47", "#4da6ff", "#7fd36a", "#f2c14f", "#d988d4"].forEach((c, i) => {
      const x = 8 + i * 12; rect(ctx, x, 70, 6, 8, c, 2); rect(ctx, x + 1, 68, 4, 2, "#f3e7c6", 2);
    });
    for (let x = 0; x < w; x += 16) { rect(ctx, x / 2, 62, 4, 28, "#b98a56", 2); rect(ctx, x / 2, 64, 4, 1, "#d7ad79", 2); }
    rect(ctx, 0, 74, w / 2, 2, "#8f653f", 2); rect(ctx, 0, 84, w / 2, 2, "#8f653f", 2);
    rect(ctx, 150, 30, 2, 26, "#8a6a42", 2); rect(ctx, 144, 56, 14, 4, "#a07a4f", 2);
    for (let i = 0; i < 7; i++) rect(ctx, 144 + i * 2, 60, 1, 10 + (i % 2) * 2, "#b58b4f", 2);
    rect(ctx, 0, 96, w / 2, 24, "#8a6a45", 2); rect(ctx, 0, 96, w / 2, 2, "#b08a5e", 2);
  }

  function drawPoste(ctx, w, h, tick) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#1d2a4a"); sky.addColorStop(0.45, "#6a4a6a"); sky.addColorStop(1, "#2b2230");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      const x = (i * 37) % w; const y = (i * 19) % 70; const on = ((tick / 20 | 0) + i) % 3 !== 0;
      if (on) rect(ctx, x / 2, y / 2, 1, 1, "#fff6c9", 2);
    }
    rect(ctx, 130, 10, 10, 10, "#f4f0d0", 2); rect(ctx, 134, 10, 6, 10, "#6a4a6a", 2);
    rect(ctx, 86, 18, 6, 90, "#6b4a32", 2); rect(ctx, 74, 28, 30, 3, "#6b4a32", 2); rect(ctx, 76, 44, 26, 3, "#6b4a32", 2);
    ctx.strokeStyle = "#1a1a1a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 58); ctx.quadraticCurveTo(70, 78, 150, 58); ctx.quadraticCurveTo(210, 44, w, 60); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 72); ctx.quadraticCurveTo(90, 96, 180, 72); ctx.quadraticCurveTo(230, 58, w, 74); ctx.stroke();
    const glow = ctx.createRadialGradient(220, 58, 2, 220, 58, 50);
    glow.addColorStop(0, "rgba(255,220,120,0.9)"); glow.addColorStop(1, "rgba(255,220,120,0)");
    ctx.fillStyle = glow; ctx.fillRect(150, 10, 120, 120);
    rect(ctx, 108, 38, 2, 42, "#5a4636", 2); rect(ctx, 104, 36, 10, 4, "#5a4636", 2); rect(ctx, 104, 40, 6, 4, "#ffd978", 2);
    rect(ctx, 0, 92, w / 2, 28, "#2f2330", 2); rect(ctx, 10, 80, 24, 20, "#342736", 2); rect(ctx, 40, 86, 20, 14, "#2a1f2d", 2);
    rect(ctx, 130, 84, 28, 16, "#2a1f2d", 2); rect(ctx, 0, 102, w / 2, 18, "#3a2f2a", 2);
  }

  function drawTalahiban(ctx, w, h, tick) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#3a2f6a"); sky.addColorStop(0.35, "#d96f5a"); sky.addColorStop(0.6, "#f2b45c"); sky.addColorStop(1, "#6a7a3a");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    rect(ctx, 72, 34, 14, 14, "#ffcc66", 2); rect(ctx, 74, 36, 10, 10, "#ffe59a", 2);
    rect(ctx, 0, 72, w / 2, 18, "#6a6f3f", 2); rect(ctx, 20, 66, 40, 10, "#5f6838", 2); rect(ctx, 90, 68, 60, 12, "#5a6235", 2);
    for (let i = 0; i < w / 2; i += 4) { const h1 = 14 + (i % 3) * 4; rect(ctx, i, 110 - h1, 2, h1, "#5f7a35", 2); rect(ctx, i + 1, 112 - h1, 1, h1 - 2, "#89a94a", 2); }
    for (let i = 2; i < w / 2; i += 5) { const h1 = 20 + (i % 4) * 5; rect(ctx, i, 118 - h1, 2, h1, "#4d662c", 2); rect(ctx, i + 1, 120 - h1, 1, h1 - 3, "#769245", 2); }
    for (let i = 0; i < 10; i++) {
      const x = ((i * 41 + tick * 0.6) % (w + 20)) - 10;
      const y = 30 + ((i * 17) % 55) + Math.sin((tick + i * 20) / 12) * 4;
      rect(ctx, Math.floor(x / 2), Math.floor(y / 2), 1, 1, "#ffe88a", 2);
      if (i % 2 === 0) rect(ctx, Math.floor(x / 2) - 1, Math.floor(y / 2), 3, 1, "rgba(255,232,138,0.25)", 2);
    }
    rect(ctx, 0, 104, w / 2, 16, "#556332", 2);
  }

  function drawImageCover(ctx, img, width, height) {
    const scale = Math.max(width / img.width, height / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
    ctx.imageSmoothingEnabled = false;
  }

  function renderMap(mapKey, width, height, tick) {
    const canvas = makeCanvas(width, height);
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const mapSrc = MAP_IMAGES[mapKey];
    if (mapSrc) {
      const img = mapImageCache.get(mapSrc);
      if (img) {
        drawImageCover(ctx, img, width, height);
        return canvas;
      }
      requestMapImage(mapSrc);
    }

    const baseW = 320;
    const baseH = 200;
    const srcCanvas = (width === baseW && height === baseH) ? canvas : makeCanvas(baseW, baseH);
    const srcCtx = srcCanvas.getContext("2d");
    srcCtx.imageSmoothingEnabled = false;

    if (mapKey === "poste") drawPoste(srcCtx, baseW, baseH, tick || 0);
    else if (mapKey === "talahiban") drawTalahiban(srcCtx, baseW, baseH, tick || 0);
    else drawBakuran(srcCtx, baseW, baseH, tick || 0);

    if (srcCanvas !== canvas) {
      ctx.drawImage(srcCanvas, 0, 0, width, height);
    }

    ctx.fillStyle = "rgba(0,0,0,0.08)";
    ctx.fillRect(0, 0, width, height);
    return canvas;
  }

  function mapForStage(stage) {
    if (stage >= 6) return { key: "talahiban", name: "Talahiban / Bukid" };
    if (stage >= 3) return { key: "poste", name: "Poste ng Kuryente" };
    return { key: "bakuran", name: "Bakuran / Sari-Sari" };
  }

  function platformForMap(mapKey) {
    return PLATFORM_IMAGES[mapKey] || null;
  }

  return {
    renderSpider,
    renderMap,
    mapForStage,
    platformForMap,
    preloadAll,
    getAnimationMeta,
    normalizeState,
    debugInfo() {
      return {
        loadedFrames: frameCache.size,
        loadingFrames: frameLoading.size,
        loadedMaps: mapImageCache.size
      };
    },
    SPRITE_MANIFEST: typeof SPRITE_MANIFEST !== "undefined" ? SPRITE_MANIFEST : {},
    MAP_IMAGES,
    PLATFORM_IMAGES,
    ALL_MAPS
  };
})();
