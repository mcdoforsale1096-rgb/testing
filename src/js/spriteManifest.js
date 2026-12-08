/* spriteManifest.js
 * Per-spider animation frame sets.
 *
 * Each entry maps a spider's `spriteSet` (see spiders.js) to an animation state.
 * Frames are loaded from `<dir>/frame_<n>.png`. Only frame indices that exist
 * should be declared in `frames`. Gagambang Bahay's idle frames were re-sliced
 * from the clean top row of the source crops (the original idle crops stacked
 * two poses vertically, which rendered as two spiders).
 *
 * Any spider without an entry (or missing state) falls back to the procedural
 * canvas spider in sprites.js, so the game always works offline.
 */

const BAHAY_STATES = {
  idle:      { frames: 3, loop: true,  fps: 4 },
  walk:      { frames: 4, loop: true,  fps: 8 },
  jump:      { frames: 7, loop: false, fps: 9 },
  attack:    { frames: 4, loop: false, fps: 10 },
  web:       { frames: 4, loop: false, fps: 8 },
  guard:     { frames: 4, loop: true,  fps: 6 },
  hit:       { frames: 6, loop: false, fps: 10 },
  recover:   { frames: 7, loop: false, fps: 7 },
  death:     { frames: 6, loop: false, fps: 7 },
  telegraph: { frames: 3, loop: true,  fps: 6 },
  status:    { frames: 6, loop: true,  fps: 8 }
};

function buildSpriteSet(setId) {
  const set = {};
  Object.keys(BAHAY_STATES).forEach((state) => {
    const def = BAHAY_STATES[state];
    set[state] = { dir: `sprites/${setId}/${state}`, frames: def.frames, loop: def.loop, fps: def.fps };
  });
  return set;
}

const SPRITE_MANIFEST = {
  bahay:    buildSpriteSet("bahay"),
  tinik:    buildSpriteSet("tinik"),
  kuryente: buildSpriteSet("kuryente"),
  ekis:     buildSpriteSet("ekis"),
  talon:    buildSpriteSet("talon"),
  alikabok: buildSpriteSet("alikabok"),
  kalawang: buildSpriteSet("kalawang"),
  putik:    buildSpriteSet("putik"),
  hangin:   buildSpriteSet("hangin"),
  itim:     buildSpriteSet("itim"),
  kidlat:   buildSpriteSet("kidlat"),
  reyna:    buildSpriteSet("reyna"),
  mysterybox: {
    idle:  { dir: "sprites/mysterybox/idle",  frames: 3, loop: true,  fps: 4 },
    shake: { dir: "sprites/mysterybox/shake", frames: 4, loop: true,  fps: 12 },
    open:  { dir: "sprites/mysterybox/open",  frames: 4, loop: false, fps: 6 }
  }
};

/* Per-state reference size (median frame dimensions from the source crops).
 * The renderer scales every frame of a state by the same factor so the spider
 * keeps a stable size instead of popping between frames. */
const BAHAY_REFERENCE = {
  idle:      { w: 181, h: 94 },
  walk:      { w: 298, h: 149 },
  jump:      { w: 158, h: 85 },
  attack:    { w: 296, h: 154 },
  web:       { w: 177, h: 96 },
  guard:     { w: 166, h: 81 },
  hit:       { w: 167, h: 93 },
  recover:   { w: 160, h: 91 },
  death:     { w: 167, h: 105 },
  telegraph: { w: 176, h: 102 },
  status:    { w: 168, h: 99 }
};

const SPRITE_REFERENCE = {
  bahay:    BAHAY_REFERENCE,
  tinik:    BAHAY_REFERENCE,
  kuryente: BAHAY_REFERENCE,
  ekis:     BAHAY_REFERENCE,
  talon:    BAHAY_REFERENCE,
  alikabok: BAHAY_REFERENCE,
  kalawang: BAHAY_REFERENCE,
  putik:    BAHAY_REFERENCE,
  hangin:   BAHAY_REFERENCE,
  itim:     BAHAY_REFERENCE,
  kidlat:   BAHAY_REFERENCE,
  reyna:    BAHAY_REFERENCE
};
