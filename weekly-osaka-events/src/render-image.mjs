import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    // Playwright 同梱 Chromium 未インストール時は PC の Chrome を使う
    return chromium.launch({ channel: 'chrome', headless: true });
  }
}

export async function htmlToPng(html, outputPath) {
  mkdirSync(path.dirname(outputPath), { recursive: true });

  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({
      viewport: { width: 432, height: 900 },
      deviceScaleFactor: 2,
    });

    await page.setContent(html, {
      waitUntil: 'networkidle',
      timeout: 60_000,
    });

    // Tailwind CDN の描画待ち
    await page.waitForTimeout(1500);

    const card = page.locator('.max-w-\\[400px\\]');
    await card.waitFor({ state: 'visible', timeout: 10_000 });

    const box = await card.boundingBox();
    if (!box) {
      throw new Error('スクリーンショット対象の要素が見つかりません');
    }

    await page.screenshot({
      path: outputPath,
      clip: {
        x: Math.max(0, box.x - 8),
        y: Math.max(0, box.y - 8),
        width: box.width + 16,
        height: box.height + 16,
      },
    });

    return outputPath;
  } finally {
    await browser.close();
  }
}

export function saveHtml(html, outputPath) {
  mkdirSync(path.dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, html, 'utf8');
  return outputPath;
}
