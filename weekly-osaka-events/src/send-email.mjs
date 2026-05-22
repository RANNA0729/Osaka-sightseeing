import nodemailer from 'nodemailer';
import { readFileSync } from 'node:fs';
import dayjs from 'dayjs';
import { renderEmailHtml } from './render-email-html.mjs';

export async function sendWeeklyEmail({
  user,
  appPassword,
  to,
  imagePath,
  events,
  generatedAt,
  eventCount,
  month,
}) {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: { user, pass: appPassword.replace(/\s/g, '') },
  });

  const dateStr = dayjs().format('YYYY/M/D');
  const subject = `大阪週末イベント ${dateStr}（${eventCount}件）`;

  const image = readFileSync(imagePath);
  const htmlBody = renderEmailHtml(events, { generatedAt, month, eventCount });
  const textBody = [
    '大阪観光局 OSAKA-INFO のイベント情報をお届けします。',
    `対象月: ${month}`,
    `件数: ${eventCount}件`,
    '',
    '▼ 各イベント（タップ・クリックで詳細へ）',
    ...events.map((e, i) => `${i + 1}. ${e.title}\n   ${e.dateRange}\n   ${e.url}`),
    '',
    '出典: https://osaka-info.jp/event/',
  ].join('\n');

  const info = await transporter.sendMail({
    from: `"Osaka Weekend Info" <${user}>`,
    to,
    subject,
    text: textBody,
    html: htmlBody,
    attachments: [
      {
        filename: `osaka-weekend-${dayjs().format('YYYYMMDD')}.png`,
        content: image,
        cid: 'weekly-card',
      },
    ],
  });

  return info;
}
