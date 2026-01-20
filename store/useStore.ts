import { create } from 'zustand';
import {
  APIKey,
  ProjectHistory,
  Template,
  UsageRecord,
  AnalysisResult,
  PromptSet,
  GeneratedImage,
  GeminiModel,
  GenerationPattern,
} from '@/types';
import { getEncryptedItem, setEncryptedItem } from '@/lib/storage';

interface AppState {
  // APIキー管理
  apiKeys: APIKey[];
  selectedApiKeyId: string | null;
  addApiKey: (apiKey: Omit<APIKey, 'id' | 'createdAt'>) => void;
  removeApiKey: (id: string) => void;
  updateApiKey: (id: string, updates: Partial<APIKey>) => void;
  selectApiKey: (id: string | null) => void;
  loadApiKeys: () => void;

  // プロジェクト状態
  currentProject: Partial<ProjectHistory> | null;
  setProductDescription: (description: string) => void;
  setUploadedImages: (images: string[]) => void;
  setProductImages: (images: string[]) => void;
  setAnalysisResult: (result: AnalysisResult) => void;
  setPrompts: (prompts: PromptSet) => void;
  addGeneratedImage: (image: GeneratedImage) => void;
  clearCurrentProject: () => void;

  // プロジェクト履歴
  projectHistory: ProjectHistory[];
  saveCurrentProject: () => void;
  loadProjectHistory: () => void;
  deleteProject: (id: string) => void;

  // テンプレート
  templates: Template[];
  addTemplate: (template: Omit<Template, 'id' | 'createdAt'>) => void;
  removeTemplate: (id: string) => void;
  loadTemplates: () => void;

  // 使用量記録
  usageRecords: UsageRecord[];
  addUsageRecord: (record: Omit<UsageRecord, 'id'>) => void;
  loadUsageRecords: () => void;

  // UI状態
  selectedModel: GeminiModel;
  setSelectedModel: (model: GeminiModel) => void;
  generationPattern: GenerationPattern;
  setGenerationPattern: (pattern: GenerationPattern) => void;
  language: 'ja' | 'en';
  setLanguage: (lang: 'ja' | 'en') => void;
}

export const useStore = create<AppState>((set, get) => ({
  // APIキー管理
  apiKeys: [],
  selectedApiKeyId: null,

  addApiKey: (apiKey) => {
    const newApiKey: APIKey = {
      ...apiKey,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    set((state) => {
      const newApiKeys = [...state.apiKeys, newApiKey];
      setEncryptedItem('apiKeys', newApiKeys);
      return { apiKeys: newApiKeys };
    });
  },

  removeApiKey: (id) => {
    set((state) => {
      const newApiKeys = state.apiKeys.filter((key) => key.id !== id);
      setEncryptedItem('apiKeys', newApiKeys);
      return {
        apiKeys: newApiKeys,
        selectedApiKeyId: state.selectedApiKeyId === id ? null : state.selectedApiKeyId,
      };
    });
  },

  updateApiKey: (id, updates) => {
    set((state) => {
      const newApiKeys = state.apiKeys.map((key) =>
        key.id === id ? { ...key, ...updates } : key
      );
      setEncryptedItem('apiKeys', newApiKeys);
      return { apiKeys: newApiKeys };
    });
  },

  selectApiKey: (id) => {
    set({ selectedApiKeyId: id });
    setEncryptedItem('selectedApiKeyId', id);
  },

  loadApiKeys: () => {
    const apiKeys = getEncryptedItem<APIKey[]>('apiKeys') || [];
    const selectedApiKeyId = getEncryptedItem<string>('selectedApiKeyId') || null;
    set({ apiKeys, selectedApiKeyId });
  },

  // プロジェクト状態
  currentProject: null,

  setProductDescription: (description) => {
    set((state) => ({
      currentProject: {
        ...state.currentProject,
        productDescription: description,
      },
    }));
  },

  setUploadedImages: (images) => {
    set((state) => ({
      currentProject: {
        ...state.currentProject,
        uploadedImages: images,
      },
    }));
  },

  setProductImages: (images) => {
    set((state) => ({
      currentProject: {
        ...state.currentProject,
        productImages: images,
      },
    }));
  },

  setAnalysisResult: (result) => {
    set((state) => ({
      currentProject: {
        ...state.currentProject,
        analysisResult: result,
      },
    }));
  },

  setPrompts: (prompts) => {
    set((state) => ({
      currentProject: {
        ...state.currentProject,
        prompts,
      },
    }));
  },

  addGeneratedImage: (image) => {
    set((state) => {
      const currentProject = state.currentProject || {
        generatedImages: { wireframes: [], individualImages: [], mockup: [] },
      };

      const generatedImages = currentProject.generatedImages || {
        wireframes: [],
        individualImages: [],
        mockup: [],
      };

      const updatedImages = {
        ...generatedImages,
        [image.type === 'wireframe' ? 'wireframes' : image.type === 'individual' ? 'individualImages' : 'mockup']: [
          ...(generatedImages[image.type === 'wireframe' ? 'wireframes' : image.type === 'individual' ? 'individualImages' : 'mockup'] || []),
          image,
        ],
      };

      return {
        currentProject: {
          ...currentProject,
          generatedImages: updatedImages,
        },
      };
    });
  },

  clearCurrentProject: () => {
    set({ currentProject: null });
  },

  // プロジェクト履歴
  projectHistory: [],

  saveCurrentProject: () => {
    const { currentProject, selectedApiKeyId } = get();
    if (!currentProject) return;

    const project: ProjectHistory = {
      id: crypto.randomUUID(),
      createdAt: new Date(),
      productDescription: currentProject.productDescription || '',
      uploadedImages: currentProject.uploadedImages || [],
      analysisResult: currentProject.analysisResult || null,
      prompts: currentProject.prompts || null,
      generatedImages: currentProject.generatedImages || {
        wireframes: [],
        individualImages: [],
        mockup: [],
      },
      apiKeyUsed: selectedApiKeyId || '',
      totalCost: 0, // TODO: calculate actual cost
    };

    set((state) => {
      const newHistory = [project, ...state.projectHistory].slice(0, 50); // 最新50件のみ保存
      setEncryptedItem('projectHistory', newHistory);
      return { projectHistory: newHistory };
    });
  },

  loadProjectHistory: () => {
    const history = getEncryptedItem<ProjectHistory[]>('projectHistory') || [];
    set({ projectHistory: history });
  },

  deleteProject: (id) => {
    set((state) => {
      const newHistory = state.projectHistory.filter((project) => project.id !== id);
      setEncryptedItem('projectHistory', newHistory);
      return { projectHistory: newHistory };
    });
  },

  // テンプレート
  templates: [],

  addTemplate: (template) => {
    const newTemplate: Template = {
      ...template,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    set((state) => {
      const newTemplates = [...state.templates, newTemplate];
      setEncryptedItem('templates', newTemplates);
      return { templates: newTemplates };
    });
  },

  removeTemplate: (id) => {
    set((state) => {
      const newTemplates = state.templates.filter((template) => template.id !== id);
      setEncryptedItem('templates', newTemplates);
      return { templates: newTemplates };
    });
  },

  loadTemplates: () => {
    const templates = getEncryptedItem<Template[]>('templates') || [];
    set({ templates });
  },

  // 使用量記録
  usageRecords: [],

  addUsageRecord: (record) => {
    const newRecord: UsageRecord = {
      ...record,
      id: crypto.randomUUID(),
    };
    set((state) => {
      const newRecords = [newRecord, ...state.usageRecords];
      setEncryptedItem('usageRecords', newRecords);
      return { usageRecords: newRecords };
    });
  },

  loadUsageRecords: () => {
    const records = getEncryptedItem<UsageRecord[]>('usageRecords') || [];
    set({ usageRecords: records });
  },

  // UI状態
  selectedModel: 'gemini-3-flash-preview',
  setSelectedModel: (model) => set({ selectedModel: model }),

  generationPattern: 'step-by-step',
  setGenerationPattern: (pattern) => set({ generationPattern: pattern }),

  language: typeof window !== 'undefined' ? (getEncryptedItem<'ja' | 'en'>('language') || 'ja') : 'ja',
  setLanguage: (lang) => {
    set({ language: lang });
    setEncryptedItem('language', lang);
  },
}));
