# 大阪週末イベント → 画像メール（週次自動配信）

[OSAKA-INFO イベント一覧](https://osaka-info.jp/event/??search=&offset=16) と同じデータ源（`article.json`）からイベントを取得し、指定の HTML デザインを PNG 画像にして、毎週土曜 9:00 に Gmail へ自動送信します。

## 仕組み（全体像）

```
土曜 9:00 トリガー
    ↓
① article.json を取得（サイトと同じフィルタ・並び順）
    ↓
② テンプレート HTML に 6 件を差し込み
    ↓
③ Playwright（Chromium）で PNG スクリーンショット
    ↓
④ Gmail SMTP で送信（**クリック可能な HTML カード** + 一覧 PNG 画像）
```

## 前提

- **Node.js 18+**（この PC では v22 確認済み）
- **Gmail アプリパスワード**（2段階認証が有効な Google アカウント）
  - [アプリパスワードを作成](https://myaccount.google.com/apppasswords)
  - 通常の Gmail ログインパスワードは使えません

## セットアップ（初回のみ）

### 1. 依存関係のインストール

```powershell
cd weekly-osaka-events
npm install
npm run install-browser
```

### 2. 環境変数

```powershell
copy .env.example .env
notepad .env
```

| 変数 | 説明 |
|------|------|
| `GMAIL_USER` | 送信元 Gmail アドレス |
| `GMAIL_APP_PASSWORD` | アプリパスワード（スペースありでも可） |
| `MAIL_TO` | 届け先（省略時は `GMAIL_USER` と同じ） |
| `EVENT_OFFSET` | 一覧の開始位置（既定 `16`＝指定 URL と同じ） |
| `EVENT_COUNT` | 件数（既定 `6`） |
| `EVENT_MONTH` | 対象月 `YYYY-MM`（省略時は今月） |

### 3. 動作確認（メールは送らない）

```powershell
npm run preview
```

`output/weekly-*.html` と `output/weekly-*.png` が生成されれば成功です。

### 4. テスト送信

```powershell
npm run run
```

## 毎週土曜 9:00 に自動実行する方法

### 方法 B: GitHub Actions（推奨・PC不要）

**セットアップ手順は [SETUP-GITHUB-ACTIONS.md](./SETUP-GITHUB-ACTIONS.md) を参照してください。**

概要:

1. リポジトリを **GitHub** に push（ルートの `.github/workflows/weekly-osaka-events.yml` が必要）
2. Secrets に `GMAIL_USER` / `GMAIL_APP_PASSWORD`（任意で `MAIL_TO`）
3. 毎週土曜 **9:00 JST** に自動実行。テストは Actions → **Run workflow**

### 方法 A: この PC が土曜朝に起動している（Windows タスク）

`.env` を置いたうえで:

```powershell
cd weekly-osaka-events
.\scripts\register-scheduled-task.ps1
```

**注意:** PC がスリープ／電源オフのときは実行されません。

## イベントの選び方

取得ロジックは [search_event.js](https://osaka-info.jp/event/search_event.js) と同じです。

- 今月に開催期間が重なるイベント
- 開催中 → これから開催 → 中止 → 終了 の優先順
- `EVENT_OFFSET=16` なら、サイトで `offset=16` のときと同じ 17 件目から 6 件

週末向けに「常に先頭 6 件」にしたい場合は `.env` で `EVENT_OFFSET=0` に変更してください。

## トラブルシューティング

| 症状 | 対処 |
|------|------|
| `Invalid login` | アプリパスワードを再発行し `.env` を更新 |
| 画像が真っ白 | `npm run install-browser` を再実行。失敗時は PC に Google Chrome を入れると自動で使います |
| `fetch failed` / SSL エラー | 社内ネットワークの場合 `.env` に `NODE_TLS_REJECT_UNAUTHORIZED=0` を追加（セキュリティ上、自宅などでは不要） |
| イベント 0 件 | `EVENT_MONTH` や `EVENT_OFFSET` を調整 |
| 土曜に届かない（PC方式） | タスク履歴を「タスク スケジューラ」で確認、PCの電源・スリープ設定を確認 |

## ファイル構成

```
weekly-osaka-events/
├── src/
│   ├── fetch-events.mjs   # OSAKA-INFO データ取得
│   ├── render-html.mjs    # カード HTML 生成
│   ├── render-image.mjs   # PNG 化
│   ├── send-email.mjs     # Gmail 送信
│   └── run.mjs            # 一括実行
├── templates/weekly-card.html
├── scripts/register-scheduled-task.ps1
└── SETUP-GITHUB-ACTIONS.md   # GitHub Actions 手順書

リポジトリルート:
└── .github/workflows/weekly-osaka-events.yml
```

## 利用上の注意

- OSAKA-INFO の情報は変更されることがあります。利用規約・出典表示にご留意ください。
- 自動取得の頻度は週 1 回を想定しています。過度なアクセスは避けてください。
