import 'dotenv/config';
import dayjs from 'dayjs';
import 'dayjs/locale/ja.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { fetchOsakaEvents } from './fetch-events.mjs';
import { renderWeeklyHtml } from './render-html.mjs';
import { htmlToPng, saveHtml } from './render-image.mjs';
import { sendWeeklyEmail } from './send-email.mjs';

dayjs.locale('ja');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT, 'output');

const isPreview =
  process.argv.includes('--preview') || process.env.PREVIEW_ONLY === '1';

async function main() {
  const offset = parseInt(process.env.EVENT_OFFSET ?? '16', 10);
  const count = parseInt(process.env.EVENT_COUNT ?? '6', 10);
  const month = process.env.EVENT_MONTH || undefined;

  console.log('イベント取得中…');
  const { events, meta } = await fetchOsakaEvents({ offset, count, month });

  if (events.length === 0) {
    throw new Error(
      `表示できるイベントがありません（offset=${offset}, month=${meta.month}, 該当=${meta.totalFiltered}件）`
    );
  }

  console.log(`${events.length} 件を取得（${meta.month} / offset ${offset}）`);

  const generatedAt = dayjs();
  const html = renderWeeklyHtml(events, { generatedAt });
  const stamp = generatedAt.format('YYYYMMDD-HHmm');
  const htmlPath = path.join(OUTPUT_DIR, `weekly-${stamp}.html`);
  const pngPath = path.join(OUTPUT_DIR, `weekly-${stamp}.png`);

  saveHtml(html, htmlPath);
  console.log(`HTML 保存: ${htmlPath}`);

  console.log('画像生成中（Chromium）…');
  await htmlToPng(html, pngPath);
  console.log(`PNG 保存: ${pngPath}`);

  if (isPreview) {
    console.log('プレビューモードのためメールは送信しません。');
    return;
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  const to = process.env.MAIL_TO || user;

  if (!user || !pass) {
    throw new Error(
      'GMAIL_USER と GMAIL_APP_PASSWORD を .env に設定してください（.env.example を参照）'
    );
  }

  console.log(`メール送信中 → ${to}`);
  const info = await sendWeeklyEmail({
    user,
    appPassword: pass,
    to,
    imagePath: pngPath,
    events,
    generatedAt,
    eventCount: events.length,
    month: meta.month,
  });

  console.log('送信完了:', info.messageId);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
