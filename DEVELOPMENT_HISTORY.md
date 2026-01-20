# 開発履歴 - EC Product Image Tool

## プロジェクト概要

ECショップ向けの商品ページ画像構成を最適化するAIツール。Gemini APIを使用して既存画像を分析し、CVR向上とブランディング強化のための最適な画像生成プロンプトを作成します。

## 開発経緯

### 初期要件定義（2026年1月20日）

**最初の要望**
- Gemini (nanobanana/NotebookLM) を使ってECショップの商品ページの画像構成を考えるツール
- 精度の高いプロンプト出力をゴールとする

**要件定義プロセス**
- 41問の質疑応答を通じて詳細な要件を確定
- 当初はプロンプト生成のみの予定だったが、途中でAPIベースに変更
- 最終的にプロンプト生成 + 画像生成の両方をサポートする設計に

**確定した主要機能**
1. 画像分析（Gemini 3 Pro/Flash）
2. プロンプト生成（Markdown形式、3パターン）
3. APIキー管理（暗号化）
4. プロジェクト履歴管理
5. テンプレート機能
6. コスト管理
7. 多言語対応（日本語/英語）

## 実装フェーズ

### Phase 1: 基本構造の構築

**技術スタック**
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Zustand (状態管理)
- Google Gemini API
- crypto-js (暗号化)
- JSZip (ファイル管理)

**初期実装**
- プロジェクト構造の作成
- 基本的なUIコンポーネント
- APIキー管理システム
- ローカルストレージ暗号化

### Phase 2: 主要問題の解決

#### 問題1: ファイル配置エラー
**症状**: コンポーネントが親ディレクトリに作成される
```
/Users/johnstakickm1pro/components/ ❌
/Users/johnstakickm1pro/ec-product-image-tool/components/ ✅
```

**解決策**:
```bash
cp -r ../components/* components/
```
正しいディレクトリにファイルをコピー

#### 問題2: UIが表示されない
**症状**: ブラウザでNext.jsのデフォルトページのみ表示

**原因**:
- `app/page.tsx`が正しく更新されていない
- キャッシュの問題

**解決策**:
```bash
rm -rf .next node_modules/.cache
npm run dev
```

#### 問題3: APIキー入力が1文字しか入らない
**症状**: API Key入力フィールドに1文字しか入力できない

**解決策**:
```tsx
// components/APIKeyManager.tsx
<Input
  type="text"  // password → text に変更
  autoComplete="off"  // 追加
  className="w-full"  // 追加
/>
```

### Phase 3: 多言語対応の実装

**問題**: 言語切り替えが機能しない

**原因**:
- ストアの初期化時に言語設定を読み込んでいない
- コンポーネントで翻訳関数を使用していない

**解決策**:
```typescript
// store/useStore.ts
language: typeof window !== 'undefined'
  ? (getEncryptedItem<'ja' | 'en'>('language') || 'ja')
  : 'ja',
```

各コンポーネントに翻訳フックを追加：
- app/page.tsx
- ProjectWorkflow.tsx
- ImageUploader.tsx
- CostDashboard.tsx
- TemplateManager.tsx
- ProjectHistory.tsx

### Phase 4: Gemini APIモデル名の修正

**問題1**: `gemini-3-pro` と `gemini-3-flash` が存在しない（404エラー）

**解決策**: 正しいモデル名に修正
```typescript
// types/index.ts
export type GeminiModel =
  | 'gemini-1.5-pro'
  | 'gemini-1.5-flash'
  | 'gemini-2.0-flash-exp';
```

**問題2**: ユーザーがGemini 3.0を使いたい

**調査結果**: Gemini 3のプレビュー版が利用可能

**最終修正**:
```typescript
export type GeminiModel =
  | 'gemini-3-pro-preview'
  | 'gemini-3-flash-preview'
  | 'gemini-2.0-flash-exp';
```

**価格設定**:
- Gemini 3 Pro Preview: $2.00/1M入力、$12.00/1M出力（無料枠なし）
- Gemini 3 Flash Preview: $0.50/1M入力、$3.00/1M出力（無料枠あり）
- Gemini 2.0 Flash Exp: 無料（実験期間中）

### Phase 5: プロンプト生成の大幅改善

**要望**:
1. 参考画像の雰囲気が全く反映されていない
2. 画像全体に関連性を持たせたい
3. 商品画像データを別で取り込みたい

#### 改善1: 画像分析の詳細化

**従来** (4項目):
- デザインスタイル
- カラースキーム
- 不足要素
- 推奨事項

**改善後** (12項目):
```typescript
interface AnalysisResult {
  designStyle: string;           // 詳細な説明
  colorScheme: string[];          // 色コード + 使用方法
  lightingStyle: string;          // 照明の特徴
  compositionStyle: string;       // 構図の特徴
  backgroundStyle: string;        // 背景の詳細
  moodAndAtmosphere: string;      // ムード・雰囲気
  photographyTechnique: string;   // 撮影技法
  productDetails: string;         // 商品の詳細
  visualHierarchy: string;        // 視覚的階層
  missingElements: string[];      // 不足要素
  recommendations: string[];      // 推奨事項
  consistencyGuidelines: string;  // 統一感のガイドライン
}
```

#### 改善2: 2種類の画像アップロード

**設計変更**:
```typescript
interface ProjectHistory {
  uploadedImages: string[];   // 参考画像（スタイル参照用）
  productImages?: string[];   // 商品単体の画像
}
```

**UI改善**:
```
┌─────────────────────┬─────────────────────┐
│ 参考画像（スタイル）   │ 商品画像（単体）      │
├─────────────────────┼─────────────────────┤
│ 既存ページ、競合他社  │ 白背景の商品写真     │
│ デザイン参考         │ 形状・色・素材を抽出  │
└─────────────────────┴─────────────────────┘
```

**分析ロジック**:
```typescript
// 参考画像: ビジュアルスタイルを分析
// 商品画像: 商品の詳細な特徴を抽出
const analysis = await analyzeImages(
  apiKey,
  referenceImages,
  productDescription,
  model,
  productImages  // オプション
);
```

#### 改善3: プロンプト構造の刷新

**新しいプロンプトフォーマット**:
```markdown
### 画像1: [画像の目的・タイトル]
**用途**: [メイン画像/ディテール等]
**サイズ**: 1200x1200px
**構図**: [具体的な構図の指示]
**ライティング**: [照明の詳細]
**背景**: [背景の詳細]
**商品配置**: [配置の詳細]
**カラーグレーディング**: [色調の指示]
**品質基準**: プロフェッショナル商品写真、8K解像度

**Imagen 3プロンプト**:
```
Professional product photography of [商品],
[構図], [ライティング], [背景],
studio quality, 8K resolution, ultra-detailed...
```
---
```

**特徴**:
- 画像1枚ずつ独立したプロンプト
- 直接画像生成AIに入力可能
- 一流企業レベルの品質基準（Apple、Nike、Muji等）
- 再現性の高い詳細な指示

### Phase 6: UI/UXの改善

#### 改善1: プロンプト表示のアコーディオン化

**問題**: 画像ごとに分割されたプロンプトがUIで区別されていない

**解決策**: Accordionコンポーネントの導入
```bash
npx shadcn@latest add accordion -y
```

**実装**:
```tsx
<Accordion type="multiple">
  {splitPrompts.map((imagePrompt, index) => (
    <AccordionItem value={`image-${index}`}>
      <AccordionTrigger>
        {imagePrompt.title}
        <Button onClick={() => copyPrompt()}>
          Copy Prompt
        </Button>
      </AccordionTrigger>
      <AccordionContent>
        <ReactMarkdown>{imagePrompt.content}</ReactMarkdown>
      </AccordionContent>
    </AccordionItem>
  ))}
</Accordion>
```

**機能**:
- 画像ごとに折りたたみ可能
- 各画像に個別コピーボタン
- Imagen 3プロンプト部分のみを自動抽出してコピー

#### 改善2: 不要機能の削除

**削除内容**:
- Generation Pattern選択（未実装で不要）
  - All at Once
  - Step by Step
  - Custom

**理由**: プロンプト生成までがツールの役割。実際の画像生成は外部サービス（Imagen 3等）で実施

### Phase 7: エラーハンドリングとメッセージ改善

**改善内容**:
```typescript
// エラーメッセージの多言語対応
if (!selectedApiKey) {
  setError(language === 'ja'
    ? 'SettingsタブでAPIキーを選択してください'
    : 'Please select an API key in Settings');
}

// API制限エラーの簡潔化
if (errorMessage.includes('quota') || errorMessage.includes('429')) {
  errorMessage = language === 'ja'
    ? 'APIの利用制限に達しました。Gemini 3 Flashモデルを使用するか、有料プランにアップグレードしてください。'
    : 'API quota exceeded. Please use Gemini 3 Flash model or upgrade to a paid plan.';
}
```

## 実装された全機能

### 1. APIキー管理
- 複数のGemini APIキーを登録・切り替え
- AES-256暗号化でローカルストレージに保存
- 月間上限設定とリアルタイム使用量トラッキング
- 自動リセット日管理

### 2. 画像アップロード
- **参考画像**: デザインスタイル、照明、構図の参照
- **商品画像**: 商品の形状、色、素材の抽出
- ドラッグ&ドロップ対応
- JPG/PNG対応
- プレビュー機能

### 3. 詳細画像分析（12項目）
- デザインスタイル（詳細な説明）
- カラースキーム（色コード + 使用方法）
- 照明スタイル
- 構図スタイル
- 背景スタイル
- ムード・雰囲気
- 撮影技法
- 商品の詳細
- 視覚的階層
- 不足要素
- 推奨事項
- 全画像の統一感ガイドライン

### 4. プロンプト生成
- **3種類のプロンプト**:
  - CVR重視（Apple、Nike、Muji レベル）
  - ブランディング重視（Vogue、Kinfolk レベル）
  - バランス型（Amazon、ZARA、Uniqlo レベル）
- 画像1枚ずつ独立したプロンプト
- Imagen 3で直接使用可能
- Markdown形式で編集・コピー・ダウンロード可能

### 5. プロンプト表示
- アコーディオン形式で画像ごとに表示
- 各画像に個別コピーボタン
- Imagen 3プロンプト部分のみを自動抽出
- 全体コピー・ダウンロード機能

### 6. 画像生成設定
- 生成枚数（1〜20枚）
- 画像サイズ（800px〜2048px）
- プロンプトに自動反映

### 7. プロジェクト履歴
- 過去のプロジェクトを保存（最新50件）
- プロンプトと画像のダウンロード
- プロジェクト削除機能

### 8. テンプレート管理
- よく使う設定をテンプレートとして保存
- テンプレートから新規プロジェクトを作成
- カスタムテンプレート作成

### 9. コスト管理
- 月間使用量とコストのリアルタイムトラッキング
- 分析回数、プロンプト生成回数、画像生成回数の表示
- APIキーごとの使用量と上限の可視化
- 使用履歴の詳細表示

### 10. 多言語対応
- 日本語/英語の切り替え
- 全UIコンポーネントに対応
- ローカルストレージに設定保存

## トラブルシューティング記録

### 問題: API利用制限
**症状**: 処理が完了しない

**原因**: Gemini 3 Flash無料枠の1日20リクエスト制限

**解決策**:
1. 明日まで待つ（UTC-8でリセット）
2. 有料プランにアップグレード
3. 別のAPIキーを使用
4. Gemini 2.0 Flash (Experimental)を試す

### 問題: キャッシュエラー
**解決策**:
```bash
rm -rf .next node_modules/.cache
npm run dev
```

## 技術的な課題と解決

### 1. 画像のBase64エンコーディング
```typescript
const imageParts = images.map((base64) => ({
  inlineData: {
    data: base64.split(',')[1],  // data:image/png;base64, を除去
    mimeType: base64.startsWith('data:image/png')
      ? 'image/png'
      : 'image/jpeg',
  },
}));
```

### 2. プロンプトの自動分割
```typescript
const splitPrompts = useMemo(() => {
  const lines = currentPrompt.split('\n');
  const imageMatch = line.match(/^###\s*画像\s*(\d+):\s*(.+)/);
  // 画像セクションを検出して分割
}, [currentPrompt]);
```

### 3. Imagen 3プロンプトの抽出
```typescript
const imagenMatch = imagePrompt.content.match(/```\n([\s\S]*?)\n```/);
const textToCopy = imagenMatch ? imagenMatch[1] : imagePrompt.content;
```

## セキュリティ対策

1. **APIキーの暗号化**
   - AES-256暗号化
   - ブラウザのlocalStorageに保存
   - サーバーへのデータ送信なし

2. **環境変数**
   ```bash
   NEXT_PUBLIC_ENCRYPTION_KEY=your-secret-key
   ```
   本番環境では必ず強固なキーに変更

3. **完全ローカル動作**
   - すべての処理がクライアント側で完結
   - プライバシー保護

## 今後の拡張機能案

### 実装予定
1. 画像生成機能の統合（Imagen 3 API）
2. プレビュー・比較UI
3. 個別再生成・パラメータ調整
4. チーム共有機能

### 検討中
1. バッチ処理（複数商品の一括処理）
2. A/Bテスト機能
3. AIによるCVR予測
4. プロンプトのバージョン管理

## プロジェクト統計

- **開発期間**: 2026年1月20日
- **ファイル数**: 32ファイル
- **総行数**: 6,808行
- **コンポーネント数**: 19個
- **主要機能**: 10個

## リソース

- **リポジトリ**: https://github.com/haisai55haisai-lab/ec-product-image-tool
- **Google AI Studio**: https://aistudio.google.com/
- **Gemini API**: https://ai.google.dev/gemini-api/docs

## ライセンス

MIT License

---

**🤖 Generated with Claude Code**

最終更新: 2026年1月20日
