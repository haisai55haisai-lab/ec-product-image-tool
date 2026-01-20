'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { APIKey } from '@/types';

export function APIKeyManager() {
  const { apiKeys, selectedApiKeyId, addApiKey, removeApiKey, selectApiKey } = useStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newKey, setNewKey] = useState({
    key: '',
    nickname: '',
    monthlyLimit: 10,
  });

  const handleAddKey = () => {
    if (!newKey.key) return;

    addApiKey({
      key: newKey.key,
      nickname: newKey.nickname || undefined,
      monthlyLimit: newKey.monthlyLimit,
      usedAmount: 0,
      resetDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
    });

    setNewKey({ key: '', nickname: '', monthlyLimit: 10 });
    setIsDialogOpen(false);
  };

  const selectedKey = apiKeys.find((key) => key.id === selectedApiKeyId);

  return (
    <Card>
      <CardHeader>
        <CardTitle>API Key Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 現在選択中のキー */}
        <div className="space-y-2">
          <Label>Selected API Key</Label>
          <Select value={selectedApiKeyId || undefined} onValueChange={selectApiKey}>
            <SelectTrigger>
              <SelectValue placeholder="Select an API key" />
            </SelectTrigger>
            <SelectContent>
              {apiKeys.map((key) => (
                <SelectItem key={key.id} value={key.id}>
                  {key.nickname || `Key ending in ...${key.key.slice(-4)}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 使用状況 */}
        {selectedKey && (
          <div className="space-y-2 p-4 bg-muted rounded-lg">
            <div className="flex justify-between text-sm">
              <span>Used this month:</span>
              <span className="font-medium">
                ${selectedKey.usedAmount.toFixed(2)} / ${selectedKey.monthlyLimit.toFixed(2)}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{
                  width: `${Math.min((selectedKey.usedAmount / selectedKey.monthlyLimit) * 100, 100)}%`,
                }}
              />
            </div>
            <div className="text-xs text-muted-foreground">
              Resets on {new Date(selectedKey.resetDate).toLocaleDateString()}
            </div>
          </div>
        )}

        {/* キー一覧 */}
        <div className="space-y-2">
          <Label>Registered Keys ({apiKeys.length})</Label>
          <div className="space-y-2">
            {apiKeys.map((key) => (
              <div
                key={key.id}
                className="flex items-center justify-between p-3 border rounded-lg"
              >
                <div className="flex-1">
                  <div className="font-medium">
                    {key.nickname || 'Unnamed Key'}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ...{key.key.slice(-8)}
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => removeApiKey(key.id)}
                >
                  Delete
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* 新規追加ダイアログ */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full">Add New API Key</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New API Key</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="api-key">API Key *</Label>
                <Input
                  id="api-key"
                  type="text"
                  placeholder="AIzaSy..."
                  value={newKey.key}
                  onChange={(e) => setNewKey({ ...newKey, key: e.target.value })}
                  autoComplete="off"
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nickname">Nickname (Optional)</Label>
                <Input
                  id="nickname"
                  placeholder="e.g., Work Account"
                  value={newKey.nickname}
                  onChange={(e) => setNewKey({ ...newKey, nickname: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="limit">Monthly Limit (USD)</Label>
                <Input
                  id="limit"
                  type="number"
                  min="0"
                  step="1"
                  value={newKey.monthlyLimit}
                  onChange={(e) =>
                    setNewKey({ ...newKey, monthlyLimit: parseFloat(e.target.value) })
                  }
                />
              </div>
              <Button onClick={handleAddKey} className="w-full">
                Add Key
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
