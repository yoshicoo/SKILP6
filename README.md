# SKILP - スキル可視化Webアプリケーション

株式会社SHIFT従業員のスキル・経験を包括的に可視化するWebアプリケーション

## 概要

SKILPは、従業員の履歴書・職務経歴書をアップロードし、AIによる詳細なヒアリングを通じて、入社前後の全経験を統合した包括的CV（Comprehensive CV）を生成するシステムです。

## 主な機能

- **認証機能**: ID・パスワードによるログイン認証
- **ファイルアップロード**: PDF/Word形式の履歴書・職務経歴書に対応
- **AI解析**: OpenAI APIによる文書解析
- **AIヒアリング**: 一問一答形式での詳細情報収集
- **CV生成**: 包括的な履歴書の自動生成
- **スキル可視化**: レーダーチャート、星評価による視覚的表現
- **キャリアアドバイス**: 現状分析と将来の提案

## 技術スタック

- **フロントエンド**: Next.js 14 (App Router)
- **スタイリング**: Tailwind CSS
- **UIコンポーネント**: shadcn/ui (Radix UI)
- **認証**: iron-session
- **AI**: OpenAI GPT-3.5-turbo
- **ファイル解析**: mammoth (Word), pdf-parse (PDF)
- **チャート**: recharts
- **デプロイ**: Vercel対応

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local`ファイルを作成し、以下の環境変数を設定：

```env
# OpenAI API
OPENAI_API_KEY=your_openai_api_key_here

# Authentication
AUTH_USER_ID=test@shiftinc.jp
AUTH_PASSWORD=p@ssword

# Session Secret (32文字以上)
SESSION_SECRET=your_session_secret_here_at_least_32_characters_long

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 でアプリケーションにアクセス

## 使用方法

1. **ログイン**: 設定されたID・パスワードでログイン
2. **注意事項確認**: 途中保存機能がないことを確認
3. **ファイルアップロード**: 履歴書・職務経歴書をアップロード
4. **AIヒアリング**: 一問一答形式で質問に回答
5. **結果確認**: 生成されたCVとキャリアアドバイスを確認

## プロジェクト構造

```
skilp/
├── app/                    # Next.js App Routerページ
│   ├── api/               # APIルート
│   ├── dashboard/         # ダッシュボード
│   ├── interview/         # ヒアリングセッション
│   ├── login/            # ログインページ
│   ├── result/           # 結果表示ページ
│   └── upload/           # ファイルアップロード
├── components/            # Reactコンポーネント
│   └── ui/               # UIコンポーネント
├── lib/                   # ユーティリティ関数
│   ├── file-parser.ts    # ファイル解析
│   ├── openai.ts         # OpenAI API連携
│   ├── security.ts       # セキュリティ機能
│   └── session.ts        # セッション管理
├── public/               # 静的ファイル
├── styles/               # スタイルシート
└── types/                # TypeScript型定義
```

## セキュリティ対策

- セッションベース認証
- ファイルの自動削除機能
- 環境変数による機密情報の管理
- ファイルタイプ・サイズの検証
- XSS対策

## 注意事項

- 途中保存機能はありません
- ブラウザを閉じるとセッションが失われます
- OpenAI APIの利用制限に注意
- PC専用（モバイル非対応）

## Vercelへのデプロイ

### 1. Vercelにプロジェクトをインポート
1. [Vercel](https://vercel.com)にログイン
2. "New Project"をクリック
3. GitHubリポジトリを選択してインポート

### 2. 環境変数の設定
Vercelのプロジェクト設定で以下の環境変数を設定：

```
OPENAI_API_KEY=your_openai_api_key_here
AUTH_USER_ID=test@shiftinc.jp
AUTH_PASSWORD=p@ssword
SESSION_SECRET=your_32_character_secret_key_here
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### 3. デプロイ
- 自動的にビルド・デプロイが開始されます
- ビルドコマンド: `npm run build`
- インストールコマンド: `npm install --legacy-peer-deps`

## トラブルシューティング

### PDF解析について
現在の実装では、PDFファイルの完全なテキスト抽出に制限があります。
より高度なPDF解析が必要な場合は、以下の対応を検討してください：
- Cloud APIサービスの利用（Google Cloud Vision API等）
- サーバーサイドでのpdf.jsの実装
- 専用のPDF処理サービスの構築

## ライセンス

Private

## 開発者

株式会社SHIFT