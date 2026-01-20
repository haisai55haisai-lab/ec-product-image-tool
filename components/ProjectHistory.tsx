'use client';

import { useStore } from '@/store/useStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Download } from 'lucide-react';
import { downloadProjectPackage } from '@/lib/download';
import { useTranslation } from '@/lib/i18n';

export function ProjectHistory() {
  const { projectHistory, deleteProject, language } = useStore();
  const t = useTranslation(language);

  const handleDownload = async (project: any) => {
    if (!project.prompts) return;

    const images = [
      ...project.generatedImages.wireframes,
      ...project.generatedImages.individualImages,
      ...project.generatedImages.mockup,
    ].map((img, i) => ({
      name: `${img.type}-${i + 1}.png`,
      url: img.url,
    }));

    await downloadProjectPackage(
      {
        cvr: project.prompts.cvrFocused,
        branding: project.prompts.brandingFocused,
        balanced: project.prompts.balanced,
      },
      images,
      `project-${project.id.slice(0, 8)}`
    );
  };

  if (projectHistory.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground">No project history yet</p>
          <p className="text-sm text-muted-foreground mt-2">
            Create a new project to get started
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {projectHistory.map((project) => (
        <Card key={project.id}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                {project.productDescription.slice(0, 100)}
                {project.productDescription.length > 100 && '...'}
              </CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(project)}
                  disabled={!project.prompts}
                >
                  <Download className="h-4 w-4 mr-2" />
                  {t('download')}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteProject(project.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Created:</span>{' '}
                {new Date(project.createdAt).toLocaleDateString()}
              </div>
              <div>
                <span className="font-medium">Cost:</span> ${project.totalCost.toFixed(4)}
              </div>
              <div>
                <span className="font-medium">Images:</span>{' '}
                {project.uploadedImages.length} uploaded
              </div>
              <div>
                <span className="font-medium">Generated:</span>{' '}
                {project.generatedImages.wireframes.length +
                  project.generatedImages.individualImages.length +
                  project.generatedImages.mockup.length}{' '}
                images
              </div>
            </div>

            {project.generatedImages && (
              <div className="mt-4">
                <p className="text-sm font-medium mb-2">Preview:</p>
                <div className="grid grid-cols-6 gap-2">
                  {[
                    ...project.generatedImages.wireframes,
                    ...project.generatedImages.individualImages,
                    ...project.generatedImages.mockup,
                  ]
                    .slice(0, 6)
                    .map((img, i) => (
                      <img
                        key={i}
                        src={img.url}
                        alt={`Generated ${i + 1}`}
                        className="w-full h-20 object-cover rounded border"
                      />
                    ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
