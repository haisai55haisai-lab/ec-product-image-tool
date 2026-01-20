'use client';

import { useState, useMemo } from 'react';
import { PromptSet, PromptType } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import ReactMarkdown from 'react-markdown';
import { Copy, Download, Edit2, Check } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface PromptDisplayProps {
  prompts: PromptSet;
}

interface ImagePrompt {
  title: string;
  content: string;
}

export function PromptDisplay({ prompts }: PromptDisplayProps) {
  const [selectedType, setSelectedType] = useState<PromptType>('balanced');
  const [isEditing, setIsEditing] = useState(false);
  const [editedPrompt, setEditedPrompt] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const promptMap: Record<PromptType, string> = {
    cvr: prompts.cvrFocused,
    branding: prompts.brandingFocused,
    balanced: prompts.balanced,
  };

  const currentPrompt = isEditing ? editedPrompt : promptMap[selectedType];

  // プロンプトを画像ごとに分割
  const splitPrompts = useMemo(() => {
    const imagePrompts: ImagePrompt[] = [];
    const lines = currentPrompt.split('\n');
    let currentImage: ImagePrompt | null = null;
    let inImageSection = false;

    for (const line of lines) {
      // 画像セクションの開始を検出（### 画像X: で始まる行）
      const imageMatch = line.match(/^###\s*画像\s*(\d+):\s*(.+)/);
      if (imageMatch) {
        if (currentImage) {
          imagePrompts.push(currentImage);
        }
        currentImage = {
          title: `画像${imageMatch[1]}: ${imageMatch[2]}`,
          content: line + '\n',
        };
        inImageSection = true;
        continue;
      }

      // 次のセクション開始（---）または新しい画像セクション
      if (line.trim() === '---' || line.startsWith('## ')) {
        if (currentImage && inImageSection) {
          imagePrompts.push(currentImage);
          currentImage = null;
          inImageSection = false;
        }
        continue;
      }

      // 現在の画像セクションにコンテンツを追加
      if (currentImage && inImageSection) {
        currentImage.content += line + '\n';
      }
    }

    // 最後の画像を追加
    if (currentImage) {
      imagePrompts.push(currentImage);
    }

    return imagePrompts;
  }, [currentPrompt]);

  const handleCopy = (text: string, id?: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id || 'all');
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([currentPrompt], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompt-${selectedType}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleEdit = () => {
    if (!isEditing) {
      setEditedPrompt(currentPrompt);
    }
    setIsEditing(!isEditing);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Generated Prompts</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleEdit}>
              {isEditing ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Save
                </>
              ) : (
                <>
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit
                </>
              )}
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleCopy(currentPrompt)}>
              {copied === 'all' ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy All
                </>
              )}
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownload}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedType} onValueChange={(v) => setSelectedType(v as PromptType)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cvr">CVR Focused</TabsTrigger>
            <TabsTrigger value="branding">Branding Focused</TabsTrigger>
            <TabsTrigger value="balanced">Balanced</TabsTrigger>
          </TabsList>

          {(['cvr', 'branding', 'balanced'] as PromptType[]).map((type) => (
            <TabsContent key={type} value={type} className="mt-4">
              {isEditing ? (
                <Textarea
                  value={editedPrompt}
                  onChange={(e) => setEditedPrompt(e.target.value)}
                  rows={20}
                  className="font-mono text-sm"
                />
              ) : splitPrompts.length > 0 ? (
                <Accordion type="multiple" className="w-full">
                  {splitPrompts.map((imagePrompt, index) => (
                    <AccordionItem key={index} value={`image-${index}`}>
                      <AccordionTrigger className="text-left hover:no-underline">
                        <div className="flex items-center justify-between w-full pr-4">
                          <span className="font-semibold">{imagePrompt.title}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Imagen 3プロンプト部分のみを抽出
                              const imagenMatch = imagePrompt.content.match(/```\n([\s\S]*?)\n```/);
                              const textToCopy = imagenMatch ? imagenMatch[1] : imagePrompt.content;
                              handleCopy(textToCopy, `image-${index}`);
                            }}
                          >
                            {copied === `image-${index}` ? (
                              <>
                                <Check className="h-4 w-4 mr-1" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-4 w-4 mr-1" />
                                Copy Prompt
                              </>
                            )}
                          </Button>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="prose prose-sm max-w-none p-4 border rounded-lg bg-muted/50 mt-2">
                          <ReactMarkdown>{imagePrompt.content}</ReactMarkdown>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="prose prose-sm max-w-none p-4 border rounded-lg bg-muted/50">
                  <ReactMarkdown>{currentPrompt}</ReactMarkdown>
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
