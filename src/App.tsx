import React, { useState } from 'react';
import { Header } from './components/Header';
import { ArchitectureInput } from './components/ArchitectureInput';
import { ProjectViewer } from './components/ProjectViewer';
import { LaptopBuildModal } from './components/LaptopBuildModal';
import { DesktopOSWrapper } from './components/DesktopOSWrapper';
import { WorkspaceSkeletonLoader } from './components/WorkspaceSkeletonLoader';
import { ProjectScaffold, ArchitecturePreset, GeneratedFile } from './types/project';
import { ARCHITECTURE_PRESETS } from './data/presets';
import { downloadProjectAsZip } from './utils/zipGenerator';

// Default starter architecture so the user has an instant interactive playground
import { ApiKeyModal } from './components/ApiKeyModal';

const INITIAL_DEMO_PROJECT: ProjectScaffold = {
  id: 'demo-fullstack',
  projectName: 'saas-nextjs-starter',
  projectTitle: 'Modern Next.js 15 Full-Stack SaaS',
  summary:
    'Production-grade architecture with App Router, TypeScript, Prisma ORM, Server Actions, Tailwind CSS, Authentication, and Docker containerization.',
  architecturePattern: 'Next.js 15 App Router & Server Actions',
  techStack: ['Next.js 15', 'TypeScript', 'Tailwind CSS', 'Prisma', 'PostgreSQL', 'Docker'],
  quickStartCommands: ['npm install', 'npx prisma generate', 'npm run dev'],
  createdAt: new Date().toISOString(),
  sourceType: 'preset',
  files: [
    {
      path: 'package.json',
      description: 'Project dependencies and build scripts',
      content: JSON.stringify(
        {
          name: 'saas-nextjs-starter',
          version: '0.1.0',
          private: true,
          scripts: {
            dev: 'next dev',
            build: 'next build',
            start: 'next start',
            lint: 'next lint',
            'db:push': 'prisma db push',
            'db:studio': 'prisma studio',
          },
          dependencies: {
            '@prisma/client': '^5.19.0',
            clsx: '^2.1.1',
            'lucide-react': '^0.441.0',
            next: '15.0.0',
            react: '^19.0.0',
            'react-dom': '^19.0.0',
            'tailwind-merge': '^2.5.2',
            zod: '^3.23.8',
          },
          devDependencies: {
            '@types/node': '^20.16.5',
            '@types/react': '^19.0.0',
            '@types/react-dom': '^19.0.0',
            postcss: '^8.4.47',
            prisma: '^5.19.0',
            tailwindcss: '^3.4.11',
            typescript: '^5.6.2',
          },
        },
        null,
        2
      ),
    },
    {
      path: 'app/layout.tsx',
      description: 'Root layout with global styles and font configs',
      content: `import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SaaS Platform',
  description: 'Built with Architecture Builder',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}`,
    },
    {
      path: 'app/page.tsx',
      description: 'Landing and feature showcase page',
      content: `import Link from 'next/link';
import { ArrowRight, CheckCircle2, Shield, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 text-center">
      <div className="max-w-3xl space-y-6">
        <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-400">
          🚀 Next.js 15 Architecture Ready
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-slate-100">
          Ship Your Product Faster with Solid Architecture
        </h1>
        <p className="text-lg text-slate-400">
          Scaffolded directly onto your laptop with complete Prisma models, Server Actions, and Tailwind UI components.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg hover:bg-blue-500 transition-colors"
          >
            <span>Open Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}`,
    },
    {
      path: 'app/(dashboard)/dashboard/page.tsx',
      description: 'User dashboard overview with real-time stats',
      content: `import { BarChart3, Users, CreditCard, Activity } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Project Overview</h1>
        <p className="text-sm text-slate-400">Welcome to your scaffolded application workspace.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Users', value: '1,429', icon: Users, change: '+12%' },
          { label: 'Total Revenue', value: '$24,500', icon: CreditCard, change: '+18%' },
          { label: 'Conversion Rate', value: '3.4%', icon: BarChart3, change: '+0.8%' },
          { label: 'System Health', value: '99.9%', icon: Activity, change: 'Optimal' },
        ].map((stat, i) => (
          <div key={i} className="p-5 rounded-xl border border-slate-800 bg-slate-900/80 space-y-2">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium">{stat.label}</span>
              <stat.icon className="h-4 w-4 text-blue-400" />
            </div>
            <div className="text-2xl font-bold text-slate-100">{stat.value}</div>
            <div className="text-xs text-emerald-400">{stat.change} vs last month</div>
          </div>
        ))}
      </div>
    </div>
  );
}`,
    },
    {
      path: 'lib/db.ts',
      description: 'Singleton Prisma client instance',
      content: `import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;`,
    },
    {
      path: 'prisma/schema.prisma',
      description: 'Database schema with User, Account, and Subscription models',
      content: `datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  role          String    @default("USER")
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  projects      Project[]
}

model Project {
  id          String   @id @default(cuid())
  name        String
  description String?
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}`,
    },
    {
      path: 'docker-compose.yml',
      description: 'Local development environment with PostgreSQL and Redis',
      content: `version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: saas_postgres
    restart: always
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgrespassword
      POSTGRES_DB: saas_db
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    container_name: saas_redis
    ports:
      - '6379:6379'

volumes:
  postgres_data:`,
    },
    {
      path: '.env.example',
      description: 'Template for environment variables',
      content: `# Database connection string
DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/saas_db?schema=public"

# Auth Secrets
NEXTAUTH_SECRET="generate-a-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# App Config
NODE_ENV="development"
`,
    },
    {
      path: 'README.md',
      description: 'Project onboarding instructions and architecture documentation',
      content: `# SaaS Next.js 15 Platform

Generated with **Architecture to Laptop Builder**.

## 🚀 Quick Start on Your Laptop

1. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Start the local database:**
   \`\`\`bash
   docker compose up -d
   \`\`\`

3. **Initialize the database schema:**
   \`\`\`bash
   npx prisma db push
   \`\`\`

4. **Launch development server:**
   \`\`\`bash
   npm run dev
   \`\`\`

Visit [http://localhost:3000](http://localhost:3000) to view your app.
`,
    },
    {
      path: '.gitignore',
      description: 'Standard git ignore configuration',
      content: `node_modules
.next
out
.env
.env.local
*.log
.DS_Store
dist`,
    },
    {
      path: 'tsconfig.json',
      description: 'TypeScript configuration with path aliases',
      content: `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}`,
    },
  ],
};

export default function App() {
  const [currentProject, setCurrentProject] = useState<ProjectScaffold | null>(INITIAL_DEMO_PROJECT);
  const [viewMode, setViewMode] = useState<'studio' | 'desktop'>('studio');
  const [isBuildModalOpen, setIsBuildModalOpen] = useState<boolean>(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [customApiKey, setCustomApiKey] = useState<string>(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('user_gemini_api_key') || '' : '';
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showInputScreen, setShowInputScreen] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [pendingProjectInfo, setPendingProjectInfo] = useState<{
    title: string;
    pattern: string;
  } | null>(null);

  const handleSaveApiKey = (newKey: string) => {
    setCustomApiKey(newKey);
    if (typeof window !== 'undefined') {
      if (newKey) {
        localStorage.setItem('user_gemini_api_key', newKey);
      } else {
        localStorage.removeItem('user_gemini_api_key');
      }
    }
  };

  const handleGenerateArchitecture = async (payload: {
    prompt: string;
    textArchitecture: string;
    imageBase64: string | null;
    imageMimeType: string;
    techStackPreference: string;
    includeDocker: boolean;
    includeCICD: boolean;
    includeTests: boolean;
    codeCompleteness: 'full' | 'scaffold';
  }) => {
    setIsLoading(true);
    setGenerationError(null);

    const inferredTitle = payload.prompt
      ? payload.prompt.replace(/^Scaffold complete architecture and files for\s*/i, '').slice(0, 50)
      : payload.textArchitecture
      ? payload.textArchitecture.slice(0, 45) + '...'
      : 'Modern Architecture Codebase';

    setPendingProjectInfo({
      title: inferredTitle || 'Custom Architecture Workspace',
      pattern: payload.techStackPreference ? `${payload.techStackPreference} Stack` : 'Full-Stack Architecture',
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90000); // 90s safety timeout

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (customApiKey) {
        headers['x-gemini-api-key'] = customApiKey;
      }

      const response = await fetch('/api/generate-architecture', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const resData = await response.json();
      if (!response.ok || !resData.success) {
        throw new Error(resData.error || 'Server error while generating architecture.');
      }

      const generated = resData.data;
      const newScaffold: ProjectScaffold = {
        id: `proj-${Date.now()}`,
        projectName: generated.projectName || 'my-project',
        projectTitle: generated.projectTitle || 'Project Architecture',
        summary: generated.summary || 'Architecture codebase generated from specification.',
        architecturePattern: generated.architecturePattern || 'Custom Architecture',
        techStack: generated.techStack || ['TypeScript'],
        quickStartCommands: generated.quickStartCommands || ['npm install', 'npm run dev'],
        files: generated.files || [],
        createdAt: new Date().toISOString(),
        sourceType: payload.imageBase64 ? 'image' : payload.textArchitecture ? 'text' : 'custom',
        sourcePreview: payload.imageBase64 || undefined,
      };

      setCurrentProject(newScaffold);
      setShowInputScreen(false);
    } catch (err: any) {
      clearTimeout(timeoutId);
      console.error('Generation error:', err);
      if (err.name === 'AbortError') {
        setGenerationError('The architecture is very large and the request took longer than expected. Please try again or switch to "Clean Skeleton" under Project Scaffolding Settings.');
      } else {
        setGenerationError(err.message || 'Failed to generate architecture.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPresetDirect = (preset: ArchitecturePreset) => {
    handleGenerateArchitecture({
      prompt: `Scaffold complete architecture and files for ${preset.title}`,
      textArchitecture: preset.sampleInput,
      imageBase64: null,
      imageMimeType: 'image/png',
      techStackPreference: preset.techStack[0] || '',
      includeDocker: true,
      includeCICD: true,
      includeTests: true,
      codeCompleteness: 'full',
    });
  };

  const handleUpdateFile = (path: string, newContent: string) => {
    if (!currentProject) return;
    setCurrentProject({
      ...currentProject,
      files: currentProject.files.map((f) =>
        f.path === path ? { ...f, content: newContent } : f
      ),
    });
  };

  const handleAddFile = (path: string, content: string) => {
    if (!currentProject) return;
    setCurrentProject({
      ...currentProject,
      files: [...currentProject.files, { path, content, description: 'User added file' }],
    });
  };

  const handleDeleteFile = (path: string) => {
    if (!currentProject) return;
    setCurrentProject({
      ...currentProject,
      files: currentProject.files.filter((f) => f.path !== path),
    });
  };

  const handleQuickZip = async () => {
    if (!currentProject) return;
    await downloadProjectAsZip(currentProject.projectName, currentProject.files);
  };

  const mainContent = (
    <div>
      {isLoading ? (
        <WorkspaceSkeletonLoader
          pendingTitle={pendingProjectInfo?.title || 'Synthesizing Architecture...'}
          pendingPattern={pendingProjectInfo?.pattern || 'Full-Stack Modular Scaffold'}
          onCancel={() => {
            setIsLoading(false);
            setShowInputScreen(true);
          }}
        />
      ) : showInputScreen || !currentProject ? (
        <ArchitectureInput
          onGenerate={handleGenerateArchitecture}
          isLoading={isLoading}
          errorMessage={generationError}
          onClearError={() => setGenerationError(null)}
          onSelectPresetDirect={handleSelectPresetDirect}
        />
      ) : (
        <ProjectViewer
          project={currentProject}
          onUpdateFile={handleUpdateFile}
          onAddFile={handleAddFile}
          onDeleteFile={handleDeleteFile}
          onOpenBuildModal={() => setIsBuildModalOpen(true)}
          onQuickZipDownload={handleQuickZip}
          onOpenNewProject={() => setShowInputScreen(true)}
        />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
      {viewMode === 'studio' ? (
        <div className="flex flex-col min-h-screen">
          <Header
            currentProject={currentProject}
            activeViewMode={viewMode}
            hasCustomApiKey={!!customApiKey}
            onViewModeChange={setViewMode}
            onOpenBuildModal={() => setIsBuildModalOpen(true)}
            onQuickZipDownload={handleQuickZip}
            onOpenNewProject={() => setShowInputScreen(true)}
            onOpenApiKeyModal={() => setIsApiKeyModalOpen(true)}
          />

          <main className="flex-1">
            {mainContent}
          </main>
        </div>
      ) : (
        <DesktopOSWrapper
          project={currentProject}
          onOpenNewProject={() => setShowInputScreen(true)}
          onOpenBuildModal={() => setIsBuildModalOpen(true)}
          onQuickZipDownload={handleQuickZip}
        >
          {mainContent}
        </DesktopOSWrapper>
      )}

      {/* Build to Laptop Modal */}
      {currentProject && (
        <LaptopBuildModal
          project={currentProject}
          isOpen={isBuildModalOpen}
          onClose={() => setIsBuildModalOpen(false)}
        />
      )}

      {/* API Key Modal */}
      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        savedApiKey={customApiKey}
        onSaveApiKey={handleSaveApiKey}
      />
    </div>
  );
}
