'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ImageUploader } from '@/components/ImageUploader';
import { PromptDisplay } from '@/components/PromptDisplay';
import { analyzeImages, generatePrompts, estimateCost } from '@/lib/gemini';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';
import { GeminiModel, GenerationPattern } from '@/types';
import { useTranslation } from '@/lib/i18n';

type WorkflowStep = 'input' | 'analyzing' | 'prompts' | 'generating' | 'results';

export function ProjectWorkflow() {
  const {
    currentProject,
    setProductDescription,
    setAnalysisResult,
    setPrompts,
    selectedModel,
    setSelectedModel,
    generationPattern,
    setGenerationPattern,
    apiKeys,
    selectedApiKeyId,
    language,
  } = useStore();

  const t = useTranslation(language);

  const [step, setStep] = useState<WorkflowStep>('input');
  const [productDescription, setLocalProductDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [imageCount, setImageCount] = useState(5);
  const [imageWidth, setImageWidth] = useState(1200);
  const [imageHeight, setImageHeight] = useState(1200);

  const selectedApiKey = apiKeys.find((key) => key.id === selectedApiKeyId);

  const handleAnalyze = async () => {
    if (!selectedApiKey) {
      setError(language === 'ja' ? 'SettingsタブでAPIキーを選択してください' : 'Please select an API key in Settings');
      return;
    }

    if (!productDescription) {
      setError(language === 'ja' ? '商品説明を入力してください' : 'Please enter product description');
      return;
    }

    const hasReferenceImages = currentProject?.uploadedImages && currentProject.uploadedImages.length > 0;
    const hasProductImages = currentProject?.productImages && currentProject.productImages.length > 0;

    if (!hasReferenceImages && !hasProductImages) {
      setError(language === 'ja' ? '参考画像または商品画像を少なくとも1枚アップロードしてください' : 'Please upload at least one reference or product image');
      return;
    }

    setError(null);
    setStep('analyzing');
    setProductDescription(productDescription);

    try {
      // コスト見積もり
      const cost = estimateCost(
        selectedModel,
        currentProject.uploadedImages.length,
        3
      );
      setEstimatedCost(cost);

      // 画像分析
      const referenceImages = currentProject.uploadedImages || [];
      const productImgs = currentProject.productImages || [];

      const analysis = await analyzeImages(
        selectedApiKey.key,
        referenceImages.length > 0 ? referenceImages : productImgs,
        productDescription,
        selectedModel,
        productImgs.length > 0 ? productImgs : undefined
      );
      setAnalysisResult(analysis);

      // プロンプト生成
      const prompts = await generatePrompts(
        selectedApiKey.key,
        productDescription,
        analysis,
        selectedModel,
        { count: imageCount, width: imageWidth, height: imageHeight }
      );
      setPrompts(prompts);

      setStep('prompts');
    } catch (err) {
      let errorMessage = err instanceof Error ? err.message : 'An error occurred';

      // エラーメッセージを簡潔に
      if (errorMessage.includes('quota') || errorMessage.includes('429')) {
        errorMessage = language === 'ja'
          ? 'APIの利用制限に達しました。Gemini 3 Flashモデルを使用するか、有料プランにアップグレードしてください。'
          : 'API quota exceeded. Please use Gemini 3 Flash model or upgrade to a paid plan.';
      }

      setError(errorMessage);
      setStep('input');
    }
  };

  return (
    <div className="space-y-6">
      {/* ステップインジケーター */}
      <div className="flex items-center justify-between">
        {['Input', 'Analysis', 'Prompts', 'Generate', 'Results'].map((label, index) => {
          const stepKeys: WorkflowStep[] = ['input', 'analyzing', 'prompts', 'generating', 'results'];
          const currentIndex = stepKeys.indexOf(step);
          const isActive = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={label} className="flex items-center flex-1">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors ${
                  isCurrent
                    ? 'bg-blue-600 text-white border-blue-600'
                    : isActive
                    ? 'bg-green-600 text-white border-green-600'
                    : 'bg-gray-200 text-gray-500 border-gray-300'
                }`}
              >
                {index + 1}
              </div>
              <span
                className={`ml-2 text-sm font-medium ${
                  isActive ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {label}
              </span>
              {index < 4 && (
                <div
                  className={`flex-1 h-1 mx-4 ${
                    isActive ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* エラー表示 */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* ステップ1: 入力 */}
      {step === 'input' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{language === 'ja' ? 'ステップ1: 商品情報' : 'Step 1: Product Information'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">{t('productDescription')}</Label>
                <Textarea
                  id="description"
                  placeholder={language === 'ja' ? '詳細な商品説明を入力...' : 'Enter detailed product description...'}
                  value={productDescription}
                  onChange={(e) => setLocalProductDescription(e.target.value)}
                  rows={6}
                />
              </div>

              <div className="space-y-2">
                <Label>{language === 'ja' ? '分析モデル' : 'Analysis Model'}</Label>
                <Select
                  value={selectedModel}
                  onValueChange={(value) => setSelectedModel(value as GeminiModel)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gemini-3-pro-preview">Gemini 3 Pro (Preview)</SelectItem>
                    <SelectItem value="gemini-3-flash-preview">Gemini 3 Flash (Preview)</SelectItem>
                    <SelectItem value="gemini-2.0-flash-exp">Gemini 2.0 Flash (Experimental)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* 画像生成設定 */}
              <div className="border-t pt-4 mt-4">
                <h3 className="text-sm font-semibold mb-3">
                  {language === 'ja' ? '画像生成設定' : 'Image Generation Settings'}
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="image-count">
                      {language === 'ja' ? '生成枚数' : 'Number of Images'}
                    </Label>
                    <Input
                      id="image-count"
                      type="number"
                      min="1"
                      max="20"
                      value={imageCount}
                      onChange={(e) => setImageCount(parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="image-width">
                      {language === 'ja' ? '画像幅 (px)' : 'Width (px)'}
                    </Label>
                    <Select
                      value={imageWidth.toString()}
                      onValueChange={(value) => setImageWidth(parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="800">800px</SelectItem>
                        <SelectItem value="1024">1024px</SelectItem>
                        <SelectItem value="1200">1200px</SelectItem>
                        <SelectItem value="1600">1600px</SelectItem>
                        <SelectItem value="2048">2048px</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="image-height">
                      {language === 'ja' ? '画像高さ (px)' : 'Height (px)'}
                    </Label>
                    <Select
                      value={imageHeight.toString()}
                      onValueChange={(value) => setImageHeight(parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="800">800px</SelectItem>
                        <SelectItem value="1024">1024px</SelectItem>
                        <SelectItem value="1200">1200px</SelectItem>
                        <SelectItem value="1600">1600px</SelectItem>
                        <SelectItem value="2048">2048px</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {language === 'ja'
                    ? '※ これらの設定は生成プロンプトに含まれます。実際の画像生成は外部サービスで行ってください。'
                    : '* These settings will be included in the generated prompts. Use external services for actual image generation.'}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  {language === 'ja' ? '参考画像（スタイル参照）' : 'Reference Images (Style)'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">
                  {language === 'ja'
                    ? '既存の商品ページや競合他社の画像など、デザインスタイルの参考にする画像をアップロード'
                    : 'Upload reference images for design style (e.g., existing product pages, competitor images)'}
                </p>
                <ImageUploader onImagesChange={(images) => {
                  const { setUploadedImages } = useStore.getState();
                  setUploadedImages(images);
                }} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  {language === 'ja' ? '商品画像（単体）' : 'Product Images (Standalone)'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-3">
                  {language === 'ja'
                    ? '商品そのものの画像をアップロード。商品の形状、色、素材などを抽出します'
                    : 'Upload standalone product images to extract shape, color, material details'}
                </p>
                <ImageUploader onImagesChange={(images) => {
                  const { setProductImages } = useStore.getState();
                  setProductImages(images);
                }} />
              </CardContent>
            </Card>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleAnalyze} size="lg">
              {language === 'ja' ? '分析してプロンプト生成' : 'Analyze & Generate Prompts'}
            </Button>
          </div>
        </div>
      )}

      {/* ステップ2: 分析中 */}
      {step === 'analyzing' && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-blue-600 mb-4" />
            <h3 className="text-lg font-medium mb-2">
              {language === 'ja' ? '画像を分析中...' : 'Analyzing Images...'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {language === 'ja' ? '推定コスト' : 'Estimated cost'}: ${estimatedCost.toFixed(4)}
            </p>
          </CardContent>
        </Card>
      )}

      {/* ステップ3: プロンプト表示 */}
      {step === 'prompts' && currentProject?.prompts && currentProject?.analysisResult && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{t('analysisResult')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">{t('designStyle')}</Label>
                <p className="text-sm">{currentProject.analysisResult.designStyle}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">{t('colorScheme')}</Label>
                <div className="space-y-1 mt-2">
                  {currentProject.analysisResult.colorScheme.map((color, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div
                        className="w-8 h-8 rounded border flex-shrink-0"
                        style={{ backgroundColor: color.split(' ')[0] }}
                        title={color}
                      />
                      <span className="text-xs">{color}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">
                  {language === 'ja' ? '照明スタイル' : 'Lighting Style'}
                </Label>
                <p className="text-sm">{currentProject.analysisResult.lightingStyle}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">
                  {language === 'ja' ? '構図スタイル' : 'Composition Style'}
                </Label>
                <p className="text-sm">{currentProject.analysisResult.compositionStyle}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">
                  {language === 'ja' ? '背景スタイル' : 'Background Style'}
                </Label>
                <p className="text-sm">{currentProject.analysisResult.backgroundStyle}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">
                  {language === 'ja' ? 'ムード・雰囲気' : 'Mood & Atmosphere'}
                </Label>
                <p className="text-sm">{currentProject.analysisResult.moodAndAtmosphere}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">
                  {language === 'ja' ? '撮影技法' : 'Photography Technique'}
                </Label>
                <p className="text-sm">{currentProject.analysisResult.photographyTechnique}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">
                  {language === 'ja' ? '商品の詳細' : 'Product Details'}
                </Label>
                <p className="text-sm">{currentProject.analysisResult.productDetails}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">
                  {language === 'ja' ? '統一感のガイドライン' : 'Consistency Guidelines'}
                </Label>
                <p className="text-sm">{currentProject.analysisResult.consistencyGuidelines}</p>
              </div>
              <div>
                <Label className="text-sm font-medium">{t('missingElements')}</Label>
                <ul className="list-disc list-inside text-sm mt-1">
                  {currentProject.analysisResult.missingElements.map((element, i) => (
                    <li key={i}>{element}</li>
                  ))}
                </ul>
              </div>
              <div>
                <Label className="text-sm font-medium">{t('recommendations')}</Label>
                <ul className="list-disc list-inside text-sm mt-1">
                  {currentProject.analysisResult.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <PromptDisplay prompts={currentProject.prompts} />

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep('input')}>
              {language === 'ja' ? '編集に戻る' : 'Back to Edit'}
            </Button>
            <Button onClick={() => setStep('results')}>
              {language === 'ja' ? '結果を見る' : 'View Results'}
            </Button>
          </div>
        </div>
      )}

      {/* ステップ4 & 5: 生成中・結果 */}
      {(step === 'generating' || step === 'results') && (
        <Card>
          <CardHeader>
            <CardTitle>{language === 'ja' ? '生成された画像' : 'Generated Images'}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              {language === 'ja'
                ? '画像生成機能はここに実装されます。'
                : 'Image generation functionality will be implemented here.'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
