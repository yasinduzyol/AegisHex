import { Share } from '@capacitor/share';
import { AegisRunStats } from './game';
import { getRankName, Lang } from './i18n';

export function renderShareCard(
  canvas: HTMLCanvasElement,
  playerName: string,
  stats: AegisRunStats,
  lang: Lang
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#040814');
  grad.addColorStop(0.5, '#0f2552');
  grad.addColorStop(1, '#1e103d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  ctx.fillStyle = '#34d399';
  ctx.font = '800 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('YD DIGITAL STUDIO • CORE PROTOCOL', w / 2, 36);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '900 25px sans-serif';
  ctx.fillText('⬡ AEGIS HEX: CORE PROTOCOL ⚡', w / 2, 68);

  const rank = getRankName(stats.score, lang);
  ctx.fillStyle = '#bae6fd';
  ctx.font = '700 17px sans-serif';
  ctx.fillText(`${playerName} • ${rank}`, w / 2, 102);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 62px sans-serif';
  ctx.fillText(stats.score.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US'), w / 2, 178);

  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(50, 206, w - 100, 48, 24);
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 17px sans-serif';
  const wLabel = lang === 'tr' ? 'Dalga' : 'Wave';
  ctx.fillText(
    `🌊 ${wLabel} ${stats.wave}   |   💥 ${stats.kills}   |   ⚛️ +${stats.coresEarned}`,
    w / 2,
    236
  );

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 16px sans-serif';
  ctx.fillText(
    lang === 'tr' ? '🔥 ÇEKİRDEĞİNİ DAHA UZUN SAVUNABİLİR MİSİN?' : '🔥 CAN YOUR HEX CORE OUTLAST THIS?',
    w / 2,
    296
  );
}

export async function shareChallenge(playerName: string, score: number, lang: Lang): Promise<boolean> {
  const baseUrl = window.location.origin + window.location.pathname;
  const url = `${baseUrl}?c=${score}&n=${encodeURIComponent(playerName)}`;
  const text =
    lang === 'tr'
      ? `⬡ Aegis Hex'te ${score.toLocaleString('tr-TR')} puan yaptım! Savunmamı geçebilir misin? ⚡🔥`
      : `⬡ I scored ${score.toLocaleString('en-US')} in Aegis Hex! Can your Core outlast mine? ⚡🔥`;

  try {
    await Share.share({
      title: 'Aegis Hex: Core Protocol',
      text,
      url,
      dialogTitle: lang === 'tr' ? 'Komutana Meydan Oku' : 'Challenge Friends'
    });
    return true;
  } catch {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Aegis Hex', text, url });
        return true;
      } catch {
        // cancelled
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      return true;
    } catch {
      return false;
    }
  }
}

export function downloadCard(canvas: HTMLCanvasElement): void {
  const link = document.createElement('a');
  link.download = 'aegis-hex-score.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}
