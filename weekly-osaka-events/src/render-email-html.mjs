function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Gmail 等で動く table + インライン CSS のクリック可能カード */
function renderEmailCard(event) {
  const label = escapeHtml(event.label || 'イベント');
  const dateRange = escapeHtml(event.dateRange);
  const title = escapeHtml(event.title);
  const url = escapeHtml(event.url);
  const img = escapeHtml(
    event.thumbnail ||
      'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=200&q=80'
  );

  return `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:400px;margin:0 auto 12px;font-family:'Helvetica Neue',Helvetica,'Hiragino Sans',Arial,sans-serif;">
  <tr>
    <td>
      <a href="${url}" target="_blank" rel="noopener noreferrer" style="display:block;text-decoration:none;color:#1a1c23;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(26,28,35,0.08);">
          <tr>
            <td width="115" height="115" style="width:115px;height:115px;padding:0;vertical-align:top;background:#e2e8f0;">
              <img src="${img}" width="115" height="115" alt="" style="display:block;width:115px;height:115px;border:0;object-fit:cover;" />
            </td>
            <td style="padding:12px 32px 12px 12px;vertical-align:top;position:relative;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding-bottom:6px;">
                    <span style="display:inline-block;font-size:9px;font-weight:800;background:#e1f5fe;color:#0288d1;padding:2px 8px;border-radius:6px;margin-right:4px;">${label}</span>
                    <span style="display:inline-block;font-size:9px;font-weight:700;background:#f1f3f5;color:#495057;padding:2px 8px;border-radius:6px;">${dateRange}</span>
                  </td>
                </tr>
                <tr>
                  <td style="font-size:14px;font-weight:700;line-height:1.35;color:#1a1c23;">${title}</td>
                </tr>
              </table>
              <span style="position:absolute;right:12px;bottom:12px;font-size:16px;color:#0288d1;font-weight:700;">›</span>
            </td>
          </tr>
        </table>
      </a>
    </td>
  </tr>
</table>`;
}

export function renderEmailHtml(events, { generatedAt, month, eventCount } = {}) {
  const dateLabel = generatedAt
    ? generatedAt.format('YYYY/M/D（ddd）')
    : new Date().toLocaleDateString('ja-JP');
  const cards = events.map(renderEmailCard).join('\n');

  return `<!DOCTYPE html>
<html lang="ja">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:16px;background:#f4f6f9;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:400px;margin:0 auto;">
    <tr>
      <td style="text-align:center;padding-bottom:16px;font-family:'Helvetica Neue',Helvetica,'Hiragino Sans',Arial,sans-serif;">
        <div style="font-size:20px;font-weight:900;letter-spacing:0.08em;color:#1a1c23;">OSAKA WEEKEND INFO</div>
        <div style="font-size:11px;font-weight:700;color:#8a92a6;letter-spacing:0.06em;margin-top:4px;">SATURDAY MORNING UPDATE</div>
        <div style="font-size:10px;color:#8a92a6;margin-top:6px;">${escapeHtml(dateLabel)} 時点 · ${escapeHtml(month || '')} · ${eventCount}件</div>
        <div style="font-size:11px;color:#0288d1;margin-top:10px;font-weight:600;">▼ カードをタップすると詳細ページへ</div>
      </td>
    </tr>
  </table>
  ${cards}
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:400px;margin:16px auto 0;">
    <tr>
      <td style="font-family:sans-serif;font-size:12px;color:#8a92a6;text-align:center;padding-top:8px;border-top:1px solid #e2e8f0;">
        一覧画像版（参考）<br/>
        <span style="font-size:11px;">出典: <a href="https://osaka-info.jp/event/" style="color:#0288d1;">OSAKA-INFO</a></span>
      </td>
    </tr>
    <tr>
      <td style="padding-top:12px;text-align:center;">
        <img src="cid:weekly-card" alt="大阪週末イベント一覧" width="400" style="max-width:100%;height:auto;border-radius:12px;border:0;display:block;margin:0 auto;" />
      </td>
    </tr>
  </table>
</body>
</html>`;
}
