/**
 * APIキー情報
 */
export interface APIKey {
  id: string;
  key: string;
  nickname?: string;
  monthlyLimit: number; // USD
  usedAmount: number; // USD
  resetDate: Date;
  createdAt: Date;
}

/**
 * 生成された画像
 */
export interface GeneratedImage {
  id: string;
  url: string;
  type: 'wireframe' | 'individual' | 'mockup';
  size: { width: number; height: number };
  prompt: string;
  createdAt: Date;
}

/**
 * 画像分析結果
 */
export interface AnalysisResult {
  designStyle: string;
  colorScheme: string[];
  lightingStyle: string;
  compositionStyle: string;
  backgroundStyle: string;
  moodAndAtmosphere: string;
  photographyTechnique: string;
  productDetails: string;
  visualHierarchy: string;
  missingElements: string[];
  recommendations: string[];
  consistencyGuidelines: string;
}

/**
 * プロンプトセット
 */
export interface PromptSet {
  cvrFocused: string;
  brandingFocused: string;
  balanced: string;
}

/**
 * プロジェクト履歴
 */
export interface ProjectHistory {
  id: string;
  createdAt: Date;
  productDescription: string;
  uploadedImages: string[]; // 参考画像（スタイル参照用）
  productImages?: string[]; // 商品単体の画像
  analysisResult: AnalysisResult | null;
  prompts: PromptSet | null;
  generatedImages: {
    wireframes: GeneratedImage[];
    individualImages: GeneratedImage[];
    mockup: GeneratedImage[];
  };
  apiKeyUsed: string;
  totalCost: number;
}

/**
 * テンプレート
 */
export interface Template {
  id: string;
  name: string;
  productDescription: string;
  imageSettings: {
    count: number;
    sizes: Array<{ width: number; height: number }>;
    style: string;
  };
  createdAt: Date;
}

/**
 * Gemini モデル種別
 */
export type GeminiModel = 'gemini-3-pro-preview' | 'gemini-3-flash-preview' | 'gemini-2.0-flash-exp';

/**
 * 生成パターン
 */
export type GenerationPattern = 'all-at-once' | 'step-by-step' | 'custom';

/**
 * プロンプトタイプ
 */
export type PromptType = 'cvr' | 'branding' | 'balanced';

/**
 * 画像生成設定
 */
export interface ImageGenerationSettings {
  count: number;
  sizes: Array<{ width: number; height: number }>;
  style: string;
  includeText: boolean;
}

/**
 * コスト見積もり
 */
export interface CostEstimate {
  analysisCost: number;
  promptGenerationCost: number;
  imageGenerationCost: number;
  totalCost: number;
}

/**
 * 使用量記録
 */
export interface UsageRecord {
  id: string;
  date: Date;
  operation: string;
  model: GeminiModel;
  cost: number;
  apiKeyId: string;
}
