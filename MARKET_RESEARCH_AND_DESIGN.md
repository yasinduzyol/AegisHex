# 📊 Pazar Analizi & Özgün Oyun Tasarım Dokümanı — AEGIS HEX: Core Protocol

**Hazırlayan:** YD Digital Studio — Baş Yazılımcı & Ürün Mimarisi  
**Tarih:** 6 Aralık 2026

---

## 1. 2025–2026 Mobil & Web Oyun Pazarı Analizi

### Küresel Trendler
1. **Hibrit-Casual (Hybrid-Casual) Hakimiyeti:** İndirme hacimleri olgunlaşırken, hibrit-casual oyun içi satın alma (IAP) gelirleri 2025'te **%20** büyüyerek ~4.2 milyar dolara ulaştı ve 2026'nın ilk yarısında **%23** ek büyüme kaydetti. Oyuncular artık sığ "tek tıkla geç" hyper-casual oyunlar yerine, **anında öğrenilen ama derin meta-ilerleme sunan** oyunlarda kalıyor.
2. **Taktik Strateji & Kule Savunma Hibritleri:** Erişilebilir kontrolü gerçek zamanlı taktik kararlarla birleştiren Casual-SLG/Savunma hibritleri (örn. son dönem yükselen taktik savunma oyunları) yüksek D7/D30 tutundurma (retention) ve LTV üretiyor.
3. **Oyuncuların Zaman ve Para Harcama Alışkanlıkları:**
   - **Zaman Harcama Sebepleri:** *Sinerji keşfi* (farklı silah/yetenek kombinasyonları denemek), *Dalga bazlı Roguelike seçimler* ("bir bölüm daha" dürtüsü) ve *kalıcı laboratuvar/üs geliştirme* döngüsü.
   - **Para & Reklam Etkileşimi:** Oyuncular zorunlu geçiş reklamlarını (interstitial wall) cezalandırıp oyunu silerken; **Ödüllü Video (Rewarded Video)** modelini (hibrit reklam gelirinin **%62'si**, **%45–60** gönüllü izleme oranı) *Canlanma, 2x Kaynak, Seçenek Yenileme* için aktif olarak tercih ediyor.
   - **Bilet / Pass & Başlangıç Paketleri:** Sezonluk / İlerleme Biletleri (**%12–18** dönüşüm) klasik statik mağaza paketlerinden (**%2–5**) kat kat daha yüksek performans gösteriyor.

---

## 2. Özgün Oyun Konsepti: **AEGIS HEX: Core Protocol** (Kopya Değil!)

### Neden Özgün?
Klasik "otomatik ateş eden sabit daire" veya "haritaya kule dizme" kalıplarını kopyalamak yerine **Dönen Altıgen Çekirdek (Rotating Hex-Citadel)** mekaniğini merkeze aldık:
- **6 Yüzlü Dönen Çekirdek:** Oyuncu merkezdeki altıgen kalenin 6 kenarına farklı element modülleri yerleştirir (**Kinetic Vulcan, Tesla Arc, Cryo Prism, Solar Lance, Pulse Bastion, Seeker Pod**) ve tüm kaleyi gerçek zamanlı döndürerek doğru silah yüzünü gelen düşman formasyonuna hizalar.
- **Komşu Kenar Rezonans Sistemi (Synergy Bridge):** Altıgenin yan yana iki kenarına uyumlu iki modül yerleştirildiğinde aralarında enerji köprüsü kurulur:
  - `Cryo + Tesla` → **Süper İletken:** Donmuş hedeflere yıldırım 2x hasar vurur.
  - `Solar + Kinetic` → **Plazma Mermileri:** Mermiler hedefleri yakar.
  - `Pulse + Seeker` → **Yaylım Kalkanı:** Şok dalgaları ek güdümlü füze fırlatır.
- **Overdrive Darbesi:** İsabetlerle dolan çekirdek enerjisiyle tam ekran taktik şok dalgası patlatılır.
- **Kalıcı Tech Lab & Sezon İlerleme Yolu:** Her koşudan kazanılan **Quantum Core (⚛️)** birimleriyle kalıcı çekirdek yükseltmeleri açılır.
