import { GoogleGenerativeAI } from '@google/generative-ai';
import { AnalysisResult, GeminiModel, PromptSet } from '@/types';

/**
 * Gemini APIクライアントを初期化
 */
export function initializeGemini(apiKey: string) {
  return new GoogleGenerativeAI(apiKey);
}

/**
 * 画像を分析してデザイン特徴を抽出
 */
export async function analyzeImages(
  apiKey: string,
  referenceImages: string[],
  productDescription: string,
  model: GeminiModel = 'gemini-3-flash-preview',
  productImages?: string[]
): Promise<AnalysisResult> {
  const genAI = initializeGemini(apiKey);
  const geminiModel = genAI.getGenerativeModel({ model });

  // Base64画像をGemini形式に変換
  const referenceImageParts = referenceImages.map((base64) => ({
    inlineData: {
      data: base64.split(',')[1],
      mimeType: base64.startsWith('data:image/png') ? 'image/png' : 'image/jpeg',
    },
  }));

  const productImageParts = productImages?.map((base64) => ({
    inlineData: {
      data: base64.split(',')[1],
      mimeType: base64.startsWith('data:image/png') ? 'image/png' : 'image/jpeg',
    },
  })) || [];

  const productImageSection = productImages && productImages.length > 0
    ? `
【商品単体の画像】
以下は商品単体の画像です。商品の形状、色、素材、質感、サイズ感などを詳細に分析し、productDetailsに含めてください。
この商品の特徴を、新しい画像でも正確に再現できるよう具体的に記述してください。
`
    : '';

  const prompt = `
あなたはECサイトの商品ページデザインの専門家です。

【参考画像（スタイル参照用）】
以下は、デザインスタイル、照明、構図、雰囲気の参考となる画像です。
これらの画像からビジュアルスタイルを詳細に分析してください。

${productImageSection}

商品概要:
${productDescription}

分析項目（画像から詳細に抽出してください）:
1. designStyle: 全体的なデザインの雰囲気を詳細に（例: "ミニマリストで温かみのある北欧スタイル、木目調の背景に柔らかい自然光"）
2. colorScheme: 使用されている主要な色とその使用方法（配列形式、例: ["#F5F5DC ベージュ背景", "#8B4513 木目のアクセント", "#FFFFFF 商品ハイライト"]）
3. lightingStyle: 照明の特徴（例: "柔らかい自然光、サイドからのディフューズドライト、影は薄く暖かいトーン"）
4. compositionStyle: 構図の特徴（例: "センター配置、俯瞰アングル、余白を多く取ったミニマル構図"）
5. backgroundStyle: 背景の詳細な説明（例: "白木のテーブル、リネンの布、ぼかした観葉植物"）
6. moodAndAtmosphere: 全体の雰囲気と感情（例: "穏やかで心地よい、朝の光のような温かさ、日常に溶け込む親しみやすさ"）
7. photographyTechnique: 撮影技法の特徴（例: "浅い被写界深度、f/2.8、ソフトフォーカス、自然なカラーグレーディング"）
8. productDetails: 商品の視覚的特徴（形状、素材、質感、サイズ感など）を詳細に
9. visualHierarchy: 視覚的な優先順位と構成要素の配置
10. missingElements: ECサイトとして必要だが不足している画像要素（配列形式）
11. recommendations: CVR向上とブランディング強化のための具体的な提案（配列形式）
12. consistencyGuidelines: 全画像に統一感を持たせるための指針（照明、色調、構図、スタイルの統一方法）

JSON形式(このフォーマット厳守):
{
  "designStyle": "string (詳細な説明)",
  "colorScheme": ["string (色コード + 使用方法)"],
  "lightingStyle": "string (詳細な照明の説明)",
  "compositionStyle": "string (詳細な構図の説明)",
  "backgroundStyle": "string (詳細な背景の説明)",
  "moodAndAtmosphere": "string (雰囲気と感情の詳細)",
  "photographyTechnique": "string (撮影技法の詳細)",
  "productDetails": "string (商品の詳細な視覚的特徴)",
  "visualHierarchy": "string (視覚的優先順位)",
  "missingElements": ["string"],
  "recommendations": ["string"],
  "consistencyGuidelines": "string (全画像の統一感を保つための詳細な指針)"
}

重要: 画像から読み取れる全ての視覚的要素を詳細に抽出し、それらを新しい画像でも再現できるよう具体的に記述してください。
`;

  const allImageParts = [...referenceImageParts, ...productImageParts];
  const result = await geminiModel.generateContent([prompt, ...allImageParts]);
  const response = await result.response;
  const text = response.text();

  // JSONを抽出
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse analysis result');
  }

  return JSON.parse(jsonMatch[0]) as AnalysisResult;
}

/**
 * プロンプトを生成(CVR、ブランディング、バランス型)
 */
export async function generatePrompts(
  apiKey: string,
  productDescription: string,
  analysisResult: AnalysisResult,
  model: GeminiModel = 'gemini-3-flash-preview',
  imageSettings?: { count: number; width: number; height: number }
): Promise<PromptSet> {
  const genAI = initializeGemini(apiKey);
  const geminiModel = genAI.getGenerativeModel({ model });

  const imageSettingsText = imageSettings
    ? `
画像生成設定:
- 生成枚数: ${imageSettings.count}枚
- 画像サイズ: ${imageSettings.width}x${imageSettings.height}px
`
    : '';

  const baseContext = `
商品概要:
${productDescription}

【詳細分析結果】既存画像から抽出された視覚的特徴：

■ デザインスタイル
${analysisResult.designStyle}

■ カラースキーム
${analysisResult.colorScheme.join('\n')}

■ 照明スタイル
${analysisResult.lightingStyle}

■ 構図スタイル
${analysisResult.compositionStyle}

■ 背景スタイル
${analysisResult.backgroundStyle}

■ ムード・雰囲気
${analysisResult.moodAndAtmosphere}

■ 撮影技法
${analysisResult.photographyTechnique}

■ 商品の詳細
${analysisResult.productDetails}

■ 視覚的階層
${analysisResult.visualHierarchy}

■ 統一感のためのガイドライン
${analysisResult.consistencyGuidelines}

■ 不足要素
${analysisResult.missingElements.join(', ')}

■ 推奨事項
${analysisResult.recommendations.join(', ')}

${imageSettingsText}

【重要】
上記の分析結果を必ず反映し、全ての生成画像に統一感を持たせてください。
特に照明、色調、構図、雰囲気は既存画像のスタイルを忠実に再現し、商品の詳細な視覚的特徴も正確に含めてください。
`;

  // CVR重視プロンプト
  const cvrPrompt = `
${baseContext}

あなたはECサイトのCVR最適化専門家であり、一流企業（Apple、Nike、Muji等）レベルの商品ページ画像を設計します。

上記の商品と分析結果をもとに、コンバージョン率を最大化するための商品ページ画像を、**1枚ずつ個別に生成できる**プロンプトセットを、Markdown形式で作成してください。

## 出力形式

各画像について、以下の形式で詳細なプロンプトを作成してください：

### 画像1: [画像の目的・タイトル]
**用途**: [メイン画像/ディテール/使用シーン等]
**サイズ**: ${imageSettings?.width || 1200}x${imageSettings?.height || 1200}px
**構図**: [具体的な構図の指示]
**ライティング**: [照明の種類、方向、雰囲気]
**背景**: [背景の詳細な説明]
**商品配置**: [商品の角度、位置、サイズ]
**カラーグレーディング**: [色調、トーン、彩度の指示]
**品質基準**: プロフェッショナル商品写真、8K解像度、スタジオ品質

**Imagen 3プロンプト**:
\`\`\`
[ここに画像生成AIに直接入力できる、完全に独立した1つの詳細なプロンプトを英語で記述]
Professional product photography of [商品], [構図], [ライティング], [背景], studio quality, 8K resolution, ultra-detailed, sharp focus, professional color grading, [カラースキーム], e-commerce product shot, high-end commercial photography
\`\`\`

---

## 要求事項
- ${imageSettings?.count || 5}枚の画像を生成
- 各プロンプトは**完全に独立**しており、1枚ずつ画像生成AIに入力可能
- Apple、Nike、Muji等の一流企業の商品ページレベルの品質
- 再現性の高い、具体的で詳細な指示
- CVR最大化のための要素（信頼性、品質感、使用イメージ）を含む
- プロフェッショナルな撮影技術の指示（照明、構図、カラーグレーディング）
- 画像の種類: メイン画像、ディテールショット、使用シーン、サイズ比較、機能説明等

各プロンプトを作成してください。
`;

  // ブランディング重視プロンプト
  const brandingPrompt = `
${baseContext}

あなたはブランディング戦略の専門家であり、Vogue、Kinfolk、Cereal等の一流メディアレベルのビジュアルを設計します。

上記の商品と分析結果をもとに、ブランドイメージを最大化するための商品ページ画像を、**1枚ずつ個別に生成できる**プロンプトセットを、Markdown形式で作成してください。

## 出力形式

各画像について、以下の形式で詳細なプロンプトを作成してください：

### 画像1: [画像の目的・タイトル]
**用途**: [ブランドヒーロー画像/ライフスタイルショット/世界観表現等]
**サイズ**: ${imageSettings?.width || 1200}x${imageSettings?.height || 1200}px
**ムード**: [具体的な雰囲気・感情]
**構図**: [アート性の高い構図の指示]
**ライティング**: [自然光/ムーディー/ドラマティック等]
**背景・環境**: [ライフスタイルシーン、空間デザイン]
**スタイリング**: [小物、素材、配色]
**カラーパレット**: [ブランドカラー、トーン、彩度]
**品質基準**: 雑誌掲載品質、アート性、ブランドストーリー性

**Imagen 3プロンプト**:
\`\`\`
[ここに画像生成AIに直接入力できる、完全に独立した1つの詳細なプロンプトを英語で記述]
Editorial lifestyle photography of [商品], [ムード], [環境], [構図], natural lighting, artistic composition, brand storytelling, magazine quality, cinematic, [カラーパレット], sophisticated styling, high-end brand aesthetic, emotional connection
\`\`\`

---

## 要求事項
- ${imageSettings?.count || 5}枚の画像を生成
- 各プロンプトは**完全に独立**しており、1枚ずつ画像生成AIに入力可能
- Vogue、Kinfolk等の一流メディアレベルの品質
- ブランドの世界観とストーリーを伝える
- 感情的なつながりを生み出すビジュアル
- アート性とデザイン性の高い構図
- ライフスタイル提案を含む使用シーン
- 画像の種類: ヒーロー画像、ライフスタイルシーン、ディテール（アート性重視）、ブランドストーリー等

各プロンプトを作成してください。
`;

  // バランス型プロンプト
  const balancedPrompt = `
${baseContext}

あなたはECサイトデザインの総合コンサルタントであり、Amazon、ZARA、Uniqlo等の成功企業レベルのバランスの取れたビジュアルを設計します。

上記の商品と分析結果をもとに、CVRとブランディングのバランスを取った商品ページ画像を、**1枚ずつ個別に生成できる**プロンプトセットを、Markdown形式で作成してください。

## 出力形式

各画像について、以下の形式で詳細なプロンプトを作成してください：

### 画像1: [画像の目的・タイトル]
**用途**: [メイン/情報提供/ライフスタイル等]
**サイズ**: ${imageSettings?.width || 1200}x${imageSettings?.height || 1200}px
**目的**: [信頼性+魅力/情報+感情等のバランス]
**構図**: [明瞭性とデザイン性のバランス]
**ライティング**: [クリーンかつムーディー]
**背景**: [シンプルながらストーリー性のある]
**情報要素**: [必要な情報の視覚化]
**感情要素**: [ブランド体験の表現]
**品質基準**: 商業写真の最高品質、情報性とデザイン性の両立

**Imagen 3プロンプト**:
\`\`\`
[ここに画像生成AIに直接入力できる、完全に独立した1つの詳細なプロンプトを英語で記述]
Premium e-commerce product photography of [商品], [構図], balanced composition, clean professional lighting, [背景], informative yet beautiful, commercial quality, 8K resolution, [カラースキーム], trust and aspiration, lifestyle context, product clarity, brand appeal
\`\`\`

---

## 要求事項
- ${imageSettings?.count || 5}枚の画像を生成
- 各プロンプトは**完全に独立**しており、1枚ずつ画像生成AIに入力可能
- Amazon、ZARA、Uniqlo等の成功企業レベルの品質
- CVR（転換率）とブランディングの最適バランス
- 情報の明瞭性と視覚的魅力の両立
- 信頼性と憧れの両方を喚起
- 実用性とデザイン性のハーモニー
- 画像の種類: クリーンなメイン画像、情報的ディテール、ライフスタイル使用シーン、比較・説明画像等

各プロンプトを作成してください。
`;

  // 3つのプロンプトを並列生成
  const [cvrResult, brandingResult, balancedResult] = await Promise.all([
    geminiModel.generateContent(cvrPrompt),
    geminiModel.generateContent(brandingPrompt),
    geminiModel.generateContent(balancedPrompt),
  ]);

  return {
    cvrFocused: (await cvrResult.response).text(),
    brandingFocused: (await brandingResult.response).text(),
    balanced: (await balancedResult.response).text(),
  };
}

/**
 * 画像を生成(nanobanana PRO使用)
 */
export async function generateImage(
  apiKey: string,
  prompt: string
): Promise<string> {
  const genAI = initializeGemini(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

  const result = await model.generateContent(prompt);
  const response = await result.response;

  // 画像生成の実装はGemini APIの仕様に依存
  // 現在のGemini APIは画像生成を直接サポートしていない可能性があるため、
  // Imagen統合またはプロンプトのみを返す
  return response.text();
}

/**
 * コストを見積もる
 */
export function estimateCost(
  model: GeminiModel,
  imageCount: number,
  promptCount: number = 3
): number {
  // Gemini 3の価格(2026年1月時点)
  const pricing: Record<GeminiModel, { input: number; output: number }> = {
    'gemini-3-pro-preview': { input: 2.0, output: 12.0 }, // per 1M tokens (under 200K), 4.0/18.0 (over 200K)
    'gemini-3-flash-preview': { input: 0.5, output: 3.0 }, // per 1M tokens (free tier available)
    'gemini-2.0-flash-exp': { input: 0.0, output: 0.0 }, // Free during experimental phase
  };

  const modelPrice = pricing[model];

  // 簡易計算: 1プロンプト = 約500トークン、1画像分析 = 約1000トークン
  const analysisCost = (1000 / 1_000_000) * modelPrice.input * imageCount;
  const promptCost = (2000 / 1_000_000) * modelPrice.output * promptCount;
  const imageCost = (5000 / 1_000_000) * modelPrice.output * imageCount;

  return analysisCost + promptCost + imageCost;
}
