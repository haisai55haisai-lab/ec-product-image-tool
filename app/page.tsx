'use client';

import { useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { APIKeyManager } from '@/components/APIKeyManager';
import { ProjectWorkflow } from '@/components/ProjectWorkflow';
import { ProjectHistory } from '@/components/ProjectHistory';
import { TemplateManager } from '@/components/TemplateManager';
import { CostDashboard } from '@/components/CostDashboard';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/lib/i18n';

export default function Home() {
  const { loadApiKeys, loadProjectHistory, loadTemplates, loadUsageRecords, language, setLanguage } = useStore();
  const t = useTranslation(language);

  useEffect(() => {
    // 初回ロード時にデータを読み込む
    loadApiKeys();
    loadProjectHistory();
    loadTemplates();
    loadUsageRecords();
  }, [loadApiKeys, loadProjectHistory, loadTemplates, loadUsageRecords]);

  return (
    <div className="min-h-screen bg-background">
      {/* ヘッダー */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">EC Product Image Tool</h1>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLanguage(language === 'ja' ? 'en' : 'ja')}
            >
              {language === 'ja' ? 'English' : '日本語'}
            </Button>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="project" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="project">{t('newProject')}</TabsTrigger>
            <TabsTrigger value="history">{t('history')}</TabsTrigger>
            <TabsTrigger value="templates">{t('templates')}</TabsTrigger>
            <TabsTrigger value="costs">Costs</TabsTrigger>
            <TabsTrigger value="settings">{t('settings')}</TabsTrigger>
          </TabsList>

          {/* 新規プロジェクト */}
          <TabsContent value="project">
            <ProjectWorkflow />
          </TabsContent>

          {/* 履歴 */}
          <TabsContent value="history">
            <ProjectHistory />
          </TabsContent>

          {/* テンプレート */}
          <TabsContent value="templates">
            <TemplateManager />
          </TabsContent>

          {/* コスト管理 */}
          <TabsContent value="costs">
            <CostDashboard />
          </TabsContent>

          {/* 設定 */}
          <TabsContent value="settings">
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">{t('settings')}</h2>
              <APIKeyManager />
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
