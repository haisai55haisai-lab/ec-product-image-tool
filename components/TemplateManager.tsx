'use client';

import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Trash2, Plus } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

export function TemplateManager() {
  const { templates, addTemplate, removeTemplate, currentProject, setProductDescription, language } = useStore();
  const t = useTranslation(language);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    productDescription: '',
    imageCount: 5,
    style: '',
  });

  const handleSaveTemplate = () => {
    if (!newTemplate.name || !newTemplate.productDescription) return;

    addTemplate({
      name: newTemplate.name,
      productDescription: newTemplate.productDescription,
      imageSettings: {
        count: newTemplate.imageCount,
        sizes: [{ width: 1200, height: 1200 }],
        style: newTemplate.style,
      },
    });

    setNewTemplate({ name: '', productDescription: '', imageCount: 5, style: '' });
    setIsDialogOpen(false);
  };

  const handleSaveCurrentAsTemplate = () => {
    if (!currentProject?.productDescription) return;

    addTemplate({
      name: `Template ${templates.length + 1}`,
      productDescription: currentProject.productDescription,
      imageSettings: {
        count: 5,
        sizes: [{ width: 1200, height: 1200 }],
        style: '',
      },
    });
  };

  const handleLoadTemplate = (template: any) => {
    setProductDescription(template.productDescription);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">{t('templates')}</h2>
        <div className="flex gap-2">
          {currentProject?.productDescription && (
            <Button onClick={handleSaveCurrentAsTemplate} variant="outline">
              Save Current as Template
            </Button>
          )}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Template
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Template</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="template-name">Template Name</Label>
                  <Input
                    id="template-name"
                    placeholder="e.g., Sports Equipment"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-description">Product Description</Label>
                  <Textarea
                    id="template-description"
                    placeholder="Enter product description template..."
                    rows={4}
                    value={newTemplate.productDescription}
                    onChange={(e) =>
                      setNewTemplate({ ...newTemplate, productDescription: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-count">Default Image Count</Label>
                  <Input
                    id="template-count"
                    type="number"
                    min="1"
                    max="20"
                    value={newTemplate.imageCount}
                    onChange={(e) =>
                      setNewTemplate({ ...newTemplate, imageCount: parseInt(e.target.value) })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="template-style">Style</Label>
                  <Input
                    id="template-style"
                    placeholder="e.g., Modern, Minimalist"
                    value={newTemplate.style}
                    onChange={(e) => setNewTemplate({ ...newTemplate, style: e.target.value })}
                  />
                </div>
                <Button onClick={handleSaveTemplate} className="w-full">
                  Save Template
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {templates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">No templates saved yet</p>
            <p className="text-sm text-muted-foreground mt-2">
              Create templates to quickly start new projects
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((template) => (
            <Card key={template.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{template.name}</CardTitle>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removeTemplate(template.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {template.productDescription.slice(0, 150)}
                  {template.productDescription.length > 150 && '...'}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium">Images:</span> {template.imageSettings.count}
                  </div>
                  <Button size="sm" onClick={() => handleLoadTemplate(template)}>
                    Use Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
