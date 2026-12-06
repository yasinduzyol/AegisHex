export type Lang = 'tr' | 'en';
export type InfoTab = 'howto' | 'privacy' | 'legal';

export type ModuleKind = 'kinetic' | 'tesla' | 'cryo' | 'solar' | 'pulse' | 'seeker';

export interface ModuleDef {
  kind: ModuleKind;
  emoji: string;
  color: string;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
}

export const MODULE_DEFS: Record<ModuleKind, ModuleDef> = {
  kinetic: {
    kind: 'kinetic',
    emoji: '🔫',
    color: '#fbbf24',
    nameTr: 'Kinetik Vulcan',
    nameEn: 'Kinetic Vulcan',
    descTr: 'Yüksek atış hızlı zırh delici mermi tareti.',
    descEn: 'Rapid-fire armor-piercing ballistic turret.'
  },
  tesla: {
    kind: 'tesla',
    emoji: '⚡',
    color: '#38bdf8',
    nameTr: 'Tesla Arkı',
    nameEn: 'Tesla Arc',
    descTr: 'Yakındaki düşmanlar arasında sıçrayan zincir yıldırım.',
    descEn: 'Chain lightning arcing across nearby hostiles.'
  },
  cryo: {
    kind: 'cryo',
    emoji: '❄️',
    color: '#67e8f9',
    nameTr: 'Kriyo Prizma',
    nameEn: 'Cryo Prism',
    descTr: 'Düşmanları %45 yavaşlatır; Tesla ile Süper İletken kurar!',
    descEn: 'Slows targets by 45%; pairs with Tesla for Superconductor!'
  },
  solar: {
    kind: 'solar',
    emoji: '🔆',
    color: '#fb7185',
    nameTr: 'Solar Lazer',
    nameEn: 'Solar Lance',
    descTr: 'Hattaki tüm düşmanları delen yüksek enerjili ışın.',
    descEn: 'High-energy piercing beam; ignites Kinetic rounds!'
  },
  pulse: {
    kind: 'pulse',
    emoji: '🛡️',
    color: '#34d399',
    nameTr: 'Darbe Kalkanı',
    nameEn: 'Pulse Bastion',
    descTr: 'Yakın düşmanları geri iter ve kalkan yeniler.',
    descEn: 'Pushes back close enemies & regenerates core shield.'
  },
  seeker: {
    kind: 'seeker',
    emoji: '🚀',
    color: '#c084fc',
    nameTr: 'Güdümlü Pod',
    nameEn: 'Seeker Pod',
    descTr: 'Arena genelindeki hedeflere kilitlenen mikro füzeler.',
    descEn: 'Homing micro-missiles locking across the arena.'
  }
};

export const TRANSLATIONS = {
  tr: {
    studioTag: 'YD DIGITAL STUDIO • TAKTİK BİLİM KURGU',
    subtitle: '6 yüzlü çekirdeğini döndür, komşu kenar sinerjileri kur ve sonsuz dalgaları yok et!',
    playNow: 'PROTOKOLÜ BAŞLAT',
    techLab: 'Tech Lab',
    seasonPass: 'Sezon Yolu',
    leaders: 'Sıralama',
    howToPlay: 'Nasıl Oynanır',
    privacy: 'Gizlilik',
    legal: 'Yasal',
    score: 'SKOR',
    wave: 'DALGA',
    shield: 'KALKAN',
    cores: 'CORE',
    bestWave: 'EN İYİ DALGA',
    bestScore: 'REKOR',
    autoLockOn: '🎯 Oto-Kilit: AÇIK',
    autoLockOff: '🔄 Manuel Dönüş',
    overdriveBtn: '⚡ OVERDRIVE',
    draftTitle: '⚡ DALGA TAMAMLANDI — MODÜL SEÇ',
    draftSub: 'Altıgen çekirdeğini güçlendirmek için 1 teknoloji mavi kopyası seç:',
    synergyActive: '🔗 SİNERJİ AKTİF:',
    bossWave: '⚠️ BOSS DREADNOUGHT YAKLAŞIYOR!',
    techLabTitle: '🧬 Kalıcı Tech Lab',
    seasonTitle: '🎖️ Aegis Sezon İlerleme Yolu',
    leadersTitle: '🏆 Komutan Sıralaması',
    paused: 'Simülasyon Duraklatıldı',
    resume: 'Devam Et',
    mainMenu: 'Ana Üs',
    challengeFriends: 'Komutana Meydan Oku',
    saveCard: 'Kartı İndir',
    playAgain: 'Yeni Protokol',
    newRecord: '🎉 YENİ REKOR!',
    playerPlaceholder: 'Komutan Adın',
    upgrade: 'GELİŞTİR',
    maxed: 'MAKS',
    claim: 'ÖDÜLÜ AL',
    claimed: 'ALINDI',
    storeStubNote: 'Mağaza & Ödüllü Reklam SDK altyapısı hazır (şu an devre dışı — saf ücretsiz oynanış).',
    challengeText: (name: string, score: number) =>
      `🔥 Komutan ${name} sana meydan okudu: ${score.toLocaleString('tr-TR')} skor! Çekirdeğini daha uzun süre savunabilir misin?`,
    ranks: ['Gözcü', 'Taktik Uzmanı', 'Çekirdek Mimarı', 'Sektör Komutanı', 'Aegis Efsanesi'],
    goTitles: ['🛡️ Savunma Düştü', '⚡ Güçlü Direniş!', '🌟 Efsanevi Komutan!']
  },
  en: {
    studioTag: 'YD DIGITAL STUDIO • TACTICAL SCI-FI',
    subtitle: 'Rotate your 6-faced Hex Core, forge adjacent module synergies, and survive escalating waves!',
    playNow: 'LAUNCH PROTOCOL',
    techLab: 'Tech Lab',
    seasonPass: 'Season Track',
    leaders: 'Leaders',
    howToPlay: 'How to Play',
    privacy: 'Privacy',
    legal: 'Legal',
    score: 'SCORE',
    wave: 'WAVE',
    shield: 'SHIELD',
    cores: 'CORES',
    bestWave: 'BEST WAVE',
    bestScore: 'BEST',
    autoLockOn: '🎯 Auto-Lock: ON',
    autoLockOff: '🔄 Manual Aim',
    overdriveBtn: '⚡ OVERDRIVE',
    draftTitle: '⚡ WAVE CLEARED — DRAFT MODULE',
    draftSub: 'Select 1 blueprint to mount or overclock on your Hex Core:',
    synergyActive: '🔗 SYNERGY ACTIVE:',
    bossWave: '⚠️ BOSS DREADNOUGHT INCOMING!',
    techLabTitle: '🧬 Permanent Tech Lab',
    seasonTitle: '🎖️ Aegis Season Track',
    leadersTitle: '🏆 Commander Leaderboard',
    paused: 'Simulation Paused',
    resume: 'Resume',
    mainMenu: 'Command Base',
    challengeFriends: 'Challenge Friends',
    saveCard: 'Save Card',
    playAgain: 'Play Again',
    newRecord: '🎉 NEW RECORD!',
    playerPlaceholder: 'Commander Name',
    upgrade: 'UPGRADE',
    maxed: 'MAX',
    claim: 'CLAIM',
    claimed: 'CLAIMED',
    storeStubNote: 'Ad & IAP SDK architecture ready (currently disabled for pure frictionless gameplay).',
    challengeText: (name: string, score: number) =>
      `🔥 Commander ${name} challenged you: ${score.toLocaleString('en-US')} pts! Can your Hex Core outlast this?`,
    ranks: ['Scout', 'Tactician', 'Core Architect', 'Sector Commander', 'Aegis Legend'],
    goTitles: ['🛡️ Core Breached', '⚡ Strong Defense!', '🌟 Legendary Commander!']
  }
} as const;

export function getRankName(score: number, lang: Lang): string {
  const ranks = TRANSLATIONS[lang].ranks;
  if (score >= 20000) return ranks[4];
  if (score >= 9000) return ranks[3];
  if (score >= 4000) return ranks[2];
  if (score >= 1200) return ranks[1];
  return ranks[0];
}

export function getInfoHtml(tab: InfoTab, lang: Lang): { title: string; html: string } {
  if (lang === 'tr') {
    if (tab === 'howto') {
      return {
        title: '❓ Nasıl Oynanır',
        html: `
          <div class="info-section">
            <h3>🔄 Dönen Altıgen Çekirdek</h3>
            <p>Merkezdeki 6 yüzlü çekirdeği <strong>sürükleyerek</strong> veya <code>A/D</code> / <code>←/→</code> tuşlarıyla döndür; doğru silah yüzünü gelen düşmana hizala. İstersen üstteki <strong>Oto-Kilit</strong> modunu açabilirsin!</p>
          </div>
          <div class="info-section">
            <h3>🔗 Komşu Kenar Sinerjileri</h3>
            <ul>
              <li>❄️ + ⚡ <strong>Süper İletken:</strong> Yavaşlatılmış hedeflere Tesla %100 ek hasar vurur.</li>
              <li>🔆 + 🔫 <strong>Plazma Mermisi:</strong> Kinetik mermiler hedefleri yakar.</li>
              <li>🛡️ + 🚀 <strong>Yaylım Kalkanı:</strong> Darbe dalgaları ek güdümlü füze fırlatır.</li>
            </ul>
          </div>
          <div class="info-section">
            <h3>⚡ Overdrive &amp; Tech Lab</h3>
            <p>İsabetlerle dolan <strong>OVERDRIVE</strong> butonuna (veya <code>SPACE</code>) basarak tam ekran darbe patlat. Kazandığın ⚛️ Quantum Core'lar ile <strong>Tech Lab</strong>'da kalıcı geliştirmeler aç!</p>
          </div>
        `
      };
    }
    if (tab === 'privacy') {
      return {
        title: '🔒 Gizlilik Politikası',
        html: `
          <div class="info-section">
            <h3>📱 Yerel Veri Saklama</h3>
            <p>Aegis Hex; skorlarınızı, Tech Lab geliştirmelerinizi, Sezon Yolu ilerlemenizi ve takma adınızı yalnızca cihazınızda (<code>localStorage</code>) saklar. Kişisel veri satılmaz.</p>
          </div>
          <div class="info-section">
            <h3>💰 Reklam &amp; Satın Alma Politikası</h3>
            <p>Oyun içinde mağaza ve ödüllü video SDK altyapısı hazır bekletilmektedir; ancak şu an tamamen devre dışıdır. Gelecekte aktif edildiğinde Apple App Store ve Google Play gizlilik standartlarına tam uyum sağlanacaktır.</p>
            <a class="info-ext-link" href="./privacy_policy.html" target="_blank" rel="noopener">Tam Gizlilik Politikası Sayfasını Aç ↗</a>
          </div>
        `
      };
    }
    return {
      title: '⚖️ Yasal Bildirimler',
      html: `
        <div class="info-section">
          <h3>© Telif Hakkı &amp; Özgün Tasarım</h3>
          <p><strong>Aegis Hex: Core Protocol</strong> © 2026–2027 YD Digital Studio. Özgün oyun mekaniği, sinerji sistemi, görseller ve prosedürel ses motoru YD Digital Studio'ya aittir.</p>
        </div>
        <div class="info-section">
          <h3>🌐 Platform &amp; İletişim</h3>
          <p>Web (PWA), iOS ve Android sürümleri Capacitor altyapısı ile sunulur. Destek: <strong>destek@yddigitalstudio.com</strong></p>
        </div>
      `
    };
  }

  if (tab === 'howto') {
    return {
      title: '❓ How to Play',
      html: `
        <div class="info-section">
          <h3>🔄 Rotating Hex Core</h3>
          <p>Drag across the arena or use <code>A/D</code> / <code>←/→</code> to rotate your 6-faced Hex Citadel and align the right turret with incoming waves, or toggle <strong>Auto-Lock</strong>.</p>
        </div>
        <div class="info-section">
          <h3>🔗 Adjacent Edge Synergies</h3>
          <ul>
            <li>❄️ + ⚡ <strong>Superconductor:</strong> Tesla deals 2x damage to chilled foes.</li>
            <li>🔆 + 🔫 <strong>Plasma Rounds:</strong> Kinetic bullets ignite targets.</li>
            <li>🛡️ + 🚀 <strong>Barrage Shield:</strong> Pulse waves launch bonus missiles.</li>
          </ul>
        </div>
        <div class="info-section">
          <h3>⚡ Overdrive &amp; Tech Lab</h3>
          <p>Trigger <strong>OVERDRIVE</strong> (<code>SPACE</code>) when charged, and invest ⚛️ Quantum Cores in permanent <strong>Tech Lab</strong> upgrades between runs.</p>
        </div>
      `
    };
  }
  if (tab === 'privacy') {
    return {
      title: '🔒 Privacy Policy',
      html: `
        <div class="info-section">
          <h3>📱 Local Storage &amp; SDK Status</h3>
          <p>Progress is stored locally via <code>localStorage</code>. Monetization SDK hooks are pre-integrated but currently disabled. <a class="info-ext-link" href="./privacy_policy.html" target="_blank" rel="noopener">Full Privacy Policy ↗</a></p>
        </div>
      `
    };
  }
  return {
    title: '⚖️ Legal Notices',
    html: `
      <div class="info-section">
        <h3>© Copyright</h3>
        <p><strong>Aegis Hex: Core Protocol</strong> © 2026–2027 YD Digital Studio. Contact: <strong>destek@yddigitalstudio.com</strong></p>
      </div>
    `
  };
}
