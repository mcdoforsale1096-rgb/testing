/* i18n.js
 * Bilingual English ("en") and Tagalog ("tl") localization for Gagamba: Tingting Clash.
 *
 * Style guide (casual Filipino mobile voice):
 * - Locked glossary: Labang, Barya (₱), Kahon, Baraha, Tingting; established
 *   loanwords kept where players expect them (Stage, Block, Energy, Turn, Deck).
 * - Short, punchy labels; sentence case except big CTAs (LABANG!, FIGHT!).
 * - TL is natural Taglish, not word-for-word translation of EN.
 * - Placeholders ({stage}, {count}, ...) and <strong> tags in help strings
 *   must be preserved exactly in both languages.
 */

const I18n = (() => {
  "use strict";

  let currentLang = "tl";

  const STRINGS = {
    en: {
      // HUD & Nav
      hudBaryaTitle: "Barya",
      hudStageTitle: "Stage and streak",
      hudStagePrefix: "S",
      hudSettingsLabel: "Settings",
      settingsTitle: "Settings",
      settingsMusic: "Music",
      settingsSfx: "Sound Effects",
      settingsHaptics: "Vibration",
      settingsSpeed: "Battle Speed",
      settingsLanguage: "Language",
      settingsFullscreen: "Fullscreen",
      settingsWakeLock: "Keep Screen Awake",
      settingsFx: "Battle Effects",
      chapterProgressLabel: "Chapter Progress",
      bossInStages: "Boss in {count} stages",
      bossWarningTitle: "Boss Battle Ahead!",
      bossWarningBody: "Reyna ng Tingting is waiting — heal up and upgrade first!",
      settingsOn: "On",
      settingsOff: "Off",
      dailyBonusTitle: "Daily Bonus",
      dailyBonusBody: "Welcome back! Claim +₱{amount} Barya and 5 Gems.",
      dailyBonusLater: "Later",
      btnPlaySelected: "Play Card",
      btnRefresh: "Refresh",
      discardEmpty: "No cards discarded yet.",
      floatRefresh: "Refreshed!",
      gemsLabel: "Gems",
      limitedLabel: "Limited offers",
      limitedEndsIn: "Ends in:",
      limitedSpiderBadge: "LIMITED",
      limitedEnded: "Offer ended",
      btnBuyGems: "Buy · 💎{cost}",
      ownedLabel: "In your deck",
      winGems: "+{amount} Gems",
      mysteryBoxTitle: "Mystery Box",
      mysteryBoxDesc: "A surprise in every box — this week's epic could be inside!",
      mysteryBoxOdds: "Odds: Epic card 12% · Jackpot ₱200 3% · Reyna 3% (on her weeks) · Pity: a limited item is guaranteed within 5 boxes. Duplicates become Gems.",
      mysteryBoxOpen: "Open!",
      mysteryBoxClaim: "Claim",
      boxRewardBarya: "You got {amount} Barya!",
      boxRewardGems: "You got {amount} Gems!",
      boxRewardCard: "Epic card: {name}!",
      boxRewardSpider: "REYNA JOINS YOU!",
      boxRewardDuplicate: "Duplicate! Converted to {amount} Gems.",
      barahaFilterAll: "All",
      barahaSortCost: "Cost ↑",
      barahaEmptyFilter: "No cards like this in your deck yet.",
      hudHelpLabel: "How to play",
      navMenu: "Home",
      navKahon: "Spiders",
      navBaraha: "Deck",

      // Title screen
      titleTagline: "Spider fights on a tingting stick!",
      btnPlay: "PLAY!",
      titleLangHint: "Language:",

      // Menu
      heroTag: "Retro spider card battles",
      statCoins: "Barya",
      statStreak: "Streak",
      statStage: "Stage",
      statDeck: "Deck",
      homeArenaLabel: "Battle arena",
      mapLabel: "Arena:",
      stageLabel: "Stage {stage}",
      matchboxOwner: "{name}'s matchbox",
      statLevel: "Level",
      statAttack: "Attack",
      statEnergy: "Energy",
      passiveLabel: "Passive:",
      btnFight: "FIGHT!",
      btnFullHp: "Full HP",
      btnHealHome: "Heal +15 HP (₱15)",
      nextOpponentLabel: "Next enemy",
      hpBossSuffix: " • BOSS",
      intentPrefix: "Enemy intent: {intent}",
      menuTip: "Tip: Read the enemy intent before you end your turn. Arenas change every few stages.",

      // Home mode selection
      modeSelectLabel: "Pick your mode",
      modeChapter: "Chapter Mode",
      modeChapterSub: "Climb the stages — win = rewards, lose = back to Stage 1",
      modeFree: "Free Mode",
      modeFreeSub: "Sparring — zero risk",

      // Arena
      arenaLabel: "Free sparring",
      arenaTitle: "Tingting Sparring Arena",
      arenaSubtitle: "Practice with any spider. Stage and streak stay safe.",
      arenaChooseOpponent: "Opponent spider",
      arenaChooseMap: "Choose arena",
      arenaPrevLabel: "Previous arena",
      arenaNextLabel: "Next arena",
      arenaOppPrevLabel: "Previous opponent",
      arenaOppNextLabel: "Next opponent",
      intentDetailTitle: "Enemy intent",
      intentDetailBody: "This is what the enemy will do after your turn. Attack deals the shown damage (25% less while Weak). Defend gains Block. Charging means its next attack hits harder.",
      arenaWinChip: "Win: +₱15",
      arenaLossChip: "Loss: +₱5",
      arenaNoLossChip: "Stage-safe",
      btnFreeFight: "FREE FIGHT!",

      // Kahon (Stable)
      kahonLabel: "Matchbox Stable",
      kahonTitle: "Your spiders",
      kahonSubtitle: "Pick your fighter, then buy and upgrade spiders with Barya.",
      chipEquipped: "Equipped",
      chipLocked: "Locked",
      chipOwned: "Owned",
      btnEquipped: "Equipped",
      btnEquip: "Equip",
      btnUpgradeHp: "+5 HP (₱{cost})",
      btnUpgradeAtk: "+1 ATK (₱{cost})",
      btnBuy: "Buy (₱{cost})",

      // Baraha (Deck & Shop)
      barahaLabel: "Deck & Card Shop",
      barahaTitle: "Your deck",
      barahaSubtitle: "Build your deck here — buy new cards or upgrade favorites before the next fight.",
      deckUpgrades: "Upgraded",
      activeDeckLabel: "Your deck",
      groupAttack: "Attack",
      groupDefend: "Defend",
      groupUtility: "Heal / Utility",
      cardFooterUpgraded: "Upgraded",
      cardFooterUpgradeCost: "Upgrade · ₱{cost}",
      btnMaxUpgrade: "Maxed out",
      btnUpgradeCard: "Upgrade · ₱{cost}",
      cardShopLabel: "Card Shop",
      cardFooterPrice: "Price: ₱{cost}",
      cardTypeAttack: "Attack",
      cardTypeDefend: "Defend",
      cardTypeUtility: "Utility",
      unknownCard: "Unknown card",

      // Maps
      mapBakuran: "Sari-Sari Store",
      mapPoste: "Powerline Post",
      mapTalahiban: "Bukid Field",

      // Battle
      btnLeave: "Leave",
      battleArenaTitle: "Free sparring",
      battleStageTitle: "Stage {stage}",
      battleTurnTitle: "Turn {turn}",
      hpBlockSuffix: " • Block {block}",
      pileDraw: "Draw: {count}",
      pileDiscard: "Discard: {count}",
      btnEndTurn: "End Turn",
      noActiveStatus: "No status yet — pick a card!",
      statusBlock: "Block {val}",
      statusRetain: "Retain {val}",
      statusThorns: "Thorns {val}",
      statusEnemyWeak: "Enemy Weak {val}",
      statusPoison: "Poison {val}",
      statusEnemyStrength: "Enemy +{val} ATK",
      floatBlock: "+{amount} Block",
      floatBuff: "Buffed up!",
      floatWeak: "Weak!",
      playCardAria: "Play {name}",

      // Intents
      intentUnknown: "Unknown",
      intentHeavyCharge: "Heavy hit {val}!",
      intentAttack: "Attack {val}",
      intentDefend: "Defend {val}",
      intentChargeDetail: "Charging ({detail})",
      intentCharge: "Charging…",

      // Battle End Modals
      arenaWinTitle: "Sparring win!",
      arenaWinBody: "Your spider takes the practice round. Nice one!",
      rewardLabel: "Your reward:",
      statusLabel: "Status:",
      arenaWinStatus: "Stage and streak untouched.",
      btnOk: "OK",
      winTitle: "Victory!",
      winBody: "You beat <strong>{name}</strong>!",
      progressLabel: "Progress:",
      winProgress: "Stage {stage} reached · streak {streak}",
      chooseRewardPrompt: "Pick 1 reward card:",
      btnSkipReward: "Skip",
      arenaLoseTitle: "Sparring lost",
      arenaLoseBody: "All good — it was just practice.",
      consolationLabel: "Consolation:",
      arenaLoseStatus: "HP restored. Stage and streak safe.",
      loseTitle: "Defeat!",
      loseBody: "Your spider is out of HP.",
      resultLabel: "Result:",
      loseResult: "Back to Stage 1 — HP fully restored for the next fight.",

      // Help / Language / Legal / Exit
      helpTitle: "How to Play",
      helpIntro: "<strong>Gagamba: Tingting Clash</strong> — spider card battles on a tingting stick.",
      helpBattleTip: "<p><strong>Tip:</strong> Check the enemy intent and your Energy before ending your turn.</p>",
      helpRules: [
        "<strong>Goal:</strong> Drop the enemy to 0 HP before your spider goes down.",
        "<strong>Energy:</strong> You refill Energy every turn. Each card costs Energy — big cards cost more.",
        "<strong>Cards:</strong> Tap a card to select it, then tap Play Card. Play as many as your Energy allows.",
        "<strong>Refresh:</strong> Once per turn, spend 1 Energy to ditch your hand and redraw the same number of cards.",
        "<strong>End Turn:</strong> Done? Tap End Turn — the enemy makes its move, then you draw 5 fresh cards.",
        "<strong>Intent:</strong> Shows the enemy's next move: Attack, Defend, or Charge up.",
        "<strong>Block:</strong> Absorbs damage first. It clears at your next turn unless the card says Retain.",
        "<strong>Weak:</strong> Weakened enemies hit 25% softer.",
        "<strong>Poison:</strong> Ticks at the start of the enemy turn, then drops by 1.",
        "<strong>Win (Labang):</strong> Earn Barya and pick 1 of 3 reward cards.",
        "<strong>Lose (Labang):</strong> Back to Stage 1, HP restored, +₱10 consolation Barya.",
        "<strong>Arena / Sparring:</strong> Free practice — no stage or streak loss, win or lose."
      ],
      helpMapsNote: "<strong>Arenas:</strong> Stage 1–3 Sari-Sari Store · 4–6 Powerline Post · 7+ Bukid Field.",
      helpLanguageLabel: "Language:",
      helpLegalLabel: "Legal:",
      btnGotIt: "Got it!",
      btnResetSave: "Reset Save",
      resetConfirmTitle: "Reset all progress?",
      resetConfirmBody: "This erases your Barya, cards, spiders, and stage. This cannot be undone.",
      btnConfirmReset: "Reset",
      btnCancel: "Cancel",
      exitArenaTitle: "Leave sparring?",
      exitArenaBody: "End this practice match. Your stage and streak are safe.",
      btnConfirmLeave: "Leave",
      btnReturn: "Back",
      forfeitTitle: "Retreat from battle?",
      forfeitBody: "Retreating from a Labang counts as a loss.",
      forfeitNote: "Back to Stage 1, streak resets, HP refills, +₱10 consolation.",
      btnForfeit: "Retreat",
      btnContinue: "Keep fighting",
      forfeitedTitle: "You retreated.",
      forfeitedBody: "That counts as a loss.",
      forfeitedNote: "Back to Stage 1 · +₱10 consolation · HP restored.",
      legalBack: "Back",
      legalClose: "Close",
      legalGateTitle: "Before you play",
      legalAgree: "Agree",
      legalDisagree: "Disagree",
      legalBlockedTitle: "Game closed",
      legalBlockedBody: "You must accept the Terms and Conditions to play. Thank you for understanding — you can close the game now.",
      titleCreditsBtn: "Credits",
      titleQuitBtn: "Quit",
      quitConfirmTitle: "Quit game?",
      quitConfirmBody: "Close Gagamba: Tingting Clash?",
      btnQuit: "Quit",
      quitFallbackBody: "You can close the tab or app now. Thanks for playing!",
      creditsGraphic: "Graphic and UI Design",
      creditsAudio: "Audio and Background Design",
      creditsBeta: "Beta Tester",
      creditsVisual: "Visual Analyst",
      creditsThanks: "Salamat to everyone who helped bring Gagamba to life — and to you for playing!"
    },

    tl: {
      // HUD & Nav
      hudBaryaTitle: "Barya",
      hudStageTitle: "Stage at streak",
      hudStagePrefix: "S",
      hudSettingsLabel: "Mga Setting",
      settingsTitle: "Mga Setting",
      settingsMusic: "Musika",
      settingsSfx: "Tunog",
      settingsHaptics: "Panginginig",
      settingsSpeed: "Bilis ng laban",
      settingsLanguage: "Wika",
      settingsFullscreen: "Fullscreen",
      settingsWakeLock: "Huwag patayin ang screen",
      settingsFx: "Mga epekto sa laban",
      chapterProgressLabel: "Progreso ng kabanata",
      bossInStages: "Boss sa loob ng {count} stage",
      bossWarningTitle: "Boss Battle na!",
      bossWarningBody: "Naghihintay si Reyna ng Tingting — mag-heal at mag-upgrade muna bago lumaban.",
      settingsOn: "Naka-on",
      settingsOff: "Naka-off",
      dailyBonusTitle: "Araw-araw na Bonus",
      dailyBonusBody: "Maligayang pagbabalik! Kunin ang +₱{amount} Barya at 5 Gems.",
      dailyBonusLater: "Mamaya",
      btnPlaySelected: "I-play ang card",
      btnRefresh: "I-refresh",
      discardEmpty: "Wala pang cards sa discard.",
      floatRefresh: "Na-refresh!",
      gemsLabel: "Gems",
      limitedLabel: "Limitadong alok",
      limitedEndsIn: "Matatapos sa:",
      limitedSpiderBadge: "LIMITADO",
      limitedEnded: "Tapos na ang offer",
      btnBuyGems: "Bilhin · 💎{cost}",
      ownedLabel: "Nasa deck mo na",
      winGems: "+{amount} na Gems",
      mysteryBoxTitle: "Mystery Box",
      mysteryBoxDesc: "May sorpresa sa bawat box — baka ang epic ngayong linggo ang laman!",
      mysteryBoxOdds: "Odds: Epic card 12% · Jackpot ₱200 3% · Reyna 3% (sa linggo niya) · Pity: garantisadong limited item sa loob ng 5 boxes. Ang duplicate ay magiging Gems.",
      mysteryBoxOpen: "Buksan!",
      mysteryBoxClaim: "Kunin",
      boxRewardBarya: "Nakakuha ka ng {amount} Barya!",
      boxRewardGems: "Nakakuha ka ng {amount} Gems!",
      boxRewardCard: "Epic card: {name}!",
      boxRewardSpider: "SUMALI SI REYNA SA'YO!",
      boxRewardDuplicate: "Duplicate! Naging {amount} Gems.",
      barahaFilterAll: "Lahat",
      barahaSortCost: "Enerhiya ↑",
      barahaEmptyFilter: "Wala pang card ng ganitong uri sa deck mo.",
      hudHelpLabel: "Paano maglaro",
      navMenu: "Home",
      navKahon: "Gagamba",
      navBaraha: "Baraha",

      // Title screen
      titleTagline: "Laban ng Gagamba sa Tingting!",
      btnPlay: "MAGLARO!",
      titleLangHint: "Wika:",

      // Menu
      heroTag: "Retro na laban ng gagamba",
      statCoins: "Barya",
      statStreak: "Streak",
      statStage: "Stage",
      statDeck: "Baraha",
      homeArenaLabel: "Arena ng laban",
      mapLabel: "Arena:",
      stageLabel: "Stage {stage}",
      matchboxOwner: "Matchbox ni {name}",
      statLevel: "Level",
      statAttack: "Atake",
      statEnergy: "Energy",
      passiveLabel: "Passive:",
      btnFight: "LABANG!",
      btnFullHp: "Puno na ang HP",
      btnHealHome: "Mag-heal +15 HP (₱15)",
      nextOpponentLabel: "Susunod na kalaban",
      hpBossSuffix: " • BOSS",
      intentPrefix: "Intent ng kalaban: {intent}",
      menuTip: "Tip: Basahin muna ang intent ng kalaban bago mo tapusin ang turn mo.",

      // Home mode selection
      modeSelectLabel: "Pili ng mode",
      modeChapter: "Mode ng Kabanata",
      modeChapterSub: "Akyat sa mga stage — panalo = may reward, talo = balik sa Stage 1",
      modeFree: "Libreng Mode",
      modeFreeSub: "Sparring — safe ang stage mo",

      // Arena
      arenaLabel: "Libreng sparring",
      arenaTitle: "Sparring sa Tingting",
      arenaSubtitle: "Mag-practice kahit sinong kalaban. Hindi mababawasan ang stage at streak mo.",
      arenaChooseOpponent: "Kalabang gagamba",
      arenaChooseMap: "Pumili ng arena",
      arenaPrevLabel: "Nakaraang arena",
      arenaNextLabel: "Susunod na arena",
      arenaOppPrevLabel: "Nakaraang kalaban",
      arenaOppNextLabel: "Susunod na kalaban",
      intentDetailTitle: "Balak ng kalaban",
      intentDetailBody: "Ito ang gagawin ng kalaban pagkatapos ng turn mo. Ang Atake ay magdudulot ng damage na nakita mo (bawasan ng 25% kapag Weak). Ang Depensa ay magdadagdag ng Block. Kapag nagcha-charge, mas masakit ang susunod nitong atake.",
      arenaWinChip: "Panalo: +₱15",
      arenaLossChip: "Talo: +₱5",
      arenaNoLossChip: "Safe ang stage",
      btnFreeFight: "LIBRENG LABAN!",

      // Kahon (Stable)
      kahonLabel: "Ang Kahon",
      kahonTitle: "Mga gagamba mo",
      kahonSubtitle: "Piliin ang fighter mo, tapos bumili at mag-upgrade ng gagamba gamit ang Barya.",
      chipEquipped: "Ginagamit",
      chipLocked: "Naka-lock",
      chipOwned: "Nabili",
      btnEquipped: "Ginagamit",
      btnEquip: "Gamitin",
      btnUpgradeHp: "+5 HP (₱{cost})",
      btnUpgradeAtk: "+1 ATK (₱{cost})",
      btnBuy: "Bilhin (₱{cost})",

      // Baraha (Deck & Shop)
      barahaLabel: "Baraha at Tindahan",
      barahaTitle: "Ang baraha mo",
      barahaSubtitle: "Buuin ang deck mo dito — bumili ng bagong cards o i-upgrade ang mga favorite mo bago ang susunod na laban.",
      deckUpgrades: "Na-upgrade",
      activeDeckLabel: "Deck mo",
      groupAttack: "Atake",
      groupDefend: "Depensa",
      groupUtility: "Heal / Suporta",
      cardFooterUpgraded: "Na-upgrade",
      cardFooterUpgradeCost: "I-upgrade · ₱{cost}",
      btnMaxUpgrade: "Max na",
      btnUpgradeCard: "I-upgrade · ₱{cost}",
      cardShopLabel: "Tindahan ng Baraha",
      cardFooterPrice: "Presyo: ₱{cost}",
      cardTypeAttack: "Atake",
      cardTypeDefend: "Depensa",
      cardTypeUtility: "Suporta",
      unknownCard: "Di kilalang card",

      // Maps
      mapBakuran: "Sari-Sari Store",
      mapPoste: "Poste ng Kuryente",
      mapTalahiban: "Bukid / Talahiban",

      // Battle
      btnLeave: "Umalis",
      battleArenaTitle: "Libreng sparring",
      battleStageTitle: "Stage {stage}",
      battleTurnTitle: "Turn {turn}",
      hpBlockSuffix: " • Block {block}",
      pileDraw: "Draw: {count}",
      pileDiscard: "Discard: {count}",
      btnEndTurn: "Tapusin ang turn",
      noActiveStatus: "Walang status — pumili ng card!",
      statusBlock: "Block {val}",
      statusRetain: "Retain {val}",
      statusThorns: "Thorns {val}",
      statusEnemyWeak: "Weak ng kalaban {val}",
      statusPoison: "Poison {val}",
      statusEnemyStrength: "Kalaban +{val} ATK",
      floatBlock: "+{amount} Block",
      floatBuff: "Buff!",
      floatWeak: "Weak!",
      playCardAria: "Laruin ang {name}",

      // Intents
      intentUnknown: "Di alam",
      intentHeavyCharge: "Todo-atake {val}!",
      intentAttack: "Atake {val}",
      intentDefend: "Depensa {val}",
      intentChargeDetail: "Nagcha-charge ({detail})",
      intentCharge: "Nagcha-charge…",

      // Battle End Modals
      arenaWinTitle: "Panalo ka sa sparring!",
      arenaWinBody: "Panalo ang gagamba mo sa practice. Galing!",
      rewardLabel: "Reward mo:",
      statusLabel: "Status:",
      arenaWinStatus: "Walang binago sa stage at streak mo.",
      btnOk: "OK",
      winTitle: "Panalo!",
      winBody: "Tinalo mo si <strong>{name}</strong>!",
      progressLabel: "Progreso:",
      winProgress: "Nasa Stage {stage} ka na · streak {streak}",
      chooseRewardPrompt: "Pumili ng 1 reward card:",
      btnSkipReward: "Laktawan",
      arenaLoseTitle: "Talo sa sparring",
      arenaLoseBody: "Okay lang — practice lang ito.",
      consolationLabel: "Pampalubag-loob:",
      arenaLoseStatus: "Na-restore ang HP mo. Safe ang stage at streak.",
      loseTitle: "Talo!",
      loseBody: "Naubos na ang HP ng gagamba mo.",
      resultLabel: "Resulta:",
      loseResult: "Balik sa Stage 1 — full na ulit ang HP mo para sa susunod na laban.",

      // Help / Language / Legal / Exit
      helpTitle: "Paano maglaro",
      helpIntro: "Ang <strong>Gagamba: Tingting Clash</strong> ay card battle ng gagamba sa ibabaw ng tingting stick.",
      helpBattleTip: "<p><strong>Tip:</strong> Tingnan ang intent ng kalaban at ang Energy mo bago mo tapusin ang turn.</p>",
      helpRules: [
        "<strong>Layunin:</strong> Ipababa sa 0 HP ang kalaban bago bumagsak ang gagamba mo.",
        "<strong>Energy:</strong> Napupuno ang Energy mo kada turn. May cost ang bawat card — mas malakas, mas mahal.",
        "<strong>Cards:</strong> Pindutin ang card para piliin, tapos pindutin ang Play Card. Maglaro hangga't may Energy ka.",
        "<strong>Refresh:</strong> Minsan kada turn, gumastos ng 1 Energy para itapon ang hand mo at humugot ng kaparehong bilang.",
        "<strong>Tapusin ang turn:</strong> Tapos na? Pindutin ang Tapusin ang turn — gagalaw ang kalaban, tapos huhugot ka ng 5 bagong cards.",
        "<strong>Intent:</strong> Pinapakita ng Intent ang susunod na galaw ng kalaban: Atake, Depensa, o Nagcha-charge.",
        "<strong>Block:</strong> Sinisipsip muna ng Block ang damage. Nawawala ito sa simula ng susunod mong turn, maliban kung Retain ang card.",
        "<strong>Weak:</strong> Mas mahina ng 25% ang atake ng kalaban kapag Weak siya.",
        "<strong>Poison:</strong> Tumatama ang Poison sa simula ng turn ng kalaban, tapos bumababa ng 1.",
        "<strong>Panalo (Labang):</strong> Manalo sa Labang: kumita ng Barya at pumili ng 1 sa 3 reward cards.",
        "<strong>Talo (Labang):</strong> Matalo sa Labang: balik sa Stage 1, full ang HP, may +₱10 pampalubag-loob.",
        "<strong>Arena / Sparring:</strong> Libreng practice — walang stage o streak na mawawala, panalo man o talo."
      ],
      helpMapsNote: "<strong>Mga Arena:</strong> Stage 1–3 Sari-Sari Store · 4–6 Poste ng Kuryente · 7+ Bukid / Talahiban.",
      helpLanguageLabel: "Wika:",
      helpLegalLabel: "Legal:",
      btnGotIt: "Gets!",
      btnResetSave: "I-reset ang save",
      resetConfirmTitle: "I-reset ang lahat ng progress?",
      resetConfirmBody: "Mabubura ang Barya, cards, gagamba, at stage mo. Hindi na ito maibabalik.",
      btnConfirmReset: "I-reset",
      btnCancel: "Kanselahin",
      exitArenaTitle: "Aalis sa sparring?",
      exitArenaBody: "Ititigil ang practice na ito. Safe ang stage at streak mo.",
      btnConfirmLeave: "Umalis",
      btnReturn: "Bumalik",
      forfeitTitle: "Aatras ka sa laban?",
      forfeitBody: "Ituturing na talo ang pag-atras sa Labang.",
      forfeitNote: "Balik sa Stage 1, ma-reset ang streak, mapupuno ang HP, +₱10 pampalubag-loob.",
      btnForfeit: "Umatras",
      btnContinue: "Laban pa rin",
      forfeitedTitle: "Umatras ka.",
      forfeitedBody: "Talo na ito.",
      forfeitedNote: "Balik sa Stage 1 · +₱10 pampalubag-loob · puno na ang HP.",
      legalBack: "Bumalik",
      legalClose: "Isara",
      legalGateTitle: "Bago ka maglaro",
      legalAgree: "Sumasang-ayon",
      legalDisagree: "Hindi sumasang-ayon",
      legalBlockedTitle: "Sarado ang laro",
      legalBlockedBody: "Kailangan mong tanggapin ang Terms and Conditions para makalaro. Salamat sa pag-unawa — maaari mo nang isara ang laro.",
      titleCreditsBtn: "Credits",
      titleQuitBtn: "Umalis",
      quitConfirmTitle: "Aalis sa laro?",
      quitConfirmBody: "Isasara ang Gagamba: Tingting Clash?",
      btnQuit: "Umalis",
      quitFallbackBody: "Maaari mo nang isara ang tab o app. Salamat sa paglalaro!",
      creditsGraphic: "Graphic at UI Design",
      creditsAudio: "Audio at Background Music",
      creditsBeta: "Beta Tester",
      creditsVisual: "Visual Analyst",
      creditsThanks: "Salamat sa lahat ng tumulong para buhayin ang Gagamba — at sa'yo na naglalaro!"
    }
  };

  const SPIDER_TRANSLATIONS = {
    bahay: {
      passiveLabel: { en: "Ceiling Survivor", tl: "Ligtas sa Kisame" },
      passiveDesc: {
        en: "Start every battle with 4 Block. Win a battle, heal 3 HP.",
        tl: "Magsimula ng bawat laban na may 4 Block. Manalo ng laban, +3 HP heal."
      }
    },
    tinik: {
      passiveLabel: { en: "Thorny Carapace", tl: "Matinik na Baluti" },
      passiveDesc: {
        en: "When an enemy hits you while you have Block, bounce 3 damage back at them.",
        tl: "Kapag may Block ka at tinamaan ka ng kalaban, ibalik ang 3 damage sa kanya."
      }
    },
    kuryente: {
      passiveLabel: { en: "High Voltage", tl: "Mataas na Boltahe" },
      passiveDesc: {
        en: "4 Energy every turn, and draw 1 extra card on Turn 1.",
        tl: "4 Energy kada turn, plus 1 dagdag na card sa Turn 1."
      }
    },
    ekis: {
      passiveLabel: { en: "Cross Web", tl: "Krus na Sapot" },
      passiveDesc: {
        en: "Every 3rd Defend card you play Weakens the enemy (-25% attack).",
        tl: "Tuwing ika-3 Defend card mo, ma-Weak ang kalaban (-25% ang atake niya)."
      }
    },
    talon: {
      passiveLabel: { en: "Ambush Leap", tl: "Sorpresang Lukso" },
      passiveDesc: {
        en: "Your first Attack each turn deals +4 bonus damage.",
        tl: "Ang unang atake mo kada turn ay may +4 na bonus damage."
      }
    },
    reyna: {
      passiveLabel: { en: "Royal Guard", tl: "Bantay ng Reyna" },
      passiveDesc: {
        en: "Start battles with 6 Block, and gain +2 Block whenever you play a Defend card.",
        tl: "Magsimula ng laban na may 6 Block, at +2 Block tuwing maglalaro ka ng Defend card."
      }
    }
  };

  function normalizeLang(lang) {
    return lang === "en" ? "en" : "tl";
  }

  function setLang(lang) {
    currentLang = normalizeLang(lang);
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = currentLang === "tl" ? "tl" : "en";
    }
    return currentLang;
  }

  function getLang() {
    return currentLang;
  }

  function t(key, vars) {
    const dict = STRINGS[currentLang] || STRINGS.tl;
    let value = dict[key] != null ? dict[key] : (STRINGS.en[key] != null ? STRINGS.en[key] : key);
    if (Array.isArray(value)) {
      return value;
    }
    if (vars) {
      Object.keys(vars).forEach((varKey) => {
        value = String(value).replace(new RegExp(`\\{${varKey}\\}`, "g"), String(vars[varKey]));
      });
    }
    return value;
  }

  function mapName(mapKey, fallback) {
    if (mapKey === "talahiban") return t("mapTalahiban");
    if (mapKey === "poste") return t("mapPoste");
    if (mapKey === "bakuran") return t("mapBakuran");
    return fallback || "";
  }

  function spiderPassiveLabel(spider) {
    const entry = spider && SPIDER_TRANSLATIONS[spider.id];
    if (entry && entry.passiveLabel[currentLang]) {
      return entry.passiveLabel[currentLang];
    }
    return spider ? spider.passiveLabel : "";
  }

  function spiderPassiveDesc(spider) {
    const entry = spider && SPIDER_TRANSLATIONS[spider.id];
    if (entry && entry.passiveDesc[currentLang]) {
      return entry.passiveDesc[currentLang];
    }
    return spider ? spider.passiveDesc : "";
  }

  return {
    setLang,
    getLang,
    normalizeLang,
    t,
    mapName,
    spiderPassiveLabel,
    spiderPassiveDesc
  };
})();
