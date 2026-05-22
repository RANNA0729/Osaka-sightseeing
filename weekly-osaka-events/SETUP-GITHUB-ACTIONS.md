# GitHub Actions で毎週土曜 9:00 に届ける

この手順どおり進めると、PC の電源がオフでも Gmail に画像が届きます。

## 前提

- **GitHub** のアカウント（[github.com](https://github.com)）
- **Gmail アプリパスワード**（[作成ページ](https://myaccount.google.com/apppasswords)）
- 現在の `origin` は ADS 用 Git です。**GitHub Actions は GitHub 上のリポジトリでのみ動きます**（別途 GitHub に push が必要）

---

## 手順 1: GitHub にリポジトリを作る

1. GitHub にログイン → **New repository**
2. 名前例: `creating-visual-explainers`（任意）
3. **Private** 推奨（Gmail 設定は Secret に入れるため、公開でも動きますが非公開が無難）
4. README は追加しなくて OK → **Create repository**

表示される URL を控える（例: `https://github.com/あなたのユーザー名/creating-visual-explainers.git`）

---

## 手順 2: コードを GitHub に push

PowerShell（プロジェクトのルートフォルダで）:

```powershell
cd c:\Users\riina\src\creating-visual-explainers

# GitHub を第2リモートとして追加（URL は手順1のものに置き換え）
git remote add github https://github.com/あなたのユーザー名/creating-visual-explainers.git

# 週次メール用のファイルだけ先にコミットする例
git add .gitignore .github/workflows/weekly-osaka-events.yml weekly-osaka-events/
git status

git commit -m "Add weekly Osaka events email via GitHub Actions"

git push -u github main
```

`main` でないブランチの場合は `git branch` で確認し、その名前に置き換えてください。

---

## 手順 3: Secrets を登録

GitHub リポジトリ → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

| Secret 名 | 値 |
|-----------|-----|
| `GMAIL_USER` | 送信に使う Gmail アドレス |
| `GMAIL_APP_PASSWORD` | 16桁のアプリパスワード（スペースはそのままで可） |
| `MAIL_TO` | 届け先（省略可。省略時は `GMAIL_USER` と同じ宛先） |

**注意:** 通常の Gmail ログインパスワードは使えません。

---

## 手順 4: 動作確認（手動実行）

1. リポジトリの **Actions** タブ
2. 左の **Weekly Osaka Events Email**
3. **Run workflow** → **Run workflow**
4. 緑のチェックになれば成功。Gmail を確認

失敗時は実行ログを開き、`Invalid login` なら Secret を見直してください。

---

## 手順 5: 自動実行の確認

- **毎週土曜 9:00（日本時間）** に自動実行されます
- 初回は **Actions** タブにワークフローが表示されるまで数分かかることがあります
- リポジトリが **60日以上無操作** だと、GitHub がスケジュール実行を止める場合があります。そのときは手順4の手動実行で再開されます

---

## オプション: イベント件数・位置の変更

**Settings** → **Secrets and variables** → **Actions** → **Variables** タブ

| Variable | 例 | 意味 |
|----------|-----|------|
| `EVENT_OFFSET` | `16` | 一覧の何件目から（指定 URL と同じ） |
| `EVENT_COUNT` | `6` | カード枚数 |

未設定時は offset=16、6件です。

---

## よくある質問

**Q. ADS の `origin` だけ push したら動く？**  
A. 動きません。必ず **GitHub** 側（`github` リモートなど）に `.github/workflows/` 付きで push してください。

**Q. 土曜以外に試したい**  
A. Actions から **Run workflow** でいつでも送信できます。

**Q. 生成された PNG を見たい**  
A. 手動実行後、ワークフロー実行ページ下部の **Artifacts** からダウンロードできます（7日間保持）。
