import { Lang } from './i18n';

export interface TechUpgradeDef {
  id: 'armor' | 'damage' | 'overdrive' | 'greed';
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  maxLevel: number;
  baseCost: number;
  emoji: string;
}

export const TECH_UPGRADES: TechUpgradeDef[] = [
  {
    id: 'armor',
    nameTr: 'Çekirdek Zırhı',
    nameEn: 'Core Plating',
    descTr: 'Maksimum kalkan +25 HP / seviye',
    descEn: 'Max Core Shield +25 HP per level',
    maxLevel: 8,
    baseCost: 40,
    emoji: '🛡️'
  },
  {
    id: 'damage',
    nameTr: 'Silah Reaktörü',
    nameEn: 'Weapon Reactor',
    descTr: 'Tüm taret hasarı +%12 / seviye',
    descEn: 'All turret damage +12% per level',
    maxLevel: 10,
    baseCost: 50,
    emoji: '🔥'
  },
  {
    id: 'overdrive',
    nameTr: 'Darbe Kapasitörü',
    nameEn: 'Pulse Capacitor',
    descTr: 'Overdrive dolum hızı +%15 / seviye',
    descEn: 'Overdrive charge rate +15% per level',
    maxLevel: 6,
    baseCost: 45,
    emoji: '⚡'
  },
  {
    id: 'greed',
    nameTr: 'Quantum Toplayıcı',
    nameEn: 'Quantum Harvester',
    descTr: 'Kazanılan Quantum Core +%15 / seviye',
    descEn: 'Quantum Cores earned +15% per level',
    maxLevel: 6,
    baseCost: 60,
    emoji: '⚛️'
  }
];

export interface SeasonMilestone {
  id: string;
  xpReq: number;
  rewardCores: number;
  titleTr: string;
  titleEn: string;
}

export const SEASON_MILESTONES: SeasonMilestone[] = [
  { id: 's1', xpReq: 500, rewardCores: 80, titleTr: 'Kademe 1: Gözcü Protokolü', titleEn: 'Tier 1: Scout Protocol' },
  { id: 's2', xpReq: 2000, rewardCores: 150, titleTr: 'Kademe 2: İletken Matris', titleEn: 'Tier 2: Conduit Matrix' },
  { id: 's3', xpReq: 5000, rewardCores: 250, titleTr: 'Kademe 3: Plazma Çekirdeği', titleEn: 'Tier 3: Plasma Core' },
  { id: 's4', xpReq: 10000, rewardCores: 400, titleTr: 'Kademe 4: Aegis Ustası', titleEn: 'Tier 4: Aegis Master' }
];

export interface SaveData {
  lang: Lang;
  muted: boolean;
  playerName: string;
  bestScore: number;
  bestWave: number;
  quantumCores: number;
  seasonXp: number;
  claimedMilestones: string[];
  totalRuns: number;
  vipAdFree: boolean;
  techLevels: Record<TechUpgradeDef['id'], number>;
  localLeaderboard: { name: string; score: number; wave: number; date: string }[];
}

const KEY = 'aegis_hex_save_v1';

const DEFAULT_LB = [
  { name: 'Commander_Vex', score: 24500, wave: 18, date: '2026-12-06' },
  { name: 'NovaArchitect', score: 16200, wave: 13, date: '2026-12-06' },
  { name: 'TaktikTR', score: 9800, wave: 9, date: '2026-12-05' },
  { name: 'PulsePilot', score: 4500, wave: 5, date: '2026-12-05' }
];

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<SaveData>;
      return {
        lang: p.lang === 'en' ? 'en' : 'tr',
        muted: Boolean(p.muted),
        playerName: p.playerName || 'Komutan',
        bestScore: p.bestScore || 0,
        bestWave: p.bestWave || 1,
        quantumCores: p.quantumCores ?? 60,
        seasonXp: p.seasonXp || 0,
        claimedMilestones: p.claimedMilestones || [],
        totalRuns: p.totalRuns || 0,
        vipAdFree: Boolean(p.vipAdFree),
        techLevels: {
          armor: p.techLevels?.armor || 0,
          damage: p.techLevels?.damage || 0,
          overdrive: p.techLevels?.overdrive || 0,
          greed: p.techLevels?.greed || 0
        },
        localLeaderboard: p.localLeaderboard?.length ? p.localLeaderboard : [...DEFAULT_LB]
      };
    }
  } catch {
    // ignore
  }
  const browserLang: Lang = navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en';
  return {
    lang: browserLang,
    muted: false,
    playerName: browserLang === 'tr' ? 'Komutan' : 'Commander',
    bestScore: 0,
    bestWave: 1,
    quantumCores: 60,
    seasonXp: 0,
    claimedMilestones: [],
    totalRuns: 0,
    vipAdFree: false,
    techLevels: { armor: 0, damage: 0, overdrive: 0, greed: 0 },
    localLeaderboard: [...DEFAULT_LB]
  };
}

export function persistSave(d: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    // ignore
  }
}
