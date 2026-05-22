import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween.js';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter.js';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore.js';

dayjs.extend(isBetween);
dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

const ARTICLE_JSON_URL = 'https://osaka-info.jp/event/article.json';
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

/**
 * OSAKA-INFO の search_event.js と同じフィルタ・ソートを再現する
 * @see https://osaka-info.jp/event/search_event.js
 */
export async function fetchOsakaEvents({
  offset = 16,
  count = 6,
  month,
  today = dayjs(),
} = {}) {
  const paramsMonth = month ? dayjs(month, 'YYYY-MM') : dayjs(today.format('YYYY-MM'));
  const monthStart = paramsMonth.startOf('month');
  const monthEnd = paramsMonth.endOf('month');

  const res = await fetch(ARTICLE_JSON_URL, {
    headers: { 'User-Agent': 'weekly-osaka-events/1.0' },
  });
  if (!res.ok) {
    throw new Error(`article.json の取得に失敗: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const filtered = [];

  for (const item of data.items ?? []) {
    if (!item.eventStartDate || !item.eventEndDate || !item.ja_published) continue;

    const cfStart = dayjs(item.eventStartDate);
    const cfEnd = dayjs(item.eventEndDate);

    if (
      !monthStart.isSameOrBefore(cfEnd, 'month') ||
      !monthEnd.isSameOrAfter(cfStart, 'month')
    ) {
      continue;
    }

    const enriched = { ...item };

    if (today.isAfter(cfEnd, 'day')) {
      enriched.status = 'end';
      enriched.priority = 3;
    }
    if (item.cancel) {
      enriched.status = 'cancel';
      enriched.priority = 2;
      filtered.push(enriched);
      continue;
    }
    if (today.isBetween(item.eventStartDate, item.eventEndDate, 'day', '[]')) {
      enriched.status = 'holding';
      enriched.priority = 0;
    } else if (today.isBefore(cfStart, 'day')) {
      enriched.priority = 1;
    }
    if (item.ja_externalLink) {
      enriched.status = 'outlink';
      enriched.url = item.ja_externalLink;
    }

    filtered.push(enriched);
  }

  filtered.sort((a, b) => {
    const pa = parseInt(a.priority ?? 9, 10);
    const pb = parseInt(b.priority ?? 9, 10);
    return pa - pb;
  });

  const slice = filtered.slice(offset, offset + count);
  return {
    events: slice.map(normalizeEvent),
    meta: {
      month: paramsMonth.format('YYYY-MM'),
      totalFiltered: filtered.length,
      offset,
      count: slice.length,
    },
  };
}

function normalizeEvent(item) {
  return {
    title: stripHtml(item.title),
    heading: stripHtml(item.heading),
    url: item.url,
    thumbnail: item.thumbnail,
    label: item.ja_label || labelFromSlug(item.label),
    tag: item.tag || '',
    area: item.area || '',
    dateRange: formatDateRange(item.eventStartDate, item.eventEndDate),
    status: item.status || '',
  };
}

function labelFromSlug(slug) {
  const map = {
    season: '季節',
    traditional: '伝統行事',
    gourmet: 'グルメ',
    exhibition: '展覧会',
    sport: 'スポーツ',
  };
  return map[slug] || '';
}

function formatDateRange(start, end) {
  const s = dayjs(start);
  const e = dayjs(end);
  const fmt = (d) => `${d.month() + 1}/${d.date()}(${WEEKDAYS[d.day()]})`;
  if (s.isSame(e, 'day')) return fmt(s);
  return `${fmt(s)} - ${fmt(e)}`;
}

function stripHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
