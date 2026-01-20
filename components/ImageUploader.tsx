'use client';

import { useCallback, useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { useTranslation } from '@/lib/i18n';

interface ImageUploaderProps {
  onImagesChange?: (images: string[]) => void;
}

export function ImageUploader({ onImagesChange }: ImageUploaderProps) {
  const { currentProject, setUploadedImages, language } = useStore();
  const t = useTranslation(language);
  const [images, setImages] = useState<string[]>(currentProject?.uploadedImages || []);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files) return;

      const validFiles = Array.from(files).filter(
        (file) => file.type === 'image/jpeg' || file.type === 'image/png'
      );

      const imagePromises = validFiles.map((file) => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
          reader.readAsDataURL(file);
        });
      });

      const newImages = await Promise.all(imagePromises);
      const updatedImages = [...images, ...newImages];

      setImages(updatedImages);
      setUploadedImages(updatedImages);
      onImagesChange?.(updatedImages);
    },
    [images, setUploadedImages, onImagesChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFiles(e.target.files);
    },
    [handleFiles]
  );

  const removeImage = useCallback(
    (index: number) => {
      const updatedImages = images.filter((_, i) => i !== index);
      setImages(updatedImages);
      setUploadedImages(updatedImages);
      onImagesChange?.(updatedImages);
    },
    [images, setUploadedImages, onImagesChange]
  );

  return (
    <div className="space-y-4">
      {/* ドラッグ&ドロップエリア */}
      <Card
        className={`border-2 border-dashed transition-colors ${
          isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <CardContent className="flex flex-col items-center justify-center py-12">
          <input
            type="file"
            id="file-upload"
            className="hidden"
            multiple
            accept="image/jpeg,image/png"
            onChange={handleFileInput}
          />
          <label
            htmlFor="file-upload"
            className="cursor-pointer text-center"
          >
            <div className="text-4xl mb-4">📁</div>
            <p className="text-lg font-medium mb-2">
              {t('dragAndDrop')}
            </p>
            <p className="text-sm text-muted-foreground">
              {t('supportedFormats')}
            </p>
          </label>
        </CardContent>
      </Card>

      {/* アップロード済み画像一覧 */}
      {images.length > 0 && (
        <div>
          <p className="text-sm font-medium mb-3">
            {language === 'ja' ? `アップロード済み画像 (${images.length}枚)` : `Uploaded Images (${images.length})`}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                <img
                  src={image}
                  alt={`Uploaded ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg border"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeImage(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
