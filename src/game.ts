import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { audio } from './audio';
import { Lang, MODULE_DEFS, ModuleKind, TRANSLATIONS } from './i18n';
import { SaveData } from './storage';

export interface AegisRunStats {
  score: number;
  wave: number;
  kills: number;
  coresEarned: number;
  synergiesCount: number;
}

export interface HexSlot {
  kind: ModuleKind | null;
  level: number;
  cooldown: number;
}

export interface DraftOption {
  id: string;
  slotIndex: number;
  kind: ModuleKind;
  isUpgrade: boolean;
  newLevel: number;
  synergyLabel?: string;
}

interface Enemy {
  id: number;
  kind: 'drone' | 'bruiser' | 'splitter' | 'boss';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  speed: number;
  chillTimer: number;
  burnTimer: number;
  hitFlash: number;
}

interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  color: string;
  kind: 'kinetic' | 'cryo' | 'seeker';
  burn: boolean;
  chill: boolean;
  life: number;
}

interface Bolt {
  pts: { x: number; y: number }[];
  color: string;
  width: number;
  life: number;
  maxLife: number;
}

interface Ring {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface AegisHudState {
  score: number;
  wave: number;
  shield: number;
  maxShield: number;
  coresEarned: number;
  overdrivePct: number;
  autoLock: boolean;
  synergies: string[];
}

export interface AegisCallbacks {
  onHud: (s: AegisHudState) => void;
  onDraftReady: (options: DraftOption[]) => void;
  onToast: (msg: string) => void;
  onGameOver: (stats: AegisRunStats) => void;
}

export class AegisHexGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: AegisCallbacks;

  private width = 0;
  private height = 0;
  private dpr = 1;
  private cx = 0;
  private cy = 0;

  public running = false;
  public paused = false;
  private draftPaused = false;
  private rafId = 0;
  private lastTime = 0;

  public lang: Lang = 'tr';
  private save!: SaveData;

  private hexAngle = 0;
  private targetAngle = 0;
  public autoLock = false;
  private rotateDir = 0;

  private slots: HexSlot[] = [];
  private shield = 100;
  private maxShield = 100;
  private overdrive = 0;

  private score = 0;
  private wave = 1;
  private kills = 0;
  private coresEarned = 0;
  private waveRemainingToSpawn = 10;
  private spawnTimer = 0.6;
  private nextEnemyId = 1;

  private enemies: Enemy[] = [];
  private bullets: Bullet[] = [];
  private bolts: Bolt[] = [];
  private rings: Ring[] = [];
  private particles: Particle[] = [];
  private popups: FloatPopup[] = [];
  private stars: { nx: number; ny: number; r: number; p: number }[] = [];

  private shakeTimer = 0;

  constructor(canvas: HTMLCanvasElement, cb: AegisCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D unavailable');
    this.ctx = context;
    this.cb = cb;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.stars = Array.from({ length: 65 }, () => ({
      nx: Math.random(),
      ny: Math.random(),
      r: 0.9 + Math.random() * 1.8,
      p: Math.random() * Math.PI * 2
    }));
  }

  public resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.cx = this.width / 2;
    this.cy = this.height / 2 + 8;
  }

  public start(save: SaveData, lang: Lang): void {
    this.save = save;
    this.lang = lang;
    this.running = true;
    this.paused = false;
    this.draftPaused = false;

    this.maxShield = 100 + save.techLevels.armor * 25;
    this.shield = this.maxShield;
    this.overdrive = 35;
    this.hexAngle = 0;
    this.targetAngle = 0;

    this.slots = [
      { kind: 'kinetic', level: 1, cooldown: 0 },
      { kind: 'tesla', level: 1, cooldown: 0 },
      { kind: null, level: 0, cooldown: 0 },
      { kind: 'cryo', level: 1, cooldown: 0 },
      { kind: null, level: 0, cooldown: 0 },
      { kind: null, level: 0, cooldown: 0 }
    ];

    this.score = 0;
    this.wave = 1;
    this.kills = 0;
    this.coresEarned = 0;
    this.enemies = [];
    this.bullets = [];
    this.bolts = [];
    this.rings = [];
    this.particles = [];
    this.popups = [];

    this.startWave(1);
    this.emitHud();
    this.lastTime = performance.now();
    cancelAnimationFrame(this.rafId);
    this.loop(this.lastTime);
  }

  public stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (!p && this.running && !this.draftPaused) {
      this.lastTime = performance.now();
      this.loop(this.lastTime);
    }
  }

  public renderIdle(): void {
    this.drawBackdrop(performance.now() * 0.001);
  }

  public rotateBy(deltaRad: number): void {
    if (!this.running || this.paused || this.draftPaused) return;
    this.autoLock = false;
    this.targetAngle += deltaRad;
  }

  public setRotateDir(dir: number): void {
    if (dir !== 0) this.autoLock = false;
    this.rotateDir = dir;
  }

  public toggleAutoLock(): boolean {
    this.autoLock = !this.autoLock;
    this.emitHud();
    return this.autoLock;
  }

  public triggerOverdrive(): void {
    if (!this.running || this.paused || this.draftPaused || this.overdrive < 100) return;
    this.overdrive = 0;
    this.shakeTimer = 0.32;
    audio.playOverdrive();
    this.haptic(ImpactStyle.Heavy);

    const maxR = Math.hypot(this.width, this.height) * 0.52;
    this.rings.push({ x: this.cx, y: this.cy, r: 44, maxR, color: '#38bdf8', life: 0.5, maxLife: 0.5 });

    const dmg = (85 + this.wave * 18) * (1 + this.save.techLevels.damage * 0.12);
    for (const e of this.enemies) {
      e.hp -= dmg;
      e.hitFlash = 0.2;
      const ang = Math.atan2(e.y - this.cy, e.x - this.cx);
      e.x += Math.cos(ang) * 58;
      e.y += Math.sin(ang) * 58;
    }
    this.shield = Math.min(this.maxShield, this.shield + 15);
    this.emitHud();
  }

  public applyDraftChoice(opt: DraftOption): void {
    const slot = this.slots[opt.slotIndex];
    slot.kind = opt.kind;
    slot.level = opt.newLevel;
    slot.cooldown = 0;

    this.draftPaused = false;
    this.wave++;
    this.startWave(this.wave);
    this.emitHud();
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  public rerollDraftOptions(): DraftOption[] {
    return this.buildDraftOptions();
  }

  private getActiveSynergies(): { superconductor: boolean; plasma: boolean; barrage: boolean; names: string[] } {
    let superconductor = false;
    let plasma = false;
    let barrage = false;

    for (let i = 0; i < 6; i++) {
      const a = this.slots[i].kind;
      const b = this.slots[(i + 1) % 6].kind;
      if (!a || !b) continue;
      if ((a === 'cryo' && b === 'tesla') || (a === 'tesla' && b === 'cryo')) superconductor = true;
      if ((a === 'solar' && b === 'kinetic') || (a === 'kinetic' && b === 'solar')) plasma = true;
      if ((a === 'pulse' && b === 'seeker') || (a === 'seeker' && b === 'pulse')) barrage = true;
    }

    const names: string[] = [];
    if (superconductor) names.push(this.lang === 'tr' ? '⚡❄️ Süper İletken' : '⚡❄️ Superconductor');
    if (plasma) names.push(this.lang === 'tr' ? '🔆🔫 Plazma Mermi' : '🔆🔫 Plasma Rounds');
    if (barrage) names.push(this.lang === 'tr' ? '🛡️🚀 Yaylım Kalkanı' : '🛡️🚀 Barrage Shield');
    return { superconductor, plasma, barrage, names };
  }

  private startWave(w: number): void {
    this.waveRemainingToSpawn = 8 + w * 4;
    this.spawnTimer = 0.5;
    if (w % 5 === 0) {
      this.cb.onToast(TRANSLATIONS[this.lang].bossWave);
      this.spawnEnemy('boss');
    }
  }

  private spawnEnemy(forceKind?: Enemy['kind']): void {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.max(this.width, this.height) * 0.56 + 30;
    const x = this.cx + Math.cos(ang) * dist;
    const y = this.cy + Math.sin(ang) * dist;

    let kind: Enemy['kind'] = forceKind || 'drone';
    if (!forceKind) {
      const r = Math.random();
      if (this.wave >= 3 && r > 0.78) kind = 'bruiser';
      else if (this.wave >= 2 && r > 0.58) kind = 'splitter';
    }

    const scale = 1 + (this.wave - 1) * 0.22;
    const cfg =
      kind === 'boss'
        ? { r: 28, hp: 380 * scale, spd: 32 }
        : kind === 'bruiser'
        ? { r: 19, hp: 92 * scale, spd: 44 }
        : kind === 'splitter'
        ? { r: 15, hp: 46 * scale, spd: 62 }
        : { r: 12, hp: 28 * scale, spd: 74 + Math.min(this.wave * 2, 30) };

    this.enemies.push({
      id: this.nextEnemyId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      r: cfg.r,
      hp: cfg.hp,
      maxHp: cfg.hp,
      speed: cfg.spd,
      chillTimer: 0,
      burnTimer: 0,
      hitFlash: 0
    });
  }

  private buildDraftOptions(): DraftOption[] {
    const allKinds: ModuleKind[] = ['kinetic', 'tesla', 'cryo', 'solar', 'pulse', 'seeker'];
    const emptyIndices = this.slots.map((s, i) => (s.kind === null ? i : -1)).filter((i) => i >= 0);
    const filledIndices = this.slots.map((s, i) => (s.kind !== null && s.level < 5 ? i : -1)).filter((i) => i >= 0);

    const options: DraftOption[] = [];
    for (let k = 0; k < 3; k++) {
      const pickUpgrade = (emptyIndices.length === 0 || (filledIndices.length > 0 && Math.random() > 0.45));
      if (pickUpgrade && filledIndices.length > 0) {
        const idx = filledIndices[Math.floor(Math.random() * filledIndices.length)];
        const slot = this.slots[idx];
        options.push({
          id: `opt_${k}_${Date.now()}`,
          slotIndex: idx,
          kind: slot.kind!,
          isUpgrade: true,
          newLevel: slot.level + 1
        });
      } else if (emptyIndices.length > 0) {
        const idx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        const kind = allKinds[Math.floor(Math.random() * allKinds.length)];
        options.push({
          id: `opt_${k}_${Date.now()}`,
          slotIndex: idx,
          kind,
          isUpgrade: false,
          newLevel: 1,
          synergyLabel: this.checkPotentialSynergy(idx, kind)
        });
      } else {
        // All slots maxed fallback
        options.push({
          id: `opt_${k}_${Date.now()}`,
          slotIndex: k % 6,
          kind: this.slots[k % 6].kind || 'kinetic',
          isUpgrade: true,
          newLevel: (this.slots[k % 6].level || 1) + 1
        });
      }
    }
    return options;
  }

  private checkPotentialSynergy(slotIndex: number, kind: ModuleKind): string | undefined {
    const neighbors = [this.slots[(slotIndex + 5) % 6].kind, this.slots[(slotIndex + 1) % 6].kind];
    for (const n of neighbors) {
      if (!n) continue;
      if ((kind === 'cryo' && n === 'tesla') || (kind === 'tesla' && n === 'cryo')) {
        return this.lang === 'tr' ? '⚡❄️ Süper İletken Kurar!' : '⚡❄️ Links Superconductor!';
      }
      if ((kind === 'solar' && n === 'kinetic') || (kind === 'kinetic' && n === 'solar')) {
        return this.lang === 'tr' ? '🔆🔫 Plazma Mermisi Kurar!' : '🔆🔫 Links Plasma Rounds!';
      }
      if ((kind === 'pulse' && n === 'seeker') || (kind === 'seeker' && n === 'pulse')) {
        return this.lang === 'tr' ? '🛡️🚀 Yaylım Kalkanı Kurar!' : '🛡️🚀 Links Barrage Shield!';
      }
    }
    return undefined;
  }

  private haptic(style: ImpactStyle): void {
    Haptics.impact({ style }).catch(() => {});
  }

  private emitHud(): void {
    const syn = this.getActiveSynergies();
    this.cb.onHud({
      score: this.score,
      wave: this.wave,
      shield: Math.max(0, Math.ceil(this.shield)),
      maxShield: this.maxShield,
      coresEarned: this.coresEarned,
      overdrivePct: Math.min(100, this.overdrive),
      autoLock: this.autoLock,
      synergies: syn.names
    });
  }

  private loop = (now: number): void => {
    if (!this.running || this.paused || this.draftPaused) return;
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this.update(dt);
    this.draw(now * 0.001, dt);

    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    if (this.rotateDir !== 0) {
      this.targetAngle += this.rotateDir * 2.8 * dt;
    } else if (this.autoLock && this.enemies.length > 0) {
      // Find closest enemy and aim primary weapon face toward it
      let best = this.enemies[0];
      let bestD = Infinity;
      for (const e of this.enemies) {
        const d = Math.hypot(e.x - this.cx, e.y - this.cy);
        if (d < bestD) {
          bestD = d;
          best = e;
        }
      }
      const desired = Math.atan2(best.y - this.cy, best.x - this.cx);
      let diff = desired - this.targetAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.targetAngle += diff * Math.min(1, dt * 6);
    }

    this.hexAngle += (this.targetAngle - this.hexAngle) * Math.min(1, dt * 14);

    // Spawn enemies
    if (this.waveRemainingToSpawn > 0) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnEnemy();
        this.waveRemainingToSpawn--;
        this.spawnTimer = Math.max(0.32, 1.15 - this.wave * 0.06);
      }
    }

    const syn = this.getActiveSynergies();
    const dmgMult = 1 + this.save.techLevels.damage * 0.12;
    const odChargeMult = 1 + this.save.techLevels.overdrive * 0.15;

    // Fire turrets on the 6 Hex Faces
    for (let i = 0; i < 6; i++) {
      const slot = this.slots[i];
      if (!slot.kind) continue;
      slot.cooldown -= dt;
      if (slot.cooldown > 0 || this.enemies.length === 0) continue;

      const faceAngle = this.hexAngle + (i * Math.PI) / 3;
      const muzzleX = this.cx + Math.cos(faceAngle) * 44;
      const muzzleY = this.cy + Math.sin(faceAngle) * 44;

      // Find nearest enemy inside facing cone (except seeker which aims anywhere)
      let target: Enemy | null = null;
      let bestScore = Infinity;
      for (const e of this.enemies) {
        const angToE = Math.atan2(e.y - this.cy, e.x - this.cx);
        let diff = Math.abs(angToE - faceAngle);
        while (diff > Math.PI) diff = Math.abs(diff - Math.PI * 2);
        const dist = Math.hypot(e.x - this.cx, e.y - this.cy);
        if (slot.kind === 'seeker' || diff < 0.72) {
          if (dist < bestScore) {
            bestScore = dist;
            target = e;
          }
        }
      }

      if (!target) continue;

      const lvlBoost = 1 + (slot.level - 1) * 0.38;
      if (slot.kind === 'kinetic') {
        slot.cooldown = Math.max(0.14, 0.28 - slot.level * 0.02);
        const ang = Math.atan2(target.y - muzzleY, target.x - muzzleX);
        this.bullets.push({
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(ang) * 520,
          vy: Math.sin(ang) * 520,
          r: 4.5,
          dmg: 14 * lvlBoost * dmgMult,
          color: syn.plasma ? '#fb7185' : '#fbbf24',
          kind: 'kinetic',
          burn: syn.plasma,
          chill: false,
          life: 1.4
        });
        audio.playShoot();
      } else if (slot.kind === 'cryo') {
        slot.cooldown = 0.45;
        const ang = Math.atan2(target.y - muzzleY, target.x - muzzleX);
        this.bullets.push({
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(ang) * 410,
          vy: Math.sin(ang) * 410,
          r: 6,
          dmg: 12 * lvlBoost * dmgMult,
          color: '#67e8f9',
          kind: 'cryo',
          burn: false,
          chill: true,
          life: 1.5
        });
        audio.playShoot();
      } else if (slot.kind === 'tesla') {
        slot.cooldown = 0.65;
        const pts = [{ x: muzzleX, y: muzzleY }];
        let cur: Enemy | null = target;
        const hitIds = new Set<number>();
        for (let c = 0; c < 2 + Math.min(slot.level, 3); c++) {
          if (!cur) break;
          hitIds.add(cur.id);
          pts.push({ x: cur.x, y: cur.y });
          const superMult = syn.superconductor && cur.chillTimer > 0 ? 2.0 : 1.0;
          cur.hp -= 24 * lvlBoost * dmgMult * superMult;
          cur.hitFlash = 0.14;

          let nextE: Enemy | null = null;
          let nd = 130;
          for (const cand of this.enemies) {
            if (hitIds.has(cand.id)) continue;
            const d = Math.hypot(cand.x - cur.x, cand.y - cur.y);
            if (d < nd) {
              nd = d;
              nextE = cand;
            }
          }
          cur = nextE;
        }
        this.bolts.push({ pts, color: '#38bdf8', width: 3.5, life: 0.18, maxLife: 0.18 });
        audio.playZap();
      } else if (slot.kind === 'solar') {
        slot.cooldown = 0.85;
        const endX = muzzleX + Math.cos(faceAngle) * 540;
        const endY = muzzleY + Math.sin(faceAngle) * 540;
        this.bolts.push({
          pts: [{ x: muzzleX, y: muzzleY }, { x: endX, y: endY }],
          color: '#fb7185',
          width: 7,
          life: 0.2,
          maxLife: 0.2
        });
        for (const e of this.enemies) {
          // Point-to-segment distance check
          const px = e.x - muzzleX;
          const py = e.y - muzzleY;
          const dirX = Math.cos(faceAngle);
          const dirY = Math.sin(faceAngle);
          const proj = px * dirX + py * dirY;
          if (proj > 0 && proj < 540) {
            const perp = Math.abs(px * -dirY + py * dirX);
            if (perp < e.r + 14) {
              e.hp -= 38 * lvlBoost * dmgMult;
              e.hitFlash = 0.16;
            }
          }
        }
        audio.playZap();
      } else if (slot.kind === 'pulse') {
        if (bestScore < 185) {
          slot.cooldown = 1.15;
          this.rings.push({ x: this.cx, y: this.cy, r: 46, maxR: 195, color: '#34d399', life: 0.35, maxLife: 0.35 });
          for (const e of this.enemies) {
            const d = Math.hypot(e.x - this.cx, e.y - this.cy);
            if (d < 195) {
              e.hp -= 26 * lvlBoost * dmgMult;
              e.hitFlash = 0.15;
              const ang = Math.atan2(e.y - this.cy, e.x - this.cx);
              e.x += Math.cos(ang) * 32;
              e.y += Math.sin(ang) * 32;
            }
          }
          this.shield = Math.min(this.maxShield, this.shield + 2);
          if (syn.barrage && this.enemies.length > 0) {
            const ang = Math.atan2(target.y - muzzleY, target.x - muzzleX);
            this.bullets.push({
              x: muzzleX,
              y: muzzleY,
              vx: Math.cos(ang) * 360,
              vy: Math.sin(ang) * 360,
              r: 5.5,
              dmg: 22 * dmgMult,
              color: '#c084fc',
              kind: 'seeker',
              burn: false,
              chill: false,
              life: 2.0
            });
          }
          audio.playOverdrive();
        }
      } else if (slot.kind === 'seeker') {
        slot.cooldown = 0.72;
        const ang = Math.atan2(target.y - muzzleY, target.x - muzzleX);
        this.bullets.push({
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(ang) * 340,
          vy: Math.sin(ang) * 340,
          r: 5.5,
          dmg: 26 * lvlBoost * dmgMult,
          color: '#c084fc',
          kind: 'seeker',
          burn: false,
          chill: false,
          life: 2.2
        });
        audio.playShoot();
      }
    }

    // Update bullets
    for (const b of this.bullets) {
      b.life -= dt;
      if (b.kind === 'seeker' && this.enemies.length > 0) {
        let nearest = this.enemies[0];
        let best = Infinity;
        for (const e of this.enemies) {
          const d = Math.hypot(e.x - b.x, e.y - b.y);
          if (d < best) {
            best = d;
            nearest = e;
          }
        }
        const desired = Math.atan2(nearest.y - b.y, nearest.x - b.x);
        const speed = Math.hypot(b.vx, b.vy);
        b.vx += (Math.cos(desired) * speed - b.vx) * dt * 6;
        b.vy += (Math.sin(desired) * speed - b.vy) * dt * 6;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      for (const e of this.enemies) {
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) {
          b.life = 0;
          e.hp -= b.dmg;
          e.hitFlash = 0.12;
          if (b.chill) e.chillTimer = 3.0;
          if (b.burn) e.burnTimer = 2.5;
          this.spawnParticles(b.x, b.y, b.color, 5);
          break;
        }
      }
    }
    this.bullets = this.bullets.filter((b) => b.life > 0);

    // Update enemies
    const spawnedSplits: Enemy[] = [];
    for (const e of this.enemies) {
      e.chillTimer = Math.max(0, e.chillTimer - dt);
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        e.hp -= 14 * dt;
      }

      const spd = e.chillTimer > 0 ? e.speed * 0.55 : e.speed;
      const ang = Math.atan2(this.cy - e.y, this.cx - e.x);
      e.x += Math.cos(ang) * spd * dt;
      e.y += Math.sin(ang) * spd * dt;

      // Impact Core
      if (Math.hypot(e.x - this.cx, e.y - this.cy) < 42 + e.r) {
        const hitDmg = e.kind === 'boss' ? 35 : e.kind === 'bruiser' ? 18 : 11;
        this.shield -= hitDmg;
        e.hp = 0;
        this.shakeTimer = 0.24;
        audio.playHit();
        this.haptic(ImpactStyle.Heavy);
        this.spawnParticles(e.x, e.y, '#ef4444', 14);
        if (this.shield <= 0) {
          this.triggerGameOver();
          return;
        }
        continue;
      }

      if (e.hp <= 0) {
        this.kills++;
        const pts = e.kind === 'boss' ? 600 : e.kind === 'bruiser' ? 120 : 45;
        this.score += pts;
        const greedMult = 1 + this.save.techLevels.greed * 0.15;
        const coreDrop = (e.kind === 'boss' ? 25 : e.kind === 'bruiser' ? 3 : 1) * greedMult;
        this.coresEarned += Math.round(coreDrop);
        this.overdrive = Math.min(100, this.overdrive + (e.kind === 'boss' ? 35 : 5) * odChargeMult);

        audio.playKill();
        this.spawnParticles(e.x, e.y, e.kind === 'boss' ? '#ffd166' : '#38bdf8', e.kind === 'boss' ? 28 : 10);
        this.popups.push({ x: e.x, y: e.y - 8, text: `+${pts}`, color: '#ffd166', life: 0.7, maxLife: 0.7 });

        if (e.kind === 'splitter') {
          for (let s = -1; s <= 1; s += 2) {
            spawnedSplits.push({
              id: this.nextEnemyId++,
              kind: 'drone',
              x: e.x + s * 14,
              y: e.y + s * 10,
              vx: 0,
              vy: 0,
              r: 10,
              hp: 18 + this.wave * 3,
              maxHp: 18 + this.wave * 3,
              speed: 86,
              chillTimer: 0,
              burnTimer: 0,
              hitFlash: 0
            });
          }
        }
      }
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0).concat(spawnedSplits);

    // Visual effects update
    for (const b of this.bolts) b.life -= dt;
    this.bolts = this.bolts.filter((b) => b.life > 0);
    for (const r of this.rings) r.life -= dt;
    this.rings = this.rings.filter((r) => r.life > 0);
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const pop of this.popups) {
      pop.y -= 32 * dt;
      pop.life -= dt;
    }
    this.popups = this.popups.filter((pop) => pop.life > 0);

    this.emitHud();

    // Wave complete -> Draft Blueprint!
    if (this.waveRemainingToSpawn <= 0 && this.enemies.length === 0) {
      this.draftPaused = true;
      audio.playWaveClear();
      this.shield = Math.min(this.maxShield, this.shield + 18);
      this.cb.onDraftReady(this.buildDraftOptions());
    }
  }

  private spawnParticles(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 160;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2 + Math.random() * 3,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6
      });
    }
  }

  private triggerGameOver(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    audio.playGameOver();
    const syn = this.getActiveSynergies();
    this.cb.onGameOver({
      score: this.score,
      wave: this.wave,
      kills: this.kills,
      coresEarned: this.coresEarned,
      synergiesCount: syn.names.length
    });
  }

  private drawBackdrop(t: number): void {
    const ctx = this.ctx;
    const grad = ctx.createRadialGradient(this.cx, this.cy, 30, this.cx, this.cy, Math.max(this.width, this.height) * 0.75);
    grad.addColorStop(0, '#0f1c3f');
    grad.addColorStop(1, '#040814');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle radar rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1.5;
    for (const rad of [110, 210, 320]) {
      ctx.beginPath();
      ctx.arc(this.cx, this.cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const s of this.stars) {
      const al = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.8 + s.p));
      ctx.fillStyle = `rgba(186, 230, 253, ${al.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.nx * this.width, s.ny * this.height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private draw(t: number, _dt: number): void {
    const ctx = this.ctx;
    this.drawBackdrop(t);

    ctx.save();
    if (this.shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
    }

    // Draw Synergy Bridges on adjacent Hex faces
    for (let i = 0; i < 6; i++) {
      const a = this.slots[i].kind;
      const b = this.slots[(i + 1) % 6].kind;
      if (!a || !b) continue;
      const isSyn =
        (a === 'cryo' && b === 'tesla') ||
        (a === 'tesla' && b === 'cryo') ||
        (a === 'solar' && b === 'kinetic') ||
        (a === 'kinetic' && b === 'solar') ||
        (a === 'pulse' && b === 'seeker') ||
        (a === 'seeker' && b === 'pulse');
      if (!isSyn) continue;

      const ang1 = this.hexAngle + (i * Math.PI) / 3;
      const ang2 = this.hexAngle + ((i + 1) * Math.PI) / 3;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(this.cx + Math.cos(ang1) * 44, this.cy + Math.sin(ang1) * 44);
      ctx.lineTo(this.cx + Math.cos(ang2) * 44, this.cy + Math.sin(ang2) * 44);
      ctx.stroke();
    }

    // Draw Central Hex Core
    ctx.save();
    ctx.translate(this.cx, this.cy);
    ctx.rotate(this.hexAngle);
    ctx.fillStyle = '#0c1736';
    ctx.strokeStyle = this.overdrive >= 100 ? '#ffd166' : '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * 46;
      const py = Math.sin(a) * 46;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner core reactor glow
    ctx.fillStyle = this.overdrive >= 100 ? '#ffd166' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(0, 0, 14 + Math.sin(t * 5) * 2, 0, Math.PI * 2);
    ctx.fill();

    // Draw 6 Face Turret Mounts
    for (let i = 0; i < 6; i++) {
      const slot = this.slots[i];
      const ang = (i * Math.PI) / 3;
      const tx = Math.cos(ang) * 38;
      const ty = Math.sin(ang) * 38;
      if (slot.kind) {
        const def = MODULE_DEFS[slot.kind];
        ctx.fillStyle = def.color;
        ctx.beginPath();
        ctx.arc(tx, ty, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(def.emoji, tx, ty);
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(tx, ty, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Draw enemies
    for (const e of this.enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.fillStyle =
        e.hitFlash > 0
          ? '#ffffff'
          : e.chillTimer > 0
          ? '#67e8f9'
          : e.kind === 'boss'
          ? '#f43f5e'
          : e.kind === 'bruiser'
          ? '#f59e0b'
          : e.kind === 'splitter'
          ? '#c084fc'
          : '#fb7185';
      ctx.beginPath();
      ctx.arc(0, 0, e.r, 0, Math.PI * 2);
      ctx.fill();

      // HP bar for damaged / heavy enemies
      if (e.hp < e.maxHp || e.kind === 'boss' || e.kind === 'bruiser') {
        const bw = e.r * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-e.r, -e.r - 8, bw, 4);
        ctx.fillStyle = '#34d399';
        ctx.fillRect(-e.r, -e.r - 8, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
      ctx.restore();
    }

    // Bullets
    for (const b of this.bullets) {
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bolts & Beams
    for (const b of this.bolts) {
      ctx.save();
      ctx.globalAlpha = b.life / b.maxLife;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width;
      ctx.beginPath();
      b.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.restore();
    }

    // Rings
    for (const r of this.rings) {
      const p = 1 - r.life / r.maxLife;
      ctx.save();
      ctx.globalAlpha = 1 - p;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r + (r.maxR - r.r) * p, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Particles & Popups
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = '900 14px sans-serif';
    ctx.textAlign = 'center';
    for (const pop of this.popups) {
      ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }
}
