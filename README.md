# Gagamba: Tingting Clash

A mobile-first, offline-ready, turn-based tactical card game inspired by *Slay the Spire* and themed around traditional Filipino spider fighting (*sabong ng gagamba*) on a coconut midrib (*walis tingting*).

The project is built with plain **HTML, CSS, and vanilla JavaScript** so it can be opened directly in a browser for playtesting and later copied into a Capacitor `www/` folder for Android packaging.

## Files

```
index.html                  App shell. Loads CSS/JS from src/ in a fixed order.
src/css/                    Retro pixel-art UI, split by section (01-base … 08-title).
src/js/spiders.js           Playable spider roster (stats, passives, prices, spriteSet key)
src/js/i18n.js              English/Tagalog strings
src/js/spriteManifest.js    Per-spider animation sets (state -> frame folder, fps, loop)
src/js/sprites.js           Sprite/animation renderer, procedural fallback, arena backgrounds
src/js/data.js              Card/enemy data, balancing helpers, localStorage save/load/reset
src/js/audio.js             Sound engine: music/SFX channels, synth fallback tones, clip playback
assets/audio/               music/theme-loop.mp3 (BGM) and sfx/*.mp3 (spider noises + event clips)
src/js/combat.js            Turn-based combat rules, deck/hand/discard flow, intents, status effects
src/js/ui/                  Screen rendering and game flow, split by section
                            (01-state … 11-title-init). Fragments share one global scope
                            and must load in the listed order — see index.html.
assets/                     Backgrounds, card art, platforms (bg/, cards/, platforms/)
sprites/<id>/<state>/       Animation frames, e.g. sprites/bahay/idle/frame_0.png
sprites.zip                 The same frames packed as one file for GitHub (654 files → 1).
                            The sprites/ folder itself is gitignored; CI unpacks the zip.
                            After editing frames locally, re-pack (PowerShell, project root):
                            Compress-Archive -Path sprites -DestinationPath sprites.zip -Force
scripts/server.js           Express static dev server (npm start)
scripts/build-www.js        Builds the Capacitor www/ bundle (npm run build:www)
scripts/check.js            Syntax-checks every JS file under src/ and scripts/ (npm run build)
scripts/generate-spider-sprites.js  Recolors bahay frames into other spider sets
scripts/generate-mystery-box.py    Draws mystery-box sprite frames (idle/shake/open) into sprites/mysterybox/
archive/raw-ai-images/      Unused source/AI-generated images, kept out of the game bundle
```

Note: `ui/` fragments and the other `src/js/` files rely on classic-script load order
(shared globals), not ES modules. Do not reorder the `<script>` tags in `index.html`.

## How to run

Option A — dev server (recommended):

```bash
npm install
npm start          # http://localhost:3000
```

Option B — open directly:

1. Open `index.html` in a modern desktop or mobile browser.
2. No build step or external assets are required (a local server avoids
   `file://` image restrictions on some setups).

Checks and packaging:

```bash
npm run build      # syntax-check all JS under src/ and scripts/
npm run build:www  # assemble the Capacitor www/ bundle
```

## Gameplay overview

### Goal
Defeat the enemy spider by reducing its HP to 0 before yours runs out.

### Core loop
1. On the **Main Menu**, tap a mode card — **Chapter Mode** (Labang stage progression) or **Free Mode** (sparring: pick opponent/arena, no stage loss) — then fight; or go to Kahon/Baraha first. Your last mode is remembered.
2. Play cards using **Energy** each turn.
3. Read the enemy **Intent** badge (Attack / Defend / Buff / Heavy Charge).
4. Press **End Turn** to resolve the enemy action.
5. Win to earn **Barya (₱)** and choose 1 of 3 card rewards.
6. Spend Barya in **Kahon** (spiders/upgrades) and **Baraha** (cards/upgrades).

### Rules implemented
- **Energy:** Refilled each turn based on the equipped spider.
- **Block:** Absorbs damage first. Usually resets at turn start (some cards retain block).
- **Weak:** Reduces enemy attack damage by 25%.
- **Poison:** Deals damage at the start of the enemy turn, then decays by 1.
- **Draw/Discard:** Draw 5 cards per turn. When draw pile is empty, discard pile is reshuffled.
- **Playing cards:** Tap a hand card to select it (gold outline), then tap **Play Card** — cards no longer fire on a single accidental tap. The ▶ **1×/2×** battle-topbar button (or Settings) scales battle animation/timer speed; your choice is saved.
- **Refresh hand:** Once per turn for 1⚡ (🔄 Refresh button, disabled when used or at 0⚡), discard your hand and redraw the same number of cards. Energy is shown as segment pips, draw/discard counts are chips, and tapping the Discard chip lists the cards in your discard pile.
- **Daily bonus:** The first session of each day offers **+₱50 Barya and 5 Gems** after the title screen. Labang wins also grant Gems (+2, boss wins +15).
- **Limited offers (weekly):** Gems buy rotating limited items — **Reyna ng Tingting** as a playable spider (60💎, even weeks, Royal Guard passive) and pairs of **epic cards** (30–40💎, alternating weekly). Countdowns show in Kahon/Baraha; purchases are permanent, off-week items can't be bought.
- **Mystery Box:** 10💎 in the Baraha limited panel — animated box (generated pixel frames in `sprites/mysterybox/`, see `scripts/generate-mystery-box.py`) opens to weighted rewards (Barya/Gems/epic card/Reyna jackpot on her weeks) with a 5-box pity guarantee; odds are shown in-game and duplicates convert to Gems.
- **Settings (⚙️):** Music, sound effects, vibration (haptics on hits/wins), battle effects, battle speed, language, fullscreen, keep-screen-awake, and save reset in one modal. The top bar is intentionally minimal (Barya · Stage/Streak · ⚙️ · ❓) and hides during battle so the fight scene gets the space; mute toggles and volume sliders live in Settings.
- **Battle effects:** Passive auras (Kuryente electricity, Tinik thorns while thorns are active, Ekis cobweb on weakened enemies, Bahay start-block webbing), card projectiles (slash, venom for Venom Fang, silk strand for Silk Slam, web for Weak, thorn reflect), Talon's ambush slash, and heal sparkles — all drawn over the existing sprites with no extra art assets; toggleable in Settings.
- **Chapter progress:** The Chapter Home shows your stage, current map segment (Bakuran 1–3 / Poste 4–6 / Talahiban 7+), and boss countdown (boss every 5th stage), with a ⚠️ Boss Battle banner when the next enemy is Reyna ng Tingting.
- **Win (Labang):** Gain Barya + card reward, advance stage/streak.
- **Loss (Labang):** Return to Stage 1, streak resets, HP restored, +₱10 consolation.
- **Arena/Sparring:** Free fight against another spider in an arena you pick with the ◀ ▶ arrows (Bakuran / Poste ng Kuryente / Talahiban-Bukid; your choice is remembered). Opponent spider also cycles with ◀ ▶ arrows. **No stage/streak loss** (win +₱15, lose +₱5, HP restored).
- **Reading the battle:** Tap the enemy Intent badge for an explanation; at ≤25% HP a pulsing red vignette joins the heartbeat warning.
- **Retreat:** Leaving a main Labang battle counts as a loss (with confirmation). Leaving Arena has no penalty.

## Playable spiders (5)

1. **Gagambang Bahay** (House Orb-Weaver) - Starter
   - 45 HP, +0 ATK, 3 Energy
   - Passive: Start battle with 4 Block; heal 3 HP on win.
2. **Gagambang Tinik** (Spiny Orb-Weaver) - ₱80
   - 55 HP, +1 ATK, 3 Energy
   - Passive: If hit while you have Block, reflect 3 damage.
3. **Gagambang Kuryente** (Powerline Weaver) - ₱140
   - 38 HP, +1 ATK, 4 Energy
   - Passive: 4 Energy each turn; draw +1 card on Turn 1.
4. **Gagambang Ekis** (St. Andrew's Cross) - ₱160
   - 44 HP, +0 ATK, 3 Energy
   - Passive: Every 3rd Defend card applies 1 Weak.
5. **Gagambang Talon** (Tigre Jumping Hunter) - ₱220
   - 40 HP, +3 ATK, 3 Energy
   - Passive: First Attack each turn deals +4 bonus damage.

## Cards (15)

### Attack (6)
- Quick Bite (1): Deal 6 damage (+9)
- Stick Shove (1): Deal 5 damage and remove 5 enemy Block (+7 / +8)
- Venom Fang (1): Deal 4 damage and apply 3 Poison (+5 / +5)
- Pounce (2): Deal 13 damage (+18)
- Double Fang (1): Deal 4 damage twice (+6 twice)
- Silk Slam (2 -> 1+): Deal damage equal to current Block (min 6)

### Defend (5)
- Web Guard (1): Gain 6 Block (+9)
- Tight Grip (1): Gain 5 Block; retain 3 Block (+7 / retain 5)
- Cocoon Shell (2): Gain 14 Block (+19)
- Spiny Brace (1): Gain 5 Block; deal 4 thorns if hit (+7 / 6)
- Web Shake (0): Gain 3 Block and apply 1 Weak (+5)

### Heal / Utility (4)
- Morning Dew (1): Heal 7 HP (+11)
- Silk Focus (0): Gain +1 Energy and draw 1 card (+draw 2)
- Sticky Wrap (1): Apply 2 Weak and gain 4 Block (+3 / +6)
- Matchbox Rest (2): Heal 10 HP and gain 6 Block (+14 / +9)

## Maps / arenas
The arena background changes by stage:
- **Stages 1-3:** Bakuran / Sari-Sari Store
- **Stages 4-6:** Poste ng Kuryente
- **Stages 7+:** Talahiban / Bukid

## Audio and visuals
- **Background:** `assets/bg/sari-sari-store.jpeg` is used behind the app and main menu, and as the Stage 1-3 arena map (with a dark overlay for readability). Swap the file or the `--bg-image` variable in `src/css/01-base.css` to change it.
- **Sprites:** All 12 spider sets in `spriteManifest.js` have real PNG animation frames under `sprites/<id>/<state>/` (the 5 playable spiders plus enemy sets such as alikabok, kalawang, putik, hangin, itim, kidlat, reyna). Any missing set/state/frame falls back to the procedural pixel spider in `sprites.js`.
- **Animation:** `requestAnimationFrame` loop honours each state's fps. Idle loops, attacks/hits/recover play their full sequence, then return to idle. Enemies are mirrored to face the player.
- **Localization:** All player-facing text lives in `src/js/i18n.js` (EN + TL, 182 keys each with placeholder parity) in a casual Filipino mobile voice — short labels, natural Taglish, locked glossary (Labang, Barya, Kahon, Baraha, Tingting; Stage/Block/Energy loanwords). Spider passive text is bilingual in the same file; card descriptions are generated in `data.js` in both languages. EULA/Terms are plain-language summaries in `10-modals.js` (not legal advice).
- **Card art:** `assets/cards/card-design.jpeg` provides the art strip on each card, with type emblems and rarity dots.
- **Music:** `assets/audio/music/theme-loop.mp3` loops after the first tap/keypress (browser autoplay rules), ducks during battle, and has its own HUD toggle (🎵) plus a volume slider in Settings.
- **SFX clips:** Real clips in `assets/audio/sfx/` — `spider-01`…`spider-07` (cut from one sequential source recording at its silent gaps; played at random for hit/block/poison), plus `door` (Kahon tab), `heartbeat` (loops while player HP ≤ 25%), `piano-sparkles` (heal), `kids-yay` (win), and `cricket` (lose). Battles start with the synth card sound. Unprocessed originals are kept in `archive/source-audio/`.
- **Volume sliders:** Settings (⚙️) has Music and Sound Effects sliders (0–100%, live while dragging, persisted as `musicVolume`/`sfxVolume`; defaults 50%/85% preserve the original loudness). Mute toggles remain independent of slider level.
- **Synth fallback:** UI blips (click/card/coin/shield) are still synthesized with the Web Audio API in `audio.js`, and any missing/unplayable clip falls back to its synth equivalent.
- **Channel mutes:** 🔊 toggles sound effects, 🎵 toggles music; both persist in the save (`sfxMute`/`musicMute`, migrated from the legacy single `mute`).

## Save data
Progress is saved in `localStorage` (key: `gagamba_v2`) including:
- Barya
- Stage and streak
- Equipped spider
- Spider unlocks and upgrades
- Deck and card upgrades
- Sound-effects and music mute settings, haptics mute, battle speed, last daily-bonus date, keep-screen-awake preference, home mode, and arena choice (older saves migrate with defaults)

Use the **?** modal to reset save data.

## Capacitor / Android note
This project is structured for static packaging:
- Keep file paths relative.
- Run `npm run build:www` — it copies `index.html`, `src/`, `assets/`, and `sprites/` into Capacitor's `www/` directory (the layout `index.html` references).
- No external CDN or audio dependencies are required; image assets are bundled locally.

## Sprite animation
Gagambang Bahay (`spriteSet: "bahay"`) loads frames declared in `spriteManifest.js`:
`idle`, `walk`, `jump`, `attack`, `web`, `guard`, `hit`, `recover`, `death`, `telegraph`, `status`.

To add art for another spider:
1. Create `sprites/<id>/<state>/frame_N.png`.
2. Add an entry to `SPRITE_MANIFEST` (and optional `SPRITE_REFERENCE` sizing) in `spriteManifest.js`.
3. Set that spider's `spriteSet` to `<id>` in `spiders.js`.

Any missing set/state/frame falls back to the procedural spider, so the game always works offline.

> In git, frames ship as `sprites.zip` (see Files above) — re-pack it after adding/editing frames, or CI will build with the old frames.

### How to test sprite animations
1. Open `index.html` in a modern browser (a local static server avoids `file://` image restrictions on some setups).
2. Main menu / Kahon / preview: **Gagambang Bahay** uses the real idle loop.
3. Start **LABANG**:
   - Play an Attack card: **attack/jump** plays.
   - Play a Defend card: **guard** plays.
   - Play a Heal/utility card: **recover/web** plays.
   - End Turn when the enemy attacks: enemy **attack**, player **hit**.
   - Win: enemy **death**. Lose: player **death**.
4. Enemy-only spiders (alikabok, kalawang, putik, hangin, itim, kidlat, reyna) likewise use their frame sets when they appear as opponents.

