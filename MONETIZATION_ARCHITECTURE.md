# 💰 Monetizasyon (Reklam & IAP) Mimarisi — Hazır & Devre Dışı Modu

Bu proje, stüdyonun gelecekteki gelir stratejisine tam hazır olacak şekilde **`src/services/monetization.ts`** soyutlama katmanıyla tasarlanmıştır.

## Mevcut Durum (Varsayılan)
- `MONETIZATION_CONFIG.enabled = false`
- `MONETIZATION_CONFIG.adsEnabled = false`
- `MONETIZATION_CONFIG.iapEnabled = false`
- **Sonuç:** Şu anda oyunda **hiçbir reklam gösterilmez** ve **gerçek para ödeme ekranı açılmaz**. Oyuncular sıfır sürtünmeyle saf oyun deneyimi yaşar.

## Hazır Yerleşik Kancalar (Hooks)
1. **Ödüllü Reklam (Rewarded Video) Noktaları:**
   - `revive_wave`: Yenilgi anında aynı dalgadan tek seferlik canlanma
   - `double_cores`: Koşu sonunda kazanılan Quantum Core miktarını 2'ye katlama
   - `reroll_draft`: Dalga arası 3 mavi kopya (Blueprint) seçimini yenileme
2. **Geçiş Reklamı (Interstitial) Noktası:**
   - `maybeShowInterstitial(runCount)`: Her `N` koşuda bir (frekans limitli, agresif olmayan)
3. **Uygulama İçi Satın Alma (IAP) Kataloğu:**
   - `remove_ads_vip`: Reklamsız Deneyim + Kalıcı +25% Quantum Core
   - `starter_bundle`: Başlangıç Paketi (500 ⚛️ + Özel Neon Çekirdek Skini)
   - `season_pass`: Aegis İlerleme Bileti
   - `quantum_vault_s` / `quantum_vault_l`: Quantum Core Paketleri

## Ne Zaman Aktif Etmek İsterseniz (3 Adım)
1. Mobil paketlere `@capacitor-community/admob` ve/veya StoreKit / Google Play Billing (`cordova-plugin-purchase` veya RevenueCat) eklentisini kurun.
2. `src/services/monetization.ts` içindeki `MONETIZATION_CONFIG` değerlerini `true` yapın ve kendi AdMob Unit ID / Store Product ID bilgilerinizi girin.
3. `npm run cap:sync` çalıştırarak Web, iOS ve Android projelerini güncelleyin.
