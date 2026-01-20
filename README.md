# EC Product Image Tool

ECショップ向けの商品ページ画像構成を最適化するAIツール。Gemini APIを使用して既存画像を分析し、CVR向上とブランディング強化のための最適な画像構成とプロンプトを生成します。

![EC Product Image Tool](https://via.placeholder.com/800x400/4F46E5/FFFFFF?text=EC+Product+Image+Tool)

## 機能

### ✅ 実装済み機能

- **APIキー管理**: 複数のGemini APIキーを登録・切り替え可能
- **画像アップロード**: ドラッグ&ドロップまたはクリックで複数画像をアップロード
- **画像分析**: Gemini 3を使用して既存デザインを自動分析
- **プロンプト生成**: CVR重視、ブランディング重視、バランス型の3パターンを自動生成
- **プロンプト編集**: Markdown形式で表示・編集・コピー・ダウンロード可能
- **プロジェクト履歴**: 過去のプロジェクトを保存・閲覧・再利用
- **テンプレート機能**: よく使う設定をテンプレートとして保存
- **コスト管理**: 月間使用量とコストをリアルタイムでトラッキング
- **一括/個別ダウンロード**: プロンプトと画像をZIPまたは個別にダウンロード
- **多言語対応**: 日本語・英語切り替え
- **ローカルストレージ暗号化**: APIキーと履歴を暗号化して安全に保存

### 🚧 今後の拡張機能案

- 画像生成機能の実装（nanobanana PRO統合）
- プレビュー・比較UI
- 個別再生成・パラメータ調整
- チーム共有機能

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local`ファイルを作成し、暗号化キーを設定してください：

```bash
# .env.local
NEXT_PUBLIC_ENCRYPTION_KEY=your-secret-encryption-key-change-this-in-production
```

**重要**: 本番環境では必ず強固な暗号化キーに変更してください。

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開きます。

## 使い方

### 1. APIキーの登録

1. トップページの「Settings」タブを開く
2. 「Add New API Key」をクリック
3. Gemini APIキーを入力（[Google AI Studio](https://aistudio.google.com/apikey)で取得）
4. ニックネーム（任意）と月間上限を設定
5. 「Add Key」をクリック

### 2. プロジェクトの作成

1. 「New Project」タブを開く
2. 商品概要を入力
3. 分析モデルを選択（Gemini 3 Pro または Flash）
4. 画像をアップロード（JPG/PNG）
5. 「Analyze & Generate Prompts」をクリック

### 3. プロンプトの確認・編集

- 3種類のプロンプト（CVR重視、ブランディング重視、バランス型）を確認
- 必要に応じて編集
- コピーまたはMarkdown形式でダウンロード

### 4. 履歴とテンプレート

- **History**: 過去のプロジェクトを確認・ダウンロード
- **Templates**: よく使う設定をテンプレートとして保存・再利用
- **Costs**: 月間使用量とコストを確認

### 5. Geminiでの使用

生成されたプロンプトをコピーして、[Google AI Studio](https://aistudio.google.com/)または[Gemini](https://gemini.google.com/)に貼り付けて画像生成を実行してください。

## 技術スタック

- **Frontend**: Next.js 14+ (App Router), React, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **State Management**: Zustand
- **AI**: Google Gemini API (Gemini 3 Pro/Flash, nanobanana PRO)
- **Markdown**: react-markdown
- **Encryption**: crypto-js (AES-256)
- **File Management**: JSZip

## ディレクトリ構成

```
ec-product-image-tool/
├── app/                    # Next.js App Router
│   ├── page.tsx           # メインページ
│   ├── layout.tsx         # レイアウト
│   └── globals.css        # グローバルスタイル
├── components/            # Reactコンポーネント
│   ├── ui/                # shadcn/ui コンポーネント
│   ├── APIKeyManager.tsx  # APIキー管理
│   ├── ImageUploader.tsx  # 画像アップロード
│   ├── ProjectWorkflow.tsx # プロジェクトワークフロー
│   ├── PromptDisplay.tsx  # プロンプト表示
│   ├── ProjectHistory.tsx # プロジェクト履歴
│   ├── TemplateManager.tsx # テンプレート管理
│   └── CostDashboard.tsx  # コスト管理
├── lib/                   # ユーティリティ
│   ├── gemini.ts         # Gemini API連携
│   ├── storage.ts        # ローカルストレージ暗号化
│   ├── i18n.ts           # 多言語対応
│   ├── download.ts       # ダウンロード機能
│   └── utils.ts          # 汎用ユーティリティ
├── store/                # 状態管理
│   └── useStore.ts       # Zustandストア
├── types/                # TypeScript型定義
│   └── index.ts
└── public/               # 静的ファイル
```

## Gemini API料金

### Gemini 3 (2026年1月時点)

| モデル | 入力 | 出力 |
|--------|------|------|
| Gemini 3 Pro | $2.00/1M tokens (200K以下)<br>$4.00/1M tokens (200K超) | $12.00/1M tokens (200K以下)<br>$18.00/1M tokens (200K超) |
| Gemini 3 Flash | $0.50/1M tokens | $3.00/1M tokens |
| nanobanana PRO<br>(Gemini 2.0 Flash Thinking) | $0.50/1M tokens | $3.00/1M tokens |

※ 推定コストは画像枚数とプロンプトの長さによって変動します

## セキュリティ

- APIキーはAES-256で暗号化してブラウザのローカルストレージに保存
- サーバーへのデータ送信なし（完全ローカル動作）
- 本番環境では`.env.local`の暗号化キーを必ず変更してください

## トラブルシューティング

### APIキーエラー

- Gemini APIキーが正しいか確認
- APIキーの利用上限に達していないか確認
- [Google AI Studio](https://aistudio.google.com/)でAPIキーの状態を確認

### 画像アップロードエラー

- ファイル形式がJPGまたはPNGか確認
- ファイルサイズが大きすぎないか確認（推奨: 10MB以下）

### キャッシュエラー

キャッシュの問題が発生した場合：

```bash
rm -rf .next node_modules/.cache
npm run dev
```

## ライセンス

MIT License

## 開発

```bash
# 開発サーバー起動
npm run dev

# ビルド
npm run build

# 本番サーバー起動
npm start

# Lintチェック
npm run lint
```

## 貢献

プルリクエストを歓迎します！バグ報告や機能リクエストはIssuesで受け付けています。

---

**🤖 Generated with Claude Code**
