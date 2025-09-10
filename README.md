# OpenRouter Chat (Next.js 15)

OpenRouter API を用いたプライバシー重視の AI チャットアプリです。API キー・設定・会話履歴はすべてブラウザのローカルに保存(Zustand + localStorage)し、サーバーへ送信しません。

## 主な機能

- テキスト/画像でのチャット、レスポンスのストリーミング表示、Markdownレンダリング
- 起動時に OpenRouter からモデル一覧を動的取得（free/有料の分類、簡易バランス選定）
- モデル選択（上部に固定）、テキスト入力（下部メニュー直上に固定）
- 設定: OpenRouter API キー、Temperature/Top-p、プライバシー制御（free モデルは自動で拒否）
- 履歴のローカル保存・全削除・エクスポート
- スマホ最適化（Safe Area 対応 / 固定ヘッダー・フッター・入力欄）

## セットアップ

前提: Node.js 18+ 推奨

1. 依存関係のインストール: `npm i`
2. 開発サーバー起動: `npm run dev`
3. ブラウザで `http://localhost:3000` を開く
4. 画面下のメニューから「設定」に移動し、OpenRouter API キーを入力

## 環境変数

デプロイ時に絶対URLで OG/Twitter 画像を配信するため、以下を設定してください。

- `NEXT_PUBLIC_SITE_URL=https://your-domain.example`

`.env.example` を参考に `.env` を作成してください。

## スクリプト

- `npm run dev` — 開発サーバー起動
- `npm run build` — 本番ビルド（型チェック込み）
- `npm run start` — 本番サーバー起動
- `npm run lint` — Lint 実行
- `npm run typecheck` — 型チェックのみ実行

## デプロイ

- Vercel を想定。環境変数 `NEXT_PUBLIC_SITE_URL` を設定してデプロイしてください。
- 共有用プレビュー/アイコンは `public/chatcx.png` を使用しています（`/favicon` 相当, OpenGraph/Twitter Card 画像）。

## ディレクトリ構成（抜粋）

- `src/app` — App Router ルート、`/chat`, `/settings`, `/guide`
- `src/store` — Zustand ストア（settings, chat）
- `src/lib` — OpenRouter クライアント、モデル選定、ユーティリティ
- `public/chatcx.png` — サイトアイコン兼OG画像

## 注意事項

- Vision入力は OpenAI 形式（`image_url`）で送信します。モデルによって挙動が異なる場合があります。
- ブラウザ拡張が DOM に属性を付与する場合、Hydration 警告が出ることがあります。本プロジェクトでは抑制済みです。
