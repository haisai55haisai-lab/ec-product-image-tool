export const translations = {
  ja: {
    // ナビゲーション
    home: 'ホーム',
    newProject: '新規プロジェクト',
    history: '履歴',
    templates: 'テンプレート',
    settings: '設定',

    // APIキー管理
    apiKeyManagement: 'APIキー管理',
    selectedApiKey: '選択中のAPIキー',
    selectApiKey: 'APIキーを選択',
    addNewApiKey: '新しいAPIキーを追加',
    apiKey: 'APIキー',
    nickname: 'ニックネーム',
    monthlyLimit: '月間上限 (USD)',
    usedThisMonth: '今月の使用量',
    resetsOn: 'リセット日',
    registeredKeys: '登録済みキー',
    deleteKey: '削除',
    addKey: 'キーを追加',
    unnamedKey: '名前なし',

    // プロジェクト
    productDescription: '商品概要',
    uploadImages: '画像をアップロード',
    dragAndDrop: 'ドラッグ＆ドロップまたはクリックして画像を追加',
    supportedFormats: '対応形式: JPG, PNG',
    imageCount: '枚',

    // モデル選択
    selectModel: 'モデルを選択',
    gemini3Pro: 'Gemini 3 Pro (高精度)',
    gemini3Flash: 'Gemini 3 Flash (高速)',
    nanobanana: 'nanobanana PRO (画像生成)',

    // 生成パターン
    generationPattern: '生成パターン',
    allAtOnce: '一括生成',
    stepByStep: '段階的生成',
    custom: 'カスタム',

    // プロンプト
    promptType: 'プロンプトタイプ',
    cvrFocused: 'CVR重視',
    brandingFocused: 'ブランディング重視',
    balanced: 'バランス型',
    generatedPrompt: '生成されたプロンプト',
    copyPrompt: 'プロンプトをコピー',
    downloadPrompt: 'プロンプトをダウンロード',
    editPrompt: 'プロンプトを編集',

    // 画像生成
    analysisResult: '分析結果',
    designStyle: 'デザインスタイル',
    colorScheme: 'カラースキーム',
    missingElements: '不足している要素',
    recommendations: '推奨事項',
    generateImages: '画像を生成',
    regenerate: '再生成',
    wireframe: 'ワイヤーフレーム',
    individualImages: '個別画像',
    mockup: 'モックアップ',

    // コスト
    costEstimate: 'コスト見積もり',
    analysisCost: '分析コスト',
    promptGenerationCost: 'プロンプト生成コスト',
    imageGenerationCost: '画像生成コスト',
    totalCost: '合計コスト',

    // ダウンロード
    download: 'ダウンロード',
    downloadIndividual: '個別ダウンロード',
    downloadAll: '一括ダウンロード (ZIP)',
    downloadWithPrompt: 'プロンプト付きダウンロード',

    // 一般
    save: '保存',
    cancel: 'キャンセル',
    delete: '削除',
    edit: '編集',
    create: '作成',
    back: '戻る',
    next: '次へ',
    loading: '読み込み中...',
    processing: '処理中...',
    success: '成功',
    error: 'エラー',
  },
  en: {
    // Navigation
    home: 'Home',
    newProject: 'New Project',
    history: 'History',
    templates: 'Templates',
    settings: 'Settings',

    // API Key Management
    apiKeyManagement: 'API Key Management',
    selectedApiKey: 'Selected API Key',
    selectApiKey: 'Select an API key',
    addNewApiKey: 'Add New API Key',
    apiKey: 'API Key',
    nickname: 'Nickname',
    monthlyLimit: 'Monthly Limit (USD)',
    usedThisMonth: 'Used this month',
    resetsOn: 'Resets on',
    registeredKeys: 'Registered Keys',
    deleteKey: 'Delete',
    addKey: 'Add Key',
    unnamedKey: 'Unnamed Key',

    // Project
    productDescription: 'Product Description',
    uploadImages: 'Upload Images',
    dragAndDrop: 'Drag & drop or click to add images',
    supportedFormats: 'Supported: JPG, PNG',
    imageCount: 'images',

    // Model Selection
    selectModel: 'Select Model',
    gemini3Pro: 'Gemini 3 Pro (High Precision)',
    gemini3Flash: 'Gemini 3 Flash (Fast)',
    nanobanana: 'nanobanana PRO (Image Generation)',

    // Generation Pattern
    generationPattern: 'Generation Pattern',
    allAtOnce: 'All at Once',
    stepByStep: 'Step by Step',
    custom: 'Custom',

    // Prompt
    promptType: 'Prompt Type',
    cvrFocused: 'CVR Focused',
    brandingFocused: 'Branding Focused',
    balanced: 'Balanced',
    generatedPrompt: 'Generated Prompt',
    copyPrompt: 'Copy Prompt',
    downloadPrompt: 'Download Prompt',
    editPrompt: 'Edit Prompt',

    // Image Generation
    analysisResult: 'Analysis Result',
    designStyle: 'Design Style',
    colorScheme: 'Color Scheme',
    missingElements: 'Missing Elements',
    recommendations: 'Recommendations',
    generateImages: 'Generate Images',
    regenerate: 'Regenerate',
    wireframe: 'Wireframe',
    individualImages: 'Individual Images',
    mockup: 'Mockup',

    // Cost
    costEstimate: 'Cost Estimate',
    analysisCost: 'Analysis Cost',
    promptGenerationCost: 'Prompt Generation Cost',
    imageGenerationCost: 'Image Generation Cost',
    totalCost: 'Total Cost',

    // Download
    download: 'Download',
    downloadIndividual: 'Download Individual',
    downloadAll: 'Download All (ZIP)',
    downloadWithPrompt: 'Download with Prompt',

    // General
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    back: 'Back',
    next: 'Next',
    loading: 'Loading...',
    processing: 'Processing...',
    success: 'Success',
    error: 'Error',
  },
};

export type TranslationKey = keyof typeof translations.ja;

export function useTranslation(language: 'ja' | 'en') {
  return (key: TranslationKey): string => {
    return translations[language][key] || key;
  };
}
