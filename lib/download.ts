import JSZip from 'jszip';

/**
 * 単一ファイルをダウンロード
 */
export function downloadFile(content: string, filename: string, type: string = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Base64画像をダウンロード
 */
export function downloadImage(base64: string, filename: string) {
  const a = document.createElement('a');
  a.href = base64;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * 複数ファイルをZIPでダウンロード
 */
export async function downloadAsZip(
  files: Array<{ name: string; content: string; isBase64?: boolean }>,
  zipFilename: string = 'download.zip'
) {
  const zip = new JSZip();

  files.forEach(({ name, content, isBase64 }) => {
    if (isBase64) {
      // Base64画像の場合
      const base64Data = content.split(',')[1];
      zip.file(name, base64Data, { base64: true });
    } else {
      // テキストファイルの場合
      zip.file(name, content);
    }
  });

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(zipBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = zipFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * プロンプトと画像をセットでダウンロード
 */
export async function downloadProjectPackage(
  prompts: { cvr: string; branding: string; balanced: string },
  images: Array<{ name: string; url: string }>,
  projectName: string = 'project'
) {
  const files: Array<{ name: string; content: string; isBase64?: boolean }> = [
    { name: 'prompt-cvr.md', content: prompts.cvr },
    { name: 'prompt-branding.md', content: prompts.branding },
    { name: 'prompt-balanced.md', content: prompts.balanced },
    ...images.map((img) => ({
      name: img.name,
      content: img.url,
      isBase64: true,
    })),
  ];

  await downloadAsZip(files, `${projectName}.zip`);
}
