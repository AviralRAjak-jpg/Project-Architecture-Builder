export interface GeneratedFile {
  path: string;
  description?: string;
  content: string;
  isExecutable?: boolean;
}

export interface ProjectScaffold {
  id: string;
  projectName: string;
  projectTitle: string;
  summary: string;
  architecturePattern: string;
  techStack: string[];
  quickStartCommands: string[];
  files: GeneratedFile[];
  createdAt: string;
  sourceType: 'image' | 'text' | 'preset' | 'custom';
  sourcePreview?: string;
}

export interface FileTreeNode {
  id: string;
  name: string;
  path: string;
  type: 'folder' | 'file';
  children?: FileTreeNode[];
  fileData?: GeneratedFile;
  size?: number;
}

export type BuildMethod = 'laptop-fs' | 'zip' | 'bash' | 'powershell' | 'nodejs';

export interface BuildProgressState {
  isBuilding: boolean;
  currentStep: string;
  completedFiles: number;
  totalFiles: number;
  percentage: number;
  logs: string[];
  status: 'idle' | 'in-progress' | 'success' | 'error';
  errorMessage?: string;
  builtDirectoryName?: string;
}

export interface ArchitecturePreset {
  id: string;
  title: string;
  category: 'Full-Stack' | 'Backend API' | 'Mobile' | 'DevOps & Microservices' | 'Frontend' | 'Systems';
  description: string;
  techStack: string[];
  pattern: string;
  sampleInput: string;
  iconName: string;
}
