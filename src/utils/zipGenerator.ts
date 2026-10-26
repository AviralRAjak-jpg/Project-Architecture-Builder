import JSZip from 'jszip';
import { GeneratedFile } from '../types/project';

/**
 * Creates a zip archive with the exact folder structure and files, then triggers browser download.
 */
export async function downloadProjectAsZip(
  projectName: string,
  files: GeneratedFile[],
  onProgress?: (percent: number, currentFile: string) => void
): Promise<Blob> {
  const zip = new JSZip();
  const rootFolder = zip.folder(projectName) || zip;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const normalizedPath = file.path.replace(/\\/g, '/').replace(/^\//, '');
    rootFolder.file(normalizedPath, file.content, {
      unixPermissions: file.isExecutable ? '755' : '644',
    });

    if (onProgress) {
      const percent = Math.round(((i + 1) / files.length) * 50);
      onProgress(percent, file.path);
    }
  }

  const zipBlob = await zip.generateAsync(
    {
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: {
        level: 6,
      },
    },
    (metadata) => {
      if (onProgress) {
        onProgress(50 + Math.round(metadata.percent / 2), 'Generating archive...');
      }
    }
  );

  // Trigger download
  const downloadUrl = URL.createObjectURL(zipBlob);
  const anchor = document.createElement('a');
  anchor.href = downloadUrl;
  anchor.download = `${projectName || 'project-scaffold'}.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(downloadUrl);

  return zipBlob;
}
