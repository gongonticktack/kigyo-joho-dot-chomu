# 企業情報どっとちょむ

転職活動のための企業研究ポータル。従業員5,000人以上のIT/コンサル系企業を中心に、事業内容・プレスリリース・求人・会社概要・業績・働き方指標・採用情報・技術スタック・面接対策メモ・公式リンクを表示する。

公開URL: https://kigyo-joho-dot-chomu.gongonticktack.workers.dev/

## データ
- Supabase (job_post) の `company_research_companies` / `company_research_press` / `company_research_jobs` テーブル
- テーブル作成は `schema.sql`、初期データ15社は `seed.sql` を Supabase SQL Editor で実行
- テーブル未作成時はフロントのフォールバックデータ（data.js、公式サイト調査済み実データ）で表示
- 日英切り替え対応（DB・フォールバックとも日英両方保持）

## デプロイ
```sh
npx wrangler deploy
```
