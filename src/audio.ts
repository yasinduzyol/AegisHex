class SciFiAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensure();
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, delay = 0, slide?: number): void {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  public playShoot(): void {
    this.tone(540, 0.05, 'triangle', 0.035, 0, 220);
  }

  public playZap(): void {
    this.tone(860, 0.07, 'sawtooth', 0.03, 0, 420);
  }

  public playKill(): void {
    this.tone(310, 0.08, 'sine', 0.06, 0, 140);
  }

  public playOverdrive(): void {
    this.tone(180, 0.35, 'sawtooth', 0.14, 0, 55);
    this.tone(520, 0.3, 'triangle', 0.12, 0.04, 1040);
  }

  public playWaveClear(): void {
    [440, 554.37, 659.25, 880].forEach((n, i) => {
      this.tone(n, 0.18, 'triangle', 0.11, i * 0.065);
    });
  }

  public playHit(): void {
    this.tone(140, 0.18, 'sawtooth', 0.12, 0, 60);
  }

  public playGameOver(): void {
    [392, 349.23, 293.66, 220].forEach((n, i) => {
      this.tone(n, 0.24, 'triangle', 0.12, i * 0.12);
    });
  }
}

export const audio = new SciFiAudio();
