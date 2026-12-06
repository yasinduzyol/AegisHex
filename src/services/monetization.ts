/**
 * YD Digital Studio — Unified Hybrid Monetization Architecture (Ads + IAP)
 *
 * IMPORTANT: Currently DISABLED by default (`enabled: false`, `adsEnabled: false`, `iapEnabled: false`)
 * per studio directive. Zero ads or real-money prompts are shown to players until flipped to `true`
 * and native AdMob / StoreKit / Play Billing plugins are attached.
 */

export type RewardPlacement = 'revive_wave' | 'double_cores' | 'reroll_draft';

export interface MonetizationConfig {
  enabled: boolean;
  adsEnabled: boolean;
  iapEnabled: boolean;
  interstitialFrequencyRuns: number;
  admob: {
    androidAppId: string;
    iosAppId: string;
    rewardedAdUnitId: string;
    interstitialAdUnitId: string;
  };
}

export const MONETIZATION_CONFIG: MonetizationConfig = {
  enabled: false,
  adsEnabled: false,
  iapEnabled: false,
  interstitialFrequencyRuns: 3,
  admob: {
    androidAppId: 'ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY',
    iosAppId: 'ca-app-pub-XXXXXXXXXXXXXXXX~ZZZZZZZZZZ',
    rewardedAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/1111111111',
    interstitialAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/2222222222'
  }
};

export interface IapProduct {
  id: string;
  skuAndroid: string;
  skuIos: string;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  priceDisplay: string;
  rewardCores: number;
  grantsVip?: boolean;
}

export const IAP_CATALOG: IapProduct[] = [
  {
    id: 'starter_bundle',
    skuAndroid: 'aegis_starter_bundle',
    skuIos: 'com.yddigital.aegishex.starter',
    titleTr: 'Başlangıç Protokolü Paketi',
    titleEn: 'Starter Protocol Bundle',
    descTr: '600 Quantum Core + Özel Aegis Neon Çekirdek Skini',
    descEn: '600 Quantum Cores + Exclusive Neon Core Skin',
    priceDisplay: '$1.99',
    rewardCores: 600
  },
  {
    id: 'remove_ads_vip',
    skuAndroid: 'aegis_vip_adfree',
    skuIos: 'com.yddigital.aegishex.vip',
    titleTr: 'Reklamsız VIP Çekirdek',
    titleEn: 'Ad-Free VIP Core',
    descTr: 'Tüm zorunlu reklamları kaldırır + kalıcı +%25 Quantum Core',
    descEn: 'Removes all forced ads + permanent +25% Quantum Cores',
    priceDisplay: '$3.99',
    rewardCores: 300,
    grantsVip: true
  },
  {
    id: 'season_pass',
    skuAndroid: 'aegis_season_pass',
    skuIos: 'com.yddigital.aegishex.pass',
    titleTr: 'Sezon İlerleme Bileti',
    titleEn: 'Season Progress Pass',
    descTr: 'Tüm Sezon Yolu VIP ödüllerini ve efsanevi modülleri açar',
    descEn: 'Unlocks all VIP Season Track rewards & modules',
    priceDisplay: '$4.99',
    rewardCores: 1000
  },
  {
    id: 'quantum_vault_s',
    skuAndroid: 'aegis_cores_500',
    skuIos: 'com.yddigital.aegishex.cores500',
    titleTr: '500 Quantum Core Kasası',
    titleEn: '500 Quantum Core Vault',
    descTr: 'Tech Lab yükseltmeleri için anında 500 Quantum Core',
    descEn: 'Instant 500 Quantum Cores for Tech Lab upgrades',
    priceDisplay: '$0.99',
    rewardCores: 500
  }
];

export interface AdResult {
  completed: boolean;
  reason: 'disabled' | 'watched' | 'not_ready';
}

export interface PurchaseResult {
  success: boolean;
  productId: string;
  reason: 'disabled' | 'purchased' | 'cancelled' | 'error';
}

class MonetizationService {
  private initialized = false;
  private isVipAdFree = false;

  public async init(vipStatus = false): Promise<void> {
    this.isVipAdFree = vipStatus;
    if (!MONETIZATION_CONFIG.enabled) {
      this.initialized = false;
      return;
    }
    // Future native bridge initialization:
    // if (MONETIZATION_CONFIG.adsEnabled) await AdMob.initialize(...)
    // if (MONETIZATION_CONFIG.iapEnabled) await StoreBridge.initialize(...)
    this.initialized = true;
  }

  public isAdsAvailable(): boolean {
    return MONETIZATION_CONFIG.enabled && MONETIZATION_CONFIG.adsEnabled && this.initialized;
  }

  public isIapAvailable(): boolean {
    return MONETIZATION_CONFIG.enabled && MONETIZATION_CONFIG.iapEnabled && this.initialized;
  }

  public canShowRewarded(_placement: RewardPlacement): boolean {
    return this.isAdsAvailable();
  }

  public async showRewarded(placement: RewardPlacement): Promise<AdResult> {
    if (!this.canShowRewarded(placement)) {
      return { completed: false, reason: 'disabled' };
    }
    // Native AdMob rewarded hook placeholder
    return { completed: false, reason: 'not_ready' };
  }

  public async maybeShowInterstitial(completedRuns: number): Promise<void> {
    if (!this.isAdsAvailable() || this.isVipAdFree) return;
    if (completedRuns % MONETIZATION_CONFIG.interstitialFrequencyRuns !== 0) return;
    // Native AdMob interstitial hook placeholder
  }

  public async purchaseProduct(productId: string): Promise<PurchaseResult> {
    if (!this.isIapAvailable()) {
      return { success: false, productId, reason: 'disabled' };
    }
    // Native StoreKit / Google Play Billing hook placeholder
    return { success: false, productId, reason: 'disabled' };
  }

  public async restorePurchases(): Promise<string[]> {
    if (!this.isIapAvailable()) return [];
    return [];
  }
}

export const monetization = new MonetizationService();
