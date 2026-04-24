type OscType = OscillatorType;

class AudioController {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, type: OscType, duration: number, vol = 0.1, delay = 0) {
    const ctx = this.init();
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  playCoinInsert() {
    this.playTone(880, "sine", 0.1, 0.1);
    this.playTone(1320, "sine", 0.1, 0.1, 0.07);
    this.playTone(1760, "sine", 0.3, 0.12, 0.14);
  }

  playClawMove() {
    this.playTone(220, "triangle", 0.05, 0.04);
  }

  playClawDescend() {
    const ctx = this.init();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(60, ctx.currentTime + 1.5);

    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.005, ctx.currentTime + 1.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  }

  /** Big, joyful celebration when a toy is caught */
  playWin() {
    // Triumphant fanfare: rising arpeggio with a bright fifth on top
    const fanfare = [523.25, 659.25, 783.99, 1046.5]; // C E G C
    fanfare.forEach((f, i) => {
      this.playTone(f, "square", 0.18, 0.09, i * 0.09);
      this.playTone(f * 1.5, "triangle", 0.18, 0.05, i * 0.09); // perfect fifth above
    });
    // Final hold chord
    this.playTone(1046.5, "triangle", 0.6, 0.09, 0.42);
    this.playTone(1318.51, "triangle", 0.6, 0.07, 0.42);
    this.playTone(1567.98, "triangle", 0.6, 0.07, 0.42);

    // Sparkle layer: random high pings
    for (let i = 0; i < 14; i++) {
      const f = 1800 + Math.random() * 1800;
      this.playTone(f, "sine", 0.14, 0.04, 0.5 + Math.random() * 1.0);
    }

    // Crowd-cheer-ish noise burst
    this.playNoiseBurst(0.55, 0.03, 0.5);
  }

  private playNoiseBurst(duration: number, vol: number, delay: number) {
    const ctx = this.init();
    const start = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1500, start);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0005, start + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(start);
    src.stop(start + duration);
  }

  playFail() {
    // Sad descending trombone
    const ctx = this.init();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(330, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(220, ctx.currentTime + 0.3);
    osc.frequency.linearRampToValueAtTime(165, ctx.currentTime + 0.6);
    osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 1.0);

    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.0);
  }

  playButtonPress() {
    this.playTone(700, "sine", 0.07, 0.08);
  }
}

export const audio = new AudioController();
