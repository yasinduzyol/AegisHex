import './style.css';
import { audio } from './audio';
import { AegisHexGame, AegisRunStats, DraftOption } from './game';
import { getInfoHtml, InfoTab, MODULE_DEFS, TRANSLATIONS } from './i18n';
import { monetization } from './services/monetization';
import { downloadCard, renderShareCard, shareChallenge } from './shareCard';
import { loadSave, persistSave, SEASON_MILESTONES, TECH_UPGRADES } from './storage';

const save = loadSave();
audio.muted = save.muted;
void monetization.init(save.vipAdFree);

const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const hud = document.getElementById('hud')!;
const hudScore = document.getElementById('hudScore')!;
const hudWave = document.getElementById('hudWave')!;
const hudShield = document.getElementById('hudShield')!;
const hudCores = document.getElementById('hudCores')!;
const synergyBar = document.getElementById('synergyBar')!;
const toastBanner = document.getElementById('toastBanner')!;

const btnRotLeft = document.getElementById('btnRotLeft')!;
const btnRotRight = document.getElementById('btnRotRight')!;
const btnAutoLock = document.getElementById('btnAutoLock')!;
const btnOverdrive = document.getElementById('btnOverdrive') as HTMLButtonElement;
const odPct = document.getElementById('odPct')!;

const menuOverlay = document.getElementById('menuOverlay')!;
const draftOverlay = document.getElementById('draftOverlay')!;
const draftList = document.getElementById('draftList')!;
const btnRerollDraft = document.getElementById('btnRerollDraft')!;

const techLabOverlay = document.getElementById('techLabOverlay')!;
const techLabList = document.getElementById('techLabList')!;
const labCores = document.getElementById('labCores')!;
const btnCloseLab = document.getElementById('btnCloseLab')!;

const seasonOverlay = document.getElementById('seasonOverlay')!;
const seasonList = document.getElementById('seasonList')!;
const seasonXpBadge = document.getElementById('seasonXpBadge')!;
const btnCloseSeason = document.getElementById('btnCloseSeason')!;

const leaderboardOverlay = document.getElementById('leaderboardOverlay')!;
const leaderboardList = document.getElementById('leaderboardList')!;
const btnCloseLeaderboard = document.getElementById('btnCloseLeaderboard')!;

const infoOverlay = document.getElementById('infoOverlay')!;
const infoModalTitle = document.getElementById('infoModalTitle')!;
const infoModalBody = document.getElementById('infoModalBody')!;
const btnCloseInfo = document.getElementById('btnCloseInfo')!;
const infoTabs = document.querySelectorAll<HTMLButtonElement>('.info-tab');

const pauseOverlay = document.getElementById('pauseOverlay')!;
const gameOverOverlay = document.getElementById('gameOverOverlay')!;

const challengeBanner = document.getElementById('challengeBanner')!;
const menuBest = document.getElementById('menuBest')!;
const menuWave = document.getElementById('menuWave')!;
const menuCores = document.getElementById('menuCores')!;
const playerNameInput = document.getElementById('playerNameInput') as HTMLInputElement;

const btnPlay = document.getElementById('btnPlay')!;
const btnTechLab = document.getElementById('btnTechLab')!;
const btnSeason = document.getElementById('btnSeason')!;
const btnLeaderboard = document.getElementById('btnLeaderboard')!;
const btnHowTo = document.getElementById('btnHowTo')!;
const btnPrivacy = document.getElementById('btnPrivacy')!;
const btnLegal = document.getElementById('btnLegal')!;
const btnLang = document.getElementById('btnLang')!;
const btnMute = document.getElementById('btnMute')!;
const btnMenuMute = document.getElementById('btnMenuMute')!;
const btnPause = document.getElementById('btnPause')!;
const btnResume = document.getElementById('btnResume')!;
const btnQuit = document.getElementById('btnQuit')!;

const goNewRecord = document.getElementById('goNewRecord')!;
const goTitle = document.getElementById('goTitle')!;
const goScore = document.getElementById('goScore')!;
const goWave = document.getElementById('goWave')!;
const goKills = document.getElementById('goKills')!;
const goCores = document.getElementById('goCores')!;
const shareCardCanvas = document.getElementById('shareCardCanvas') as HTMLCanvasElement;
const btnShareChallenge = document.getElementById('btnShareChallenge')!;
const btnDownloadCard = document.getElementById('btnDownloadCard')!;
const btnRetry = document.getElementById('btnRetry')!;
const btnGoMenu = document.getElementById('btnGoMenu')!;

let toastTimer: number | undefined;
let lastRunStats: AegisRunStats | null = null;

function showToast(msg: string): void {
  toastBanner.textContent = msg;
  toastBanner.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastBanner.classList.add('hidden'), 2400);
}

const game = new AegisHexGame(canvas, {
  onHud: (s) => {
    const loc = save.lang === 'tr' ? 'tr-TR' : 'en-US';
    const t = TRANSLATIONS[save.lang];
    hudScore.textContent = s.score.toLocaleString(loc);
    hudWave.textContent = String(s.wave);
    hudShield.textContent = `${s.shield}/${s.maxShield}`;
    hudCores.textContent = `⚛️ ${s.coresEarned}`;

    const pct = Math.floor(s.overdrivePct);
    odPct.textContent = `${pct}%`;
    btnOverdrive.disabled = pct < 100;

    btnAutoLock.textContent = s.autoLock ? t.autoLockOn : t.autoLockOff;
    btnAutoLock.classList.toggle('active', s.autoLock);

    if (s.synergies.length > 0) {
      synergyBar.classList.remove('hidden');
      synergyBar.innerHTML = s.synergies.map((n) => `<span class="syn-chip">${n}</span>`).join('');
    } else {
      synergyBar.classList.add('hidden');
    }
  },
  onDraftReady: showDraftModal,
  onToast: showToast,
  onGameOver: handleGameOver
});

function idleLoop(): void {
  if (!game.running) game.renderIdle();
  requestAnimationFrame(idleLoop);
}
idleLoop();

function applyTranslations(): void {
  const t = TRANSLATIONS[save.lang];
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n as keyof typeof t;
    const v = t[k];
    if (typeof v === 'string') el.textContent = v;
  });

  playerNameInput.placeholder = t.playerPlaceholder;
  playerNameInput.value = save.playerName;
  menuBest.textContent = save.bestScore.toLocaleString(save.lang === 'tr' ? 'tr-TR' : 'en-US');
  menuWave.textContent = String(save.bestWave);
  menuCores.textContent = `⚛️ ${save.quantumCores}`;
  btnMute.textContent = save.muted ? '🔇' : '🔊';
  btnMenuMute.textContent = save.muted ? '🔇' : '🔊';

  const params = new URLSearchParams(window.location.search);
  const cScore = Number(params.get('c'));
  const cName = params.get('n');
  if (cScore > 0 && cName) {
    challengeBanner.textContent = t.challengeText(cName, cScore);
    challengeBanner.classList.remove('hidden');
  } else {
    challengeBanner.classList.add('hidden');
  }
}

function startGame(): void {
  audio.unlock();
  save.playerName = playerNameInput.value.trim() || save.playerName;
  persistSave(save);

  menuOverlay.classList.add('hidden');
  gameOverOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  draftOverlay.classList.add('hidden');
  hud.classList.remove('hidden');

  game.start(save, save.lang);
}

function showDraftModal(options: DraftOption[]): void {
  draftList.innerHTML = '';
  for (const opt of options) {
    const def = MODULE_DEFS[opt.kind];
    const div = document.createElement('div');
    div.className = 'list-item draft-card';
    const actionLabel = opt.isUpgrade
      ? `Lv.${opt.newLevel} ↑`
      : `${save.lang === 'tr' ? 'Kenar' : 'Face'} #${opt.slotIndex + 1}`;
    div.innerHTML = `
      <div>
        <div class="item-title">${def.emoji} ${save.lang === 'tr' ? def.nameTr : def.nameEn} (${actionLabel})</div>
        <div class="item-desc">${save.lang === 'tr' ? def.descTr : def.descEn}</div>
        ${opt.synergyLabel ? `<div class="synergy-tag">🔗 ${opt.synergyLabel}</div>` : ''}
      </div>
      <button class="btn-mini">SEÇ</button>
    `;
    div.addEventListener('click', () => {
      draftOverlay.classList.add('hidden');
      game.applyDraftChoice(opt);
    });
    draftList.appendChild(div);
  }

  // Rewarded ad reroll button is only visible when monetization SDK is enabled
  btnRerollDraft.classList.toggle('hidden', !monetization.canShowRewarded('reroll_draft'));
  draftOverlay.classList.remove('hidden');
}

function handleGameOver(stats: AegisRunStats): void {
  lastRunStats = stats;
  hud.classList.add('hidden');

  const isNew = stats.score > save.bestScore;
  if (isNew) save.bestScore = stats.score;
  save.bestWave = Math.max(save.bestWave, stats.wave);
  save.quantumCores += stats.coresEarned;
  save.seasonXp += stats.score;
  save.totalRuns += 1;

  save.localLeaderboard.push({
    name: save.playerName,
    score: stats.score,
    wave: stats.wave,
    date: new Date().toISOString().slice(0, 10)
  });
  save.localLeaderboard.sort((a, b) => b.score - a.score);
  save.localLeaderboard = save.localLeaderboard.slice(0, 10);

  persistSave(save);
  applyTranslations();
  void monetization.maybeShowInterstitial(save.totalRuns);

  const t = TRANSLATIONS[save.lang];
  goNewRecord.style.display = isNew ? 'inline-block' : 'none';
  goNewRecord.textContent = t.newRecord;
  goTitle.textContent =
    stats.wave >= 10 ? t.goTitles[2] : stats.wave >= 4 ? t.goTitles[1] : t.goTitles[0];
  goScore.textContent = stats.score.toLocaleString(save.lang === 'tr' ? 'tr-TR' : 'en-US');
  goWave.textContent = `🌊 ${t.wave} ${stats.wave}`;
  goKills.textContent = `💥 ${stats.kills}`;
  goCores.textContent = `⚛️ +${stats.coresEarned}`;

  renderShareCard(shareCardCanvas, save.playerName, stats, save.lang);
  gameOverOverlay.classList.remove('hidden');
}

function renderTechLab(): void {
  const t = TRANSLATIONS[save.lang];
  labCores.textContent = String(save.quantumCores);
  techLabList.innerHTML = '';
  for (const u of TECH_UPGRADES) {
    const lvl = save.techLevels[u.id];
    const maxed = lvl >= u.maxLevel;
    const cost = u.baseCost + lvl * 35;
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `
      <div>
        <div class="item-title">${u.emoji} ${save.lang === 'tr' ? u.nameTr : u.nameEn} (Lv.${lvl}/${u.maxLevel})</div>
        <div class="item-desc">${save.lang === 'tr' ? u.descTr : u.descEn}</div>
      </div>
      <button class="btn-mini" ${maxed || save.quantumCores < cost ? 'disabled' : ''}>
        ${maxed ? t.maxed : `⚛️ ${cost} ${t.upgrade}`}
      </button>
    `;
    div.querySelector('button')!.addEventListener('click', () => {
      if (!maxed && save.quantumCores >= cost) {
        save.quantumCores -= cost;
        save.techLevels[u.id]++;
        audio.playWaveClear();
        persistSave(save);
        applyTranslations();
        renderTechLab();
      }
    });
    techLabList.appendChild(div);
  }
}

function renderSeasonTrack(): void {
  const t = TRANSLATIONS[save.lang];
  seasonXpBadge.textContent = save.seasonXp.toLocaleString(save.lang === 'tr' ? 'tr-TR' : 'en-US');
  seasonList.innerHTML = '';
  for (const m of SEASON_MILESTONES) {
    const claimed = save.claimedMilestones.includes(m.id);
    const ready = !claimed && save.seasonXp >= m.xpReq;
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `
      <div>
        <div class="item-title">${save.lang === 'tr' ? m.titleTr : m.titleEn}</div>
        <div class="item-desc">${Math.min(save.seasonXp, m.xpReq)} / ${m.xpReq} XP • ⚛️ +${m.rewardCores}</div>
      </div>
      <button class="btn-mini" ${!ready ? 'disabled' : ''}>
        ${claimed ? t.claimed : t.claim}
      </button>
    `;
    if (ready) {
      div.querySelector('button')!.addEventListener('click', () => {
        save.claimedMilestones.push(m.id);
        save.quantumCores += m.rewardCores;
        audio.playWaveClear();
        persistSave(save);
        applyTranslations();
        renderSeasonTrack();
      });
    }
    seasonList.appendChild(div);
  }
}

function renderLeaderboard(): void {
  leaderboardList.innerHTML = '';
  save.localLeaderboard.forEach((e, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `
      <div>
        <div class="item-title">${medal} ${e.name}</div>
        <div class="item-desc">Wave ${e.wave} • ${e.date}</div>
      </div>
      <div class="stat-val">${e.score.toLocaleString(save.lang === 'tr' ? 'tr-TR' : 'en-US')}</div>
    `;
    leaderboardList.appendChild(div);
  });
}

function openInfoModal(tab: InfoTab): void {
  const c = getInfoHtml(tab, save.lang);
  infoModalTitle.textContent = c.title;
  infoModalBody.innerHTML = c.html;
  infoTabs.forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  infoOverlay.classList.remove('hidden');
}

// Event Listeners
btnPlay.addEventListener('click', startGame);
btnRetry.addEventListener('click', startGame);
btnGoMenu.addEventListener('click', () => {
  gameOverOverlay.classList.add('hidden');
  menuOverlay.classList.remove('hidden');
});

btnLang.addEventListener('click', () => {
  save.lang = save.lang === 'tr' ? 'en' : 'tr';
  persistSave(save);
  applyTranslations();
});

function toggleMute(): void {
  save.muted = !save.muted;
  audio.muted = save.muted;
  persistSave(save);
  applyTranslations();
}
btnMute.addEventListener('click', toggleMute);
btnMenuMute.addEventListener('click', toggleMute);

btnPause.addEventListener('click', () => {
  game.setPaused(true);
  pauseOverlay.classList.remove('hidden');
});
btnResume.addEventListener('click', () => {
  pauseOverlay.classList.add('hidden');
  game.setPaused(false);
});
btnQuit.addEventListener('click', () => {
  game.stop();
  pauseOverlay.classList.add('hidden');
  hud.classList.add('hidden');
  menuOverlay.classList.remove('hidden');
});

btnAutoLock.addEventListener('click', () => game.toggleAutoLock());
btnOverdrive.addEventListener('click', () => game.triggerOverdrive());

btnRotLeft.addEventListener('pointerdown', () => game.setRotateDir(-1));
btnRotLeft.addEventListener('pointerup', () => game.setRotateDir(0));
btnRotLeft.addEventListener('pointerleave', () => game.setRotateDir(0));

btnRotRight.addEventListener('pointerdown', () => game.setRotateDir(1));
btnRotRight.addEventListener('pointerup', () => game.setRotateDir(0));
btnRotRight.addEventListener('pointerleave', () => game.setRotateDir(0));

btnTechLab.addEventListener('click', () => {
  renderTechLab();
  techLabOverlay.classList.remove('hidden');
});
btnCloseLab.addEventListener('click', () => techLabOverlay.classList.add('hidden'));

btnSeason.addEventListener('click', () => {
  renderSeasonTrack();
  seasonOverlay.classList.remove('hidden');
});
btnCloseSeason.addEventListener('click', () => seasonOverlay.classList.add('hidden'));

btnLeaderboard.addEventListener('click', () => {
  renderLeaderboard();
  leaderboardOverlay.classList.remove('hidden');
});
btnCloseLeaderboard.addEventListener('click', () => leaderboardOverlay.classList.add('hidden'));

btnHowTo.addEventListener('click', () => openInfoModal('howto'));
btnPrivacy.addEventListener('click', () => openInfoModal('privacy'));
btnLegal.addEventListener('click', () => openInfoModal('legal'));
btnCloseInfo.addEventListener('click', () => infoOverlay.classList.add('hidden'));
infoTabs.forEach((b) =>
  b.addEventListener('click', () => openInfoModal((b.dataset.tab as InfoTab) || 'howto'))
);

btnRerollDraft.addEventListener('click', async () => {
  const res = await monetization.showRewarded('reroll_draft');
  if (res.completed) showDraftModal(game.rerollDraftOptions());
});

btnShareChallenge.addEventListener('click', async () => {
  if (!lastRunStats) return;
  const ok = await shareChallenge(save.playerName, lastRunStats.score, save.lang);
  if (ok) showToast(save.lang === 'tr' ? '🔗 Meydan okuma linki hazır!' : '🔗 Challenge link ready!');
});
btnDownloadCard.addEventListener('click', () => downloadCard(shareCardCanvas));

// Drag anywhere on canvas to rotate Hex Core smoothly
let dragAngle = 0;
let dragging = false;
canvas.addEventListener('pointerdown', (e) => {
  if (!game.running || game.paused) return;
  dragging = true;
  dragAngle = Math.atan2(e.clientY - window.innerHeight / 2, e.clientX - window.innerWidth / 2);
});
canvas.addEventListener('pointermove', (e) => {
  if (!dragging || !game.running || game.paused) return;
  const newAng = Math.atan2(e.clientY - window.innerHeight / 2, e.clientX - window.innerWidth / 2);
  let diff = newAng - dragAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  dragAngle = newAng;
  game.rotateBy(diff * 1.15);
});
canvas.addEventListener('pointerup', () => {
  dragging = false;
});

window.addEventListener('keydown', (e) => {
  if (!game.running || game.paused) return;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') game.setRotateDir(-1);
  else if (e.code === 'ArrowRight' || e.code === 'KeyD') game.setRotateDir(1);
  else if (e.code === 'Space') {
    e.preventDefault();
    game.triggerOverdrive();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'ArrowRight' || e.code === 'KeyD') {
    game.setRotateDir(0);
  }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

applyTranslations();
