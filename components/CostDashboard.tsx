'use client';

import { useStore } from '@/store/useStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useMemo } from 'react';
import { useTranslation } from '@/lib/i18n';

export function CostDashboard() {
  const { usageRecords, apiKeys, selectedApiKeyId, language } = useStore();
  const t = useTranslation(language);

  const selectedKey = apiKeys.find((key) => key.id === selectedApiKeyId);

  const stats = useMemo(() => {
    const today = new Date();
    const thisMonth = today.getMonth();
    const thisYear = today.getFullYear();

    const monthlyRecords = usageRecords.filter((record) => {
      const recordDate = new Date(record.date);
      return recordDate.getMonth() === thisMonth && recordDate.getFullYear() === thisYear;
    });

    const totalSpent = monthlyRecords.reduce((sum, record) => sum + record.cost, 0);
    const analysisCount = monthlyRecords.filter((r) => r.operation.includes('analysis')).length;
    const promptCount = monthlyRecords.filter((r) => r.operation.includes('prompt')).length;
    const imageCount = monthlyRecords.filter((r) => r.operation.includes('image')).length;

    return {
      totalSpent,
      analysisCount,
      promptCount,
      imageCount,
      recordCount: monthlyRecords.length,
    };
  }, [usageRecords]);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Cost Management</h2>

      {/* 月間サマリー */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalSpent.toFixed(4)}</div>
            <p className="text-xs text-muted-foreground mt-1">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Analyses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.analysisCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Image analyses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Prompts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.promptCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Generated prompts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Images
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.imageCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Generated images</p>
          </CardContent>
        </Card>
      </div>

      {/* 選択中のAPIキー情報 */}
      {selectedKey && (
        <Card>
          <CardHeader>
            <CardTitle>Selected API Key</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium">
                {selectedKey.nickname || `Key ...${selectedKey.key.slice(-4)}`}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Resets on {new Date(selectedKey.resetDate).toLocaleDateString()}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Monthly usage:</span>
                <span className="font-medium">
                  ${selectedKey.usedAmount.toFixed(4)} / ${selectedKey.monthlyLimit.toFixed(2)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    (selectedKey.usedAmount / selectedKey.monthlyLimit) * 100 > 80
                      ? 'bg-red-600'
                      : (selectedKey.usedAmount / selectedKey.monthlyLimit) * 100 > 50
                      ? 'bg-yellow-600'
                      : 'bg-green-600'
                  }`}
                  style={{
                    width: `${Math.min((selectedKey.usedAmount / selectedKey.monthlyLimit) * 100, 100)}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {((selectedKey.usedAmount / selectedKey.monthlyLimit) * 100).toFixed(1)}% used
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 使用履歴 */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Usage</CardTitle>
        </CardHeader>
        <CardContent>
          {usageRecords.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No usage records yet
            </p>
          ) : (
            <div className="space-y-2">
              {usageRecords.slice(0, 10).map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium">{record.operation}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(record.date).toLocaleString()} · {record.model}
                    </p>
                  </div>
                  <div className="text-sm font-medium">${record.cost.toFixed(6)}</div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
