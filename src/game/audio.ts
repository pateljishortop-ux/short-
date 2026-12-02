import { NAMES_EN, NAMES_HI } from './constants';

export type VoiceLang = 'off' | 'hi' | 'en';
export type SfxPack = 'arcade' | 'crystal' | 'retro';

const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5] as const;

export class AudioController {
  private actx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private voices: SpeechSynthesisVoice[] = [];
  public soundOn = true;
  public voiceLang: VoiceLang = 'off';
  public sfxPack: SfxPack = 'arcade';
  public volume = 0.85;

  constructor() {
    this.loadVoices();
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.addEventListener?.('voiceschanged', () => this.loadVoices());
      }
    } catch {
      // Ignore speech synthesis initialization errors
    }
  }

  public unlock() {
    try {
      if (!this.actx) {
        const Ctor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (Ctor) {
          this.actx = new Ctor();
          this.master = this.actx.createGain();
          this.master.gain.value = this.volume;
          this.master.connect(this.actx.destination);
          this.noiseBuf = this.buildNoiseBuffer(this.actx);
        }
      }
      if (this.actx && this.actx.state === 'suspended') {
        void this.actx.resume();
      }
    } catch {
      // Ignore audio context errors
    }
  }

  private buildNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * 0.25);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  private loadVoices() {
    try {
      this.voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    } catch {
      this.voices = [];
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.min(1, Math.max(0, vol));
    if (this.master && this.actx) {
      this.master.gain.setValueAtTime(this.volume, this.actx.currentTime);
    }
  }

  public setSfxPack(pack: SfxPack) {
    this.sfxPack = pack;
    this.playTestPreview();
  }

  private scheduleTone(
    delay: number,
    f1: number,
    dur: number,
    type: OscillatorType,
    vol: number,
    f2?: number,
  ) {
    if (!this.soundOn || !this.actx || !this.master) return;
    try {
      const t = this.actx.currentTime + delay;
      const o = this.actx.createOscillator();
      const g = this.actx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(30, f1), t);
      if (f2 !== undefined) {
        o.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
      }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + dur + 0.025);
    } catch {
      // Ignore audio playback errors
    }
  }

  private scheduleNoise(delay: number, dur: number, filterFreq: number, q: number, vol: number) {
    if (!this.soundOn || !this.actx || !this.master || !this.noiseBuf) return;
    try {
      const t = this.actx.currentTime + delay;
      const src = this.actx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = this.actx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, t);
      filter.Q.setValueAtTime(q, t);
      const g = this.actx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start(t);
      src.stop(t + dur + 0.015);
    } catch {
      // Ignore noise playback errors
    }
  }

  public tone(
    f: number,
    d: number,
    type: OscillatorType = 'sine',
    v = 0.06,
    f2?: number,
  ) {
    this.scheduleTone(0, f, d, type, v, f2);
  }

  public playUiTap() {
    if (!this.soundOn) return;
    this.unlock();
    if (this.sfxPack === 'retro') {
      this.scheduleTone(0, 740, 0.045, 'square', 0.035, 980);
    } else if (this.sfxPack === 'crystal') {
      this.scheduleTone(0, 1280, 0.06, 'sine', 0.045, 1480);
    } else {
      this.scheduleTone(0, 560, 0.045, 'triangle', 0.05, 760);
      this.scheduleNoise(0, 0.02, 2400, 1.8, 0.025);
    }
  }

  public playDiceTick(progress: number) {
    if (!this.soundOn) return;
    const pitchBase = 340 + progress * 220 + Math.random() * 140;
    if (this.sfxPack === 'retro') {
      this.scheduleTone(0, pitchBase, 0.04, 'square', 0.035);
    } else if (this.sfxPack === 'crystal') {
      this.scheduleTone(0, pitchBase * 2.1, 0.045, 'sine', 0.035);
      this.scheduleNoise(0, 0.02, 3200, 2.2, 0.025);
    } else {
      this.scheduleTone(0, pitchBase, 0.035, 'triangle', 0.04, pitchBase * 0.7);
      this.scheduleNoise(0, 0.028, 1900 + Math.random() * 700, 2.0, 0.055);
    }
  }

  public playDiceLand(val: number) {
    if (!this.soundOn) return;
    const wave: OscillatorType = this.sfxPack === 'retro' ? 'square' : 'triangle';
    if (this.sfxPack !== 'retro') {
      this.scheduleNoise(0, 0.045, 950, 1.4, 0.06);
    }
    this.scheduleTone(0, 240, 0.07, wave, 0.07, 150);

    if (val === 6) {
      // Lucky 6 sparkle!
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.scheduleTone(
          0.03 + idx * 0.055,
          n,
          0.16,
          this.sfxPack === 'crystal' ? 'sine' : wave,
          0.07,
        );
      });
    } else {
      const f = 520 + val * 45;
      this.scheduleTone(0.03, f, 0.12, this.sfxPack === 'crystal' ? 'sine' : wave, 0.075, f * 1.12);
    }
  }

  public playTokenSpawn() {
    if (!this.soundOn) return;
    if (this.sfxPack === 'retro') {
      this.scheduleTone(0, 330, 0.08, 'square', 0.055, 660);
      this.scheduleTone(0.07, 660, 0.12, 'square', 0.055, 990);
    } else if (this.sfxPack === 'crystal') {
      this.scheduleTone(0, 659.25, 0.14, 'sine', 0.075, 987.77);
      this.scheduleTone(0.06, 1318.5, 0.18, 'sine', 0.06);
    } else {
      this.scheduleTone(0, 290, 0.12, 'triangle', 0.08, 680);
      this.scheduleTone(0.07, 720, 0.13, 'sine', 0.07, 940);
    }
  }

  public playHop(stepIdx = 0) {
    if (!this.soundOn) return;
    const note = PENTA[stepIdx % PENTA.length];
    if (this.sfxPack === 'retro') {
      this.scheduleTone(0, note * 0.85, 0.07, 'square', 0.04, note * 1.05);
    } else if (this.sfxPack === 'crystal') {
      this.scheduleTone(0, note * 1.5, 0.1, 'sine', 0.065, note * 1.56);
    } else {
      this.scheduleTone(0, note * 0.9, 0.085, 'triangle', 0.075, note * 1.08);
      this.scheduleTone(0.01, note * 1.8, 0.05, 'sine', 0.03);
    }
  }

  public playSafeStar() {
    if (!this.soundOn) return;
    const wave: OscillatorType = this.sfxPack === 'retro' ? 'square' : 'sine';
    this.scheduleTone(0, 783.99, 0.16, wave, 0.06);
    this.scheduleTone(0.05, 987.77, 0.18, wave, 0.06);
    this.scheduleTone(0.1, 1174.66, 0.24, wave, 0.055);
  }

  public playCapture() {
    if (!this.soundOn) return;
    this.scheduleNoise(0, 0.14, 700, 0.9, 0.11);
    this.scheduleTone(0, 220, 0.18, 'sawtooth', 0.09, 55);
    this.scheduleTone(0.04, 420, 0.42, 'sawtooth', 0.06, 95);
    this.scheduleTone(0.12, 190, 0.3, 'triangle', 0.08, 70);
  }

  public playReachHome() {
    if (!this.soundOn) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const wave: OscillatorType =
      this.sfxPack === 'retro' ? 'square' : this.sfxPack === 'crystal' ? 'sine' : 'triangle';
    notes.forEach((n, idx) => {
      this.scheduleTone(idx * 0.075, n, 0.22, wave, 0.08);
    });
  }

  public playNoMove() {
    if (!this.soundOn) return;
    const wave: OscillatorType = this.sfxPack === 'retro' ? 'square' : 'triangle';
    this.scheduleTone(0, 260, 0.11, wave, 0.055, 220);
    this.scheduleTone(0.1, 196, 0.15, wave, 0.05, 165);
  }

  public playExtraTurn() {
    if (!this.soundOn) return;
    const wave: OscillatorType = this.sfxPack === 'retro' ? 'square' : 'sine';
    this.scheduleTone(0, 880, 0.1, wave, 0.055);
    this.scheduleTone(0.07, 1174.66, 0.16, wave, 0.065);
  }

  public playWinFanfare() {
    if (!this.soundOn) return;
    const wave: OscillatorType =
      this.sfxPack === 'retro' ? 'square' : this.sfxPack === 'crystal' ? 'sine' : 'triangle';
    const fanfare: Array<[number, number, number]> = [
      [0, 523.25, 0.18],
      [0.11, 659.25, 0.18],
      [0.22, 783.99, 0.18],
      [0.34, 1046.5, 0.34],
      [0.52, 783.99, 0.16],
      [0.64, 1046.5, 0.48],
    ];
    fanfare.forEach(([d, f, dur]) => {
      this.scheduleTone(d, f, dur, wave, 0.09);
    });
    // Warm harmony pad on final chord
    this.scheduleTone(0.64, 523.25, 0.48, 'sine', 0.06);
    this.scheduleTone(0.64, 659.25, 0.48, 'sine', 0.05);
  }

  public playTestPreview() {
    if (!this.soundOn) return;
    this.unlock();
    this.playReachHome();
  }

  public say(hi: string, en: string) {
    if (this.voiceLang === 'off' || !this.soundOn) return;
    try {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
      const txt = this.voiceLang === 'hi' ? hi : en;
      const lang = this.voiceLang === 'hi' ? 'hi-IN' : 'en-IN';
      const u = new SpeechSynthesisUtterance(txt);
      u.lang = lang;
      u.rate = 1.05;
      u.volume = 1;
      if (!this.voices.length) this.loadVoices();
      const prefix = this.voiceLang === 'hi' ? 'hi' : 'en';
      const v = this.voices.find(
        (x) => x.lang && x.lang.replace('_', '-').toLowerCase().startsWith(prefix),
      );
      if (v) u.voice = v;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore TTS errors
    }
  }

  public stopSpeech() {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Ignore
    }
  }

  public setVoiceLang(lang: VoiceLang) {
    this.voiceLang = lang;
    if (lang === 'off') {
      this.stopSpeech();
    } else {
      const was = this.soundOn;
      this.soundOn = true;
      this.say('आवाज़ चालू। हिन्दी में बोलूँगा', 'Voice on. I will speak in English');
      this.soundOn = was;
    }
  }

  public dispose() {
    this.stopSpeech();
    try {
      void this.actx?.close();
    } catch {
      // Ignore
    }
    this.actx = null;
    this.master = null;
    this.noiseBuf = null;
  }
}

export function nameHi(pl: number): string {
  return NAMES_HI[pl] ?? '';
}

export function nameEn(pl: number): string {
  return NAMES_EN[pl] ?? '';
}
