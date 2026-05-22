import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_PATH = path.join(__dirname, '..', 'templates', 'weekly-card.html');

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCard(event) {
  const label = escapeHtml(event.label || 'イベント');
  const dateRange = escapeHtml(event.dateRange);
  const title = escapeHtml(event.title);
  const url = escapeHtml(event.url);
  const img = escapeHtml(
    event.thumbnail ||
      'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=200&q=80'
  );

  return `
            <a href="${url}" target="_blank" class="flex relative w-full h-[115px] bg-white rounded-xl overflow-hidden shadow-md border border-[#e2e8f0] transition transform active:scale-98 group">
                <div class="w-[115px] h-[115px] overflow-hidden bg-[#e2e8f0] shrink-0">
                    <img src="${img}" alt="Event" class="w-full h-full object-cover transition duration-300 group-hover:scale-105">
                </div>
                <div class="flex flex-col justify-between p-3 flex-1 min-w-0 pr-8 relative">
                    <div class="space-y-1">
                        <div class="flex gap-1.5 flex-wrap">
                            <span class="text-[9px] font-extrabold bg-[#e1f5fe] text-[#0288d1] px-2 py-0.5 rounded-md">${label}</span>
                            <span class="text-[9px] font-bold bg-[#f1f3f5] text-[#495057] px-2 py-0.5 rounded-md">${dateRange}</span>
                        </div>
                        <h2 class="text-sm font-bold text-[#1a1c23] leading-snug line-clamp-2 group-hover:text-[#0288d1] transition-colors">${title}</h2>
                    </div>
                    <div class="absolute right-3 bottom-3 text-[#cbd5e1] group-hover:text-[#0288d1] transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </div>
                </div>
            </a>`;
}

export function renderWeeklyHtml(events, { generatedAt } = {}) {
  const template = readFileSync(TEMPLATE_PATH, 'utf8');
  const cards = events.map(renderCard).join('\n');
  const dateLabel = generatedAt
    ? generatedAt.format('YYYY/M/D（ddd）')
    : new Date().toLocaleDateString('ja-JP');

  return template
    .replace('<!-- EVENT_CARDS -->', cards)
    .replace('{{GENERATED_DATE}}', escapeHtml(dateLabel));
}
