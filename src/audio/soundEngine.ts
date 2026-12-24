import type { EnvironmentId, WeaponSpec } from '../data/weapons';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private pinkBuffer: AudioBuffer | null = null;
  public enabled = true;
  public environment: EnvironmentId = 'studio';

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer && this.ctx) {
      const len = this.ctx.sampleRate * 2.5;
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;

      // Pink-ish noise for warmer muzzle blast & desert thunder rumble
      const pbuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const pdata = pbuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        pdata[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }
      this.pinkBuffer = pbuf;
    }
    return this.ctx;
  }

  public playGunshot(
    profile: WeaponSpec['soundProfile'],
    lastRoundLock = false
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || !this.pinkBuffer) return;
    const now = ctx.currentTime;

    const envTail =
      this.environment === 'desert' ? 1.55 : this.environment === 'range' ? 1.3 : 1.0;

    let dur = 0.3;
    let crackFreq = 3200;
    let boomFreq = 165;
    let endFreq = 34;
    let gainPeak = 0.44;
    let isSuppressed = false;
    let isHeavy = false;

    switch (profile) {
      case 'ak':
        dur = 0.34; crackFreq = 2600; boomFreq = 175; endFreq = 36; gainPeak = 0.48; break;
      case 'ak74':
        dur = 0.28; crackFreq = 3800; boomFreq = 210; endFreq = 44; gainPeak = 0.44; break;
      case 'm4':
        dur = 0.24; crackFreq = 4200; boomFreq = 235; endFreq = 50; gainPeak = 0.4; break;
      case 'mp5':
        dur = 0.14; crackFreq = 1050; boomFreq = 135; endFreq = 52; gainPeak = 0.2; isSuppressed = true; break;
      case 'scar':
        dur = 0.38; crackFreq = 2400; boomFreq = 165; endFreq = 32; gainPeak = 0.5; isHeavy = true; break;
      case 'svd':
        dur = 0.52; crackFreq = 2900; boomFreq = 155; endFreq = 28; gainPeak = 0.52; isHeavy = true; break;
      case 'pkm':
        dur = 0.38; crackFreq = 2500; boomFreq = 155; endFreq = 30; gainPeak = 0.52; isHeavy = true; break;
      case 'uzi':
        dur = 0.17; crackFreq = 3000; boomFreq = 230; endFreq = 60; gainPeak = 0.32; break;
      case 'glock':
        dur = 0.2; crackFreq = 3100; boomFreq = 225; endFreq = 58; gainPeak = 0.34; break;
      case 'm9':
        dur = 0.21; crackFreq = 2950; boomFreq = 215; endFreq = 56; gainPeak = 0.34; break;
      case 'deagle':
        dur = 0.42; crackFreq = 2100; boomFreq = 148; endFreq = 28; gainPeak = 0.54; isHeavy = true; break;
      case 'awp':
        dur = 0.65; crackFreq = 2350; boomFreq = 138; endFreq = 24; gainPeak = 0.58; isHeavy = true; break;
      case 'm82':
        dur = 0.78; crackFreq = 1950; boomFreq = 118; endFreq = 22; gainPeak = 0.64; isHeavy = true; break;
      case 'm2hb':
        dur = 0.46; crackFreq = 1850; boomFreq = 128; endFreq = 24; gainPeak = 0.6; isHeavy = true; break;
      case 'shotgun':
        dur = 0.5; crackFreq = 1600; boomFreq = 128; endFreq = 24; gainPeak = 0.58; isHeavy = true; break;
      case 'rpg':
        dur = 1.05; crackFreq = 820; boomFreq = 115; endFreq = 32; gainPeak = 0.48; isHeavy = true; break;
      case 'javelin':
        dur = 1.2; crackFreq = 720; boomFreq = 98; endFreq = 28; gainPeak = 0.52; isHeavy = true; break;
      default:
        break;
    }

    // Layer 1: Supersonic sharp crack (transient impulse)
    const crack = ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const crackFilter = ctx.createBiquadFilter();
    crackFilter.type = 'highpass';
    crackFilter.frequency.setValueAtTime(isSuppressed ? 650 : crackFreq * 0.65, now);
    const crackGain = ctx.createGain();
    crackGain.gain.setValueAtTime(isSuppressed ? 0.14 : gainPeak * 0.9, now);
    crackGain.gain.exponentialRampToValueAtTime(0.001, now + (isSuppressed ? 0.045 : 0.085));
    crack.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(ctx.destination);
    crack.start(now);
    crack.stop(now + 0.12);

    // Layer 2: Warm propellant muzzle blast body (pink noise)
    const blast = ctx.createBufferSource();
    blast.buffer = this.pinkBuffer;
    const blastFilter = ctx.createBiquadFilter();
    blastFilter.type = 'bandpass';
    blastFilter.frequency.setValueAtTime(isSuppressed ? 520 : crackFreq * 0.45, now);
    blastFilter.frequency.exponentialRampToValueAtTime(190, now + dur);
    blastFilter.Q.value = 0.6;
    const blastGain = ctx.createGain();
    blastGain.gain.setValueAtTime(gainPeak * 1.15, now);
    blastGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    blast.connect(blastFilter);
    blastFilter.connect(blastGain);
    blastGain.connect(ctx.destination);
    blast.start(now);
    blast.stop(now + dur + 0.04);

    // Layer 3: Chest-thump low punch oscillator
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = profile === 'rpg' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(boomFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + (isHeavy ? 0.24 : 0.16));
    oscGain.gain.setValueAtTime(gainPeak * (isHeavy ? 0.95 : 0.72), now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + (isHeavy ? 0.28 : 0.19));
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);

    // Layer 4: Acoustic Echo / Room Tail
    if (!isSuppressed) {
      const tailDur = dur * envTail * 1.65;
      const tail = ctx.createBufferSource();
      tail.buffer = this.pinkBuffer;
      const tailLP = ctx.createBiquadFilter();
      tailLP.type = 'lowpass';
      tailLP.frequency.setValueAtTime(this.environment === 'range' ? 1400 : 880, now + 0.04);
      tailLP.frequency.exponentialRampToValueAtTime(180, now + tailDur);
      const tailGain = ctx.createGain();
      tailGain.gain.setValueAtTime(0.001, now);
      tailGain.gain.linearRampToValueAtTime(
        gainPeak * (this.environment === 'range' ? 0.44 : 0.26),
        now + 0.055
      );
      tailGain.gain.exponentialRampToValueAtTime(0.001, now + tailDur);
      tail.connect(tailLP);
      tailLP.connect(tailGain);
      tailGain.connect(ctx.destination);
      tail.start(now);
      tail.stop(now + tailDur + 0.05);
    }

    // Layer 5: Metallic cycling bolt clack
    if (profile !== 'rpg') {
      const clack = ctx.createOscillator();
      const clackG = ctx.createGain();
      clack.type = 'square';
      clack.frequency.setValueAtTime(lastRoundLock ? 1320 : 940, now + 0.048);
      clack.frequency.exponentialRampToValueAtTime(lastRoundLock ? 620 : 310, now + 0.095);
      clackG.gain.setValueAtTime(lastRoundLock ? 0.13 : 0.075, now + 0.048);
      clackG.gain.exponentialRampToValueAtTime(0.001, now + 0.105);
      clack.connect(clackG);
      clackG.connect(ctx.destination);
      clack.start(now + 0.048);
      clack.stop(now + 0.11);
    }
  }

  public playDryFire(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1650, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.028);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playBoltRack(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const makeSlide = (offset: number, f1: number, f2: number, dur: number, vol = 0.24) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(f1, now + offset);
      bp.frequency.linearRampToValueAtTime(f2, now + offset + dur);
      bp.Q.value = 3.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(vol, now + offset + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now + offset);
      src.stop(now + offset + dur + 0.02);
    };

    makeSlide(0, 1100, 2600, 0.095, 0.22);
    makeSlide(0.145, 2500, 980, 0.085, 0.28);
  }

  public playReload(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const click = (t: number, freq: number, vol = 0.18) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.3, now + t + 0.055);
      g.gain.setValueAtTime(vol, now + t);
      g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.065);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + 0.07);
    };
    click(0.0, 580, 0.15);
    click(0.24, 860, 0.21);
    setTimeout(() => this.playBoltRack(), 340);
  }

  public playSnap(attach: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(attach ? 520 : 820, now);
    osc.frequency.exponentialRampToValueAtTime(attach ? 1240 : 320, now + 0.055);
    g.gain.setValueAtTime(0.13, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  public playTargetClang(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1580, 2420, 3190].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(idx === 0 ? 0.075 : 0.032, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34 - idx * 0.05);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  public playShellClink(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const playTink = (offset: number, amp: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(3600 + Math.random() * 1100, now + offset);
      osc.frequency.exponentialRampToValueAtTime(2100, now + offset + 0.04);
      g.gain.setValueAtTime(amp, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.05);
    };
    playTink(0, 0.032);
    playTink(0.11, 0.016);
  }

  public playCountdownBeep(final = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(final ? 1180 : 760, now);
    g.gain.setValueAtTime(final ? 0.16 : 0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (final ? 0.42 : 0.16));
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (final ? 0.45 : 0.18));
  }

  public playTestSiren(duration = 4.6): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1100;

    osc.frequency.setValueAtTime(320, now);
    osc.frequency.linearRampToValueAtTime(640, now + duration * 0.45);
    osc.frequency.linearRampToValueAtTime(340, now + duration * 0.9);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.35);
    g.gain.setValueAtTime(0.09, now + duration - 0.5);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playFallingWhistle(duration = 2.4): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + duration);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.3);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  public playNuclearDetonation(scale: 'nuke_sm' | 'nuke_md' | 'nuke_lg'): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.pinkBuffer || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const dur = scale === 'nuke_lg' ? 10.5 : scale === 'nuke_md' ? 8.5 : 7.0;

    // Immediate sharp thermal crack
    const crack = ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(520, now);
    hp.frequency.exponentialRampToValueAtTime(65, now + 1.4);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.55, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    crack.connect(hp);
    hp.connect(cg);
    cg.connect(ctx.destination);
    crack.start(now);
    crack.stop(now + 1.7);

    // Delayed second pressure wave arrival + deep desert thunder
    const waveDelay = scale === 'nuke_lg' ? 0.9 : 0.65;
    const rumble = ctx.createBufferSource();
    rumble.buffer = this.pinkBuffer;
    rumble.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, now + waveDelay);
    lp.frequency.exponentialRampToValueAtTime(38, now + dur);
    const rg = ctx.createGain();
    rg.gain.setValueAtTime(0.001, now);
    rg.gain.linearRampToValueAtTime(0.75, now + waveDelay);
    rg.gain.exponentialRampToValueAtTime(0.001, now + dur);
    rumble.connect(lp);
    lp.connect(rg);
    rg.connect(ctx.destination);
    rumble.start(now);
    rumble.stop(now + dur + 0.1);

    // Sub-bass earth shake
    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(scale === 'nuke_lg' ? 54 : 68, now + waveDelay * 0.6);
    sub.frequency.exponentialRampToValueAtTime(19, now + dur * 0.85);
    subG.gain.setValueAtTime(0.001, now);
    subG.gain.linearRampToValueAtTime(0.58, now + waveDelay);
    subG.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.9);
    sub.connect(subG);
    subG.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + dur);
  }
}

export const soundEngine = new SoundEngine();
