/* audio.js
 * Sound engine: synthesized retro SFX (Web Audio API) plus real audio clips
 * from assets/audio/, split into two independent channels:
 *   - music: looping BGM (assets/audio/music/), own mute + battle ducking
 *   - sfx:   one-shot clips (assets/audio/sfx/) and synthesized tones, own mute
 * Clips are played through HTMLAudio elements (not fetch/decodeAudioData) so
 * they also work when index.html is opened directly via file://. The synth
 * sounds remain as fallback whenever a clip is missing or cannot play.
 * Legacy single-mute behavior is kept via `Sfx.mute` (alias of the SFX mute).
 */

const Sfx = {
  ctx: null,
  sfxGain: null,
  mute: false, // legacy alias, kept in sync with sfxMute
  sfxMute: false,
  musicMute: false,
  hapticsMute: false,
  musicDuck: 1,
  musicEl: null,
  loopEls: {},

  musicVolume: 0.5,
  sfxVolume: 0.85,
  DUCK_VOLUME: 0.45,

  MUSIC_URL: "assets/audio/music/theme-loop.mp3",
  CLIPS: {
    door: "assets/audio/sfx/door.mp3",
    heartbeat: "assets/audio/sfx/heartbeat.mp3",
    cricket: "assets/audio/sfx/cricket.mp3",
    "kids-yay": "assets/audio/sfx/kids-yay.mp3",
    "piano-sparkles": "assets/audio/sfx/piano-sparkles.mp3"
  },
  SPIDER_CLIPS: [
    "assets/audio/sfx/spider-01.mp3",
    "assets/audio/sfx/spider-02.mp3",
    "assets/audio/sfx/spider-03.mp3",
    "assets/audio/sfx/spider-04.mp3",
    "assets/audio/sfx/spider-05.mp3",
    "assets/audio/sfx/spider-06.mp3",
    "assets/audio/sfx/spider-07.mp3"
  ],
  // Event names routed to real clips instead of synth tones.
  CLIP_EVENTS: {
    door: "door",
    heal: "piano-sparkles",
    win: "kids-yay",
    lose: "cricket"
  },

  ensureContext() {
    if (this.ctx) {
      return this.ctx;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      return null;
    }

    this.ctx = new AudioContextClass();
    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxMute ? 0 : this.sfxVolume;
    this.sfxGain.connect(this.ctx.destination);
    return this.ctx;
  },

  unlock() {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {
        // Ignore resume errors; playback will be attempted on the next gesture.
      });
    }
    this.preloadClips();
    this.startMusic();
  },

  /* ---------- Channel mutes (independent music / sfx) ---------- */

  setSfxMute(muted) {
    this.sfxMute = !!muted;
    this.mute = this.sfxMute; // legacy sync
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMute ? 0 : this.sfxVolume, this.ctx.currentTime, 0.02);
    }
    this.applyLoopVolumes();
  },

  setMusicVolume(volume) {
    this.musicVolume = Math.min(1, Math.max(0, Number(volume) || 0));
    this.applyMusicVolume();
  },

  setSfxVolume(volume) {
    this.sfxVolume = Math.min(1, Math.max(0, Number(volume) || 0));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMute ? 0 : this.sfxVolume, this.ctx.currentTime, 0.02);
    }
    this.applyLoopVolumes();
  },

  applyLoopVolumes() {
    Object.values(this.loopEls).forEach((el) => {
      if (el) {
        el.volume = this.sfxMute ? 0 : this.sfxVolume;
      }
    });
  },

  setMusicMute(muted) {
    this.musicMute = !!muted;
    this.applyMusicVolume();
    if (!this.musicMute) {
      this.startMusic();
    }
  },

  setHapticsMute(muted) {
    this.hapticsMute = !!muted;
  },

  applyMusicVolume() {
    if (this.musicEl) {
      this.musicEl.volume = this.musicMute ? 0 : this.musicVolume * this.musicDuck;
    }
  },

  /* ---------- Background music ---------- */

  startMusic() {
    if (this.musicEl || typeof Audio === "undefined") {
      return;
    }
    try {
      const el = new Audio(this.MUSIC_URL);
      el.loop = true;
      el.preload = "auto";
      el.volume = this.musicMute ? 0 : this.musicVolume * this.musicDuck;
      this.musicEl = el;
      const started = el.play();
      if (started && typeof started.catch === "function") {
        started.catch(() => {
          // Autoplay blocked (no gesture yet); unlock() will retry.
          this.musicEl = null;
        });
      }
    } catch (error) {
      this.musicEl = null;
    }
  },

  stopMusic() {
    if (this.musicEl) {
      try {
        this.musicEl.pause();
      } catch (error) {
        // Ignore.
      }
      this.musicEl = null;
    }
  },

  duckMusic(ducked) {
    this.musicDuck = ducked ? this.DUCK_VOLUME : 1;
    this.applyMusicVolume();
  },

  /* ---------- Real clips ---------- */

  preloadClips() {
    if (typeof Audio === "undefined") {
      return;
    }
    try {
      const urls = Object.values(this.CLIPS).concat(this.SPIDER_CLIPS);
      urls.forEach((url) => {
        const el = new Audio();
        el.preload = "auto";
        el.src = url;
        el.load();
      });
    } catch (error) {
      // Preloading is best-effort only.
    }
  },

  playClipUrl(url, volume) {
    if (typeof Audio === "undefined") {
      return false;
    }
    try {
      const el = new Audio(url);
      el.volume = volume == null ? this.sfxVolume : volume;
      const started = el.play();
      if (started && typeof started.catch === "function") {
        started.catch(() => {});
      }
      return true;
    } catch (error) {
      return false;
    }
  },

  playClip(name) {
    const url = this.CLIPS[name];
    return url ? this.playClipUrl(url) : false;
  },

  playSpider() {
    const url = this.SPIDER_CLIPS[Math.floor(Math.random() * this.SPIDER_CLIPS.length)];
    return url ? this.playClipUrl(url) : false;
  },

  startLoop(key, name) {
    if (this.loopEls[key] || typeof Audio === "undefined") {
      return;
    }
    const url = this.CLIPS[name];
    if (!url) {
      return;
    }
    try {
      const el = new Audio(url);
      el.loop = true;
      el.volume = this.sfxMute ? 0 : this.sfxVolume;
      this.loopEls[key] = el;
      const started = el.play();
      if (started && typeof started.catch === "function") {
        started.catch(() => {
          this.loopEls[key] = null;
        });
      }
    } catch (error) {
      this.loopEls[key] = null;
    }
  },

  stopLoop(key) {
    const el = this.loopEls[key];
    if (el) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch (error) {
        // Ignore.
      }
      this.loopEls[key] = null;
    }
  },

  setLowHpWarning(active) {
    if (active) {
      this.startLoop("heartbeat", "heartbeat");
    } else {
      this.stopLoop("heartbeat");
    }
  },

  /* ---------- Synthesized tones (fallback + UI blips) ---------- */

  tone(ctx, startTime, frequency, duration, type, volume, slideTo) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    if (slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), startTime + duration);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    oscillator.connect(gain);
    gain.connect(this.sfxGain || ctx.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration + 0.02);
  },

  noise(ctx, startTime, duration, volume) {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    source.buffer = buffer;
    filter.type = "highpass";
    filter.frequency.value = 900;
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain || ctx.destination);

    source.start(startTime);
    source.stop(startTime + duration + 0.02);
  },

  playSynth(name, ctx, now) {
    switch (name) {
      case "click":
        this.tone(ctx, now, 520, 0.05, "square", 0.05);
        break;

      case "card":
        this.tone(ctx, now, 420, 0.06, "triangle", 0.06);
        this.tone(ctx, now + 0.05, 640, 0.07, "triangle", 0.05);
        break;

      case "hit":
        this.tone(ctx, now, 180, 0.1, "square", 0.08, 90);
        this.noise(ctx, now, 0.06, 0.05);
        break;

      case "block":
        this.tone(ctx, now, 260, 0.08, "triangle", 0.05);
        this.tone(ctx, now + 0.06, 380, 0.09, "triangle", 0.05);
        break;

      case "heal":
        this.tone(ctx, now, 520, 0.09, "sine", 0.05);
        this.tone(ctx, now + 0.08, 780, 0.12, "sine", 0.05);
        break;

      case "poison":
        this.tone(ctx, now, 220, 0.12, "sawtooth", 0.04, 140);
        this.tone(ctx, now + 0.08, 180, 0.12, "sawtooth", 0.035, 120);
        break;

      case "coin":
        this.tone(ctx, now, 880, 0.05, "square", 0.05);
        this.tone(ctx, now + 0.05, 1320, 0.1, "square", 0.05);
        break;

      case "win":
        this.tone(ctx, now, 523, 0.1, "square", 0.05);
        this.tone(ctx, now + 0.1, 659, 0.1, "square", 0.05);
        this.tone(ctx, now + 0.2, 784, 0.12, "square", 0.05);
        this.tone(ctx, now + 0.32, 1046, 0.2, "square", 0.05);
        break;

      case "lose":
        this.tone(ctx, now, 280, 0.16, "sawtooth", 0.05, 180);
        this.tone(ctx, now + 0.14, 180, 0.22, "sawtooth", 0.05, 110);
        break;

      case "shield":
        this.tone(ctx, now, 330, 0.08, "triangle", 0.05);
        this.tone(ctx, now + 0.05, 494, 0.1, "triangle", 0.04);
        break;

      default:
        this.tone(ctx, now, 440, 0.05, "square", 0.04);
        break;
    }
  },

  play(name) {
    // Haptics are their own channel: they fire even when SFX is muted.
    const pattern = { hit: 25, block: 20, poison: 35, coin: 15, heal: 20, win: [40, 60, 40], lose: [60, 80, 60] }[name];
    if (pattern && !this.hapticsMute && typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch (error) {
        // Ignore unsupported/denied vibration.
      }
    }

    if (this.sfxMute) {
      return;
    }

    // Real spider noises for combat impacts.
    if (name === "hit" || name === "block" || name === "poison") {
      if (this.playSpider()) {
        return;
      }
    }

    // Real clips mapped to game events.
    const clipName = this.CLIP_EVENTS[name];
    if (clipName && this.playClip(clipName)) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime + 0.01;
    this.playSynth(name, ctx, now);
  }
};
