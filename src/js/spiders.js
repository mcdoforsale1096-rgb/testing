/* spiders.js
 * Playable spider roster and upgrade/purchase metadata.
 * Kept separate from data.js so spider balance and sprite wiring live in one place.
 *
 * spriteSet: key into SPRITE_MANIFEST (spriteManifest.js). When null (or missing),
 * the game falls back to the procedural canvas spider in sprites.js.
 */

const SPIDERS = [
  {
    id: "bahay",
    name: "Gagambang Bahay",
    englishName: "House Orb-Weaver",
    hp: 45,
    atk: 0,
    energy: 3,
    cost: 0,
    color: "#a98467",
    passive: "ceiling_survivor",
    passiveLabel: "Ceiling Survivor",
    passiveDesc: "Start every battle with 4 Block and heal 3 HP upon winning a match.",
    spriteSet: "bahay"
  },
  {
    id: "tinik",
    name: "Gagambang Tinik",
    englishName: "Spiny Orb-Weaver",
    hp: 55,
    atk: 1,
    energy: 3,
    cost: 80,
    color: "#d94f4f",
    passive: "thorny_carapace",
    passiveLabel: "Thorny Carapace",
    passiveDesc: "Whenever hit by an enemy attack while you have active Block, reflect 3 damage back to the attacker.",
    spriteSet: "tinik"
  },
  {
    id: "kuryente",
    name: "Gagambang Kuryente",
    englishName: "Powerline Weaver",
    hp: 38,
    atk: 1,
    energy: 4,
    cost: 140,
    color: "#f2d134",
    passive: "high_voltage",
    passiveLabel: "High Voltage",
    passiveDesc: "Start each turn with 4 Energy (+1 max) and draw +1 extra card on Turn 1.",
    spriteSet: "kuryente"
  },
  {
    id: "ekis",
    name: "Gagambang Ekis",
    englishName: "St. Andrew's Cross",
    hp: 44,
    atk: 0,
    energy: 3,
    cost: 160,
    color: "#8fd9d0",
    passive: "cross_web",
    passiveLabel: "Cross Web",
    passiveDesc: "Every 3rd Defend card played in a battle automatically applies 1 Weak (-25% enemy attack damage) to the enemy.",
    spriteSet: "ekis"
  },
  {
    id: "talon",
    name: "Gagambang Talon",
    englishName: "Tigre Jumping Hunter",
    hp: 40,
    atk: 3,
    energy: 3,
    cost: 220,
    color: "#c07fd9",
    passive: "ambush_leap",
    passiveLabel: "Ambush Leap",
    passiveDesc: "The first Attack card played each turn deals +4 bonus damage.",
    spriteSet: "talon"
  },
  {
    id: "reyna",
    name: "Reyna ng Tingting",
    englishName: "Queen of the Tingting",
    hp: 62,
    atk: 2,
    energy: 3,
    cost: 350,
    color: "#7a144b",
    passive: "royal_guard",
    passiveLabel: "Royal Guard",
    passiveDesc: "Start battles with 6 Block, and gain +2 Block whenever you play a Defend card.",
    spriteSet: "reyna",
    limited: true,
    gemPrice: 60
  }
];
