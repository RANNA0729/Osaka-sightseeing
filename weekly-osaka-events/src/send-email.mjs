import nodemailer from 'nodemailer';
import { readFileSync } from 'node:fs';
import dayjs from 'dayjs';

export async function sendWeeklyEmail({
  user,
  appPassword,
  to,
  imagePath,
  htmlPath,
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

  const info = await transporter.sendMail({
    from: `"Osaka Weekend Info" <${user}>`,
    to,
    subject,
    text: [
      '大阪観光局 OSAKA-INFO のイベント情報をお届けします。',
      `対象月: ${month}`,
      `件数: ${eventCount}件`,
      '',
      '画像は添付の PNG をご確認ください。',
      '詳細は各イベントのリンクからご覧いただけます。',
      '',
      '出典: https://osaka-info.jp/event/',
    ].join('\n'),
    html: `
      <p>今週の大阪イベントダイジェスト（${month}・${eventCount}件）です。</p>
      <p><img src="cid:weekly-card" alt="大阪週末イベント" style="max-width:100%;height:auto;border-radius:12px;" /></p>
      <p style="font-size:12px;color:#666;">出典: <a href="https://osaka-info.jp/event/">OSAKA-INFO イベント</a></p>
    `,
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
