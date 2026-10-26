import { GeneratedFile } from '../types/project';

export interface WriteProgressCallback {
  (current: number, total: number, currentFilePath: string, logMessage: string): void;
}

export interface DirectWriteResult {
  success: boolean;
  folderName: string;
  filesWritten: number;
  error?: string;
}

/**
 * Checks if the browser environment supports the native File System Access API
 * and is not blocked by cross-origin iframe security restrictions.
 */
export function isFileSystemAccessSupported(): boolean {
  if (typeof window === 'undefined' || !('showDirectoryPicker' in window)) {
    return false;
  }
  // If running inside an iframe (like AI Studio preview), showDirectoryPicker is restricted by browser security policies
  try {
    if (window.self !== window.top) {
      return false;
    }
  } catch {
    // Cross-origin access to window.top throws error -> inside cross-origin iframe
    return false;
  }
  return true;
}

export function isRunningInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

/**
 * Writes project directories and files directly onto the user's laptop filesystem.
 * Prompts the user to pick a target directory on their laptop (e.g. Documents, Desktop, or Projects),
 * then creates the project root directory and all nested files and subdirectories.
 */
export async function writeProjectToLaptopFileSystem(
  projectName: string,
  files: GeneratedFile[],
  onProgress?: WriteProgressCallback
): Promise<DirectWriteResult> {
  if (!isFileSystemAccessSupported()) {
    throw new Error(
      'Your current browser or security sandbox does not support the Native File System Access API. Please use the 1-Click ZIP Download or Shell Scaffolding Script option.'
    );
  }

  try {
    // Prompt the user to choose the parent directory on their laptop
    const parentDirHandle = await (window as any).showDirectoryPicker({
      id: 'laptop-project-builder-root',
      mode: 'readwrite',
      startIn: 'documents',
    });

    onProgress?.(0, files.length, '', `Selected target folder: ${parentDirHandle.name}. Creating project root "${projectName}"...`);

    // Create the project root folder inside the selected directory
    const projectRootHandle = await parentDirHandle.getDirectoryHandle(projectName, {
      create: true,
    });

    let filesWritten = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const normalizedPath = file.path.replace(/\\/g, '/').replace(/^\//, '');
      const pathSegments = normalizedPath.split('/');
      const fileName = pathSegments.pop();

      if (!fileName) continue;

      onProgress?.(i + 1, files.length, file.path, `Creating ${file.path}...`);

      // Traverse/create all parent subdirectories
      let currentDirHandle = projectRootHandle;
      for (const segment of pathSegments) {
        if (!segment || segment === '.') continue;
        currentDirHandle = await currentDirHandle.getDirectoryHandle(segment, {
          create: true,
        });
      }

      // Create and write the file
      const fileHandle = await currentDirHandle.getFileHandle(fileName, {
        create: true,
      });

      const writable = await fileHandle.createWritable();
      await writable.write(file.content);
      await writable.close();

      filesWritten++;
    }

    onProgress?.(
      files.length,
      files.length,
      'Done',
      `🎉 Successfully built ${filesWritten} files directly to ${parentDirHandle.name}/${projectName} on your laptop!`
    );

    return {
      success: true,
      folderName: `${parentDirHandle.name}/${projectName}`,
      filesWritten,
    };
  } catch (err: any) {
    if (err.name === 'AbortError') {
      return {
        success: false,
        folderName: '',
        filesWritten: 0,
        error: 'Directory selection was cancelled by user.',
      };
    }
    console.error('File System Access API error:', err);
    throw err;
  }
}
