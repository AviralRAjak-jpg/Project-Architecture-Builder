// Local Intelligent Architecture Parser Fallback
// Used if AI models are temporarily down or experiencing high demand (503/429)

import { GeneratedFile } from './src/types/project';

export interface LocalScaffoldResult {
  projectName: string;
  projectTitle: string;
  summary: string;
  architecturePattern: string;
  techStack: string[];
  quickStartCommands: string[];
  files: GeneratedFile[];
}

export function parseArchitectureLocally(
  textInput: string,
  prompt: string,
  techStackPreference?: string,
  includeDocker = true,
  includeCICD = true,
  includeTests = true
): LocalScaffoldResult {
  const lines = (textInput + '\n' + prompt).split('\n');
  const extractedPaths: string[] = [];

  // Parse lines to detect file paths and directory trees
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;

    // Clean up tree characters (├──, └──, │, ──, +, |, -, etc.)
    const cleanPath = trimmed
      .replace(/^[│├└─\|\+\-\s\t]+/, '')
      .replace(/^\d+[\.\)]\s*/, '')
      .trim();

    if (
      cleanPath &&
      !cleanPath.includes(' ') &&
      (cleanPath.includes('.') || cleanPath.includes('/') || cleanPath.endsWith('/'))
    ) {
      const normalized = cleanPath.replace(/^\/+/, '').replace(/\/+$/, '');
      if (normalized && !extractedPaths.includes(normalized)) {
        // If it's just a folder or contains a file
        if (normalized.includes('.')) {
          extractedPaths.push(normalized);
        } else {
          // Folder - add a placeholder or standard entry
          extractedPaths.push(`${normalized}/README.md`);
        }
      }
    }
  }

  // Detect tech stack
  const textLower = (textInput + ' ' + prompt + ' ' + (techStackPreference || '')).toLowerCase();
  let stack = ['TypeScript', 'Node.js', 'Express'];
  let pattern = 'Modular Architecture';
  let defaultProjectName = 'architected-app';
  let startCommands = ['npm install', 'npm run dev'];

  if (textLower.includes('python') || textLower.includes('fastapi') || textLower.includes('django') || textLower.includes('.py')) {
    stack = ['Python 3.11', textLower.includes('django') ? 'Django' : 'FastAPI', 'Pydantic', 'Uvicorn'];
    pattern = 'Clean Architecture (FastAPI)';
    defaultProjectName = 'fastapi-service';
    startCommands = ['python -m venv venv', 'source venv/bin/activate', 'pip install -r requirements.txt', 'uvicorn app.main:app --reload'];
  } else if (textLower.includes('next') || textLower.includes('react') || textLower.includes('tailwind')) {
    stack = ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS'];
    pattern = 'Next.js App Router Architecture';
    defaultProjectName = 'nextjs-platform';
    startCommands = ['npm install', 'npm run dev'];
  } else if (textLower.includes('go') || textLower.includes('golang') || textLower.includes('.go')) {
    stack = ['Go (Golang)', 'Chi Router', 'gRPC', 'PostgreSQL'];
    pattern = 'Standard Go Project Layout';
    defaultProjectName = 'go-service';
    startCommands = ['go mod download', 'go run cmd/server/main.go'];
  } else if (textLower.includes('rust') || textLower.includes('.rs') || textLower.includes('cargo')) {
    stack = ['Rust', 'Axum', 'Tokio', 'SQLx'];
    pattern = 'Rust Layered Service Architecture';
    defaultProjectName = 'rust-service';
    startCommands = ['cargo build', 'cargo run'];
  }

  const files: GeneratedFile[] = [];

  // Generate appropriate configuration files
  if (stack[0].includes('Python')) {
    files.push({
      path: 'requirements.txt',
      description: 'Python package dependencies',
      content: `fastapi>=0.110.0\nuvicorn[standard]>=0.28.0\npydantic>=2.6.0\npydantic-settings>=2.2.0\nsqlalchemy>=2.0.28\nalembic>=1.13.1\npytest>=8.1.1\nhttpx>=0.27.0\npython-dotenv>=1.0.1\n`,
    });
    files.push({
      path: 'app/main.py',
      description: 'FastAPI Application Entrypoint',
      content: `from fastapi import FastAPI\nfrom fastapi.middleware.cors import CORSMiddleware\n\napp = FastAPI(\n    title="${defaultProjectName}",\n    version="1.0.0",\n    description="Generated from project architecture specification",\n)\n\napp.add_middleware(\n    CORSMiddleware,\n    allow_origins=["*"],\n    allow_credentials=True,\n    allow_methods=["*"],\n    allow_headers=["*"],\n)\n\n@app.get("/health")\nasync def health_check():\n    return {"status": "ok", "service": "${defaultProjectName}"}\n\n@app.get("/")\nasync def root():\n    return {"message": "Welcome to ${defaultProjectName} API"}\n`,
    });
  } else if (stack[0].includes('Go')) {
    files.push({
      path: 'go.mod',
      description: 'Go module declaration',
      content: `module ${defaultProjectName}\n\ngo 1.22\n\nrequire (\n\tgithub.com/go-chi/chi/v5 v5.0.12\n\tgithub.com/go-chi/cors v1.2.1\n)\n`,
    });
    files.push({
      path: 'cmd/server/main.go',
      description: 'Go server main entry point',
      content: `package main\n\nimport (\n\t"fmt"\n\t"net/http"\n\t"github.com/go-chi/chi/v5"\n\t"github.com/go-chi/chi/v5/middleware"\n)\n\nfunc main() {\n\tr := chi.NewRouter()\n\tr.Use(middleware.Logger)\n\tr.Use(middleware.Recoverer)\n\n\tr.Get("/health", func(w http.ResponseWriter, r *http.Request) {\n\t\tw.Write([]byte("{\\"status\\":\\"ok\\"}"))\n\t})\n\n\tfmt.Println("Server starting on :8080...")\n\thttp.ListenAndServe(":8080", r)\n}\n`,
    });
  } else {
    // Default Node / TS
    files.push({
      path: 'package.json',
      description: 'Project dependencies and scripts',
      content: JSON.stringify(
        {
          name: defaultProjectName,
          version: '1.0.0',
          private: true,
          scripts: {
            dev: stack[0].includes('Next') ? 'next dev' : 'tsx watch src/index.ts',
            build: stack[0].includes('Next') ? 'next build' : 'tsc',
            start: stack[0].includes('Next') ? 'next start' : 'node dist/index.js',
            test: 'jest',
          },
          dependencies: {
            dotenv: '^16.4.5',
            zod: '^3.23.8',
            ...(stack[0].includes('Next')
              ? { next: '^15.0.0', react: '^19.0.0', 'react-dom': '^19.0.0', 'lucide-react': '^0.441.0' }
              : { express: '^4.19.2', cors: '^2.8.5' }),
          },
          devDependencies: {
            '@types/node': '^20.16.5',
            typescript: '^5.6.2',
            ...(stack[0].includes('Next')
              ? { tailwindcss: '^3.4.11', postcss: '^8.4.47', '@types/react': '^19.0.0' }
              : { '@types/express': '^4.17.21', '@types/cors': '^2.8.17', tsx: '^4.19.0' }),
          },
        },
        null,
        2
      ),
    });

    files.push({
      path: 'tsconfig.json',
      description: 'TypeScript configuration',
      content: JSON.stringify(
        {
          compilerOptions: {
            target: 'ES2022',
            module: 'NodeNext',
            moduleResolution: 'NodeNext',
            strict: true,
            esModuleInterop: true,
            skipLibCheck: true,
            outDir: 'dist',
          },
          include: ['src/**/*', 'app/**/*'],
        },
        null,
        2
      ),
    });

    files.push({
      path: 'src/index.ts',
      description: 'Primary application entrypoint',
      content: `import express from 'express';\nimport cors from 'cors';\nimport dotenv from 'dotenv';\n\ndotenv.config();\n\nconst app = express();\nconst PORT = process.env.PORT || 3000;\n\napp.use(cors());\napp.use(express.json());\n\napp.get('/health', (req, res) => {\n  res.json({ status: 'ok', service: '${defaultProjectName}' });\n});\n\napp.get('/', (req, res) => {\n  res.json({ message: 'Welcome to ${defaultProjectName}' });\n});\n\napp.listen(PORT, () => {\n  console.log(\`Server is running on port \${PORT}\`);\n});\n`,
    });
  }

  // Add all user-extracted paths
  for (const extracted of extractedPaths) {
    if (!files.some((f) => f.path === extracted)) {
      const ext = extracted.split('.').pop() || '';
      let placeholderCode = `// Implementation for ${extracted}\n`;
      if (ext === 'ts' || ext === 'tsx') {
        placeholderCode = `export interface ${extracted.split('/').pop()?.replace(/[^a-zA-Z0-9]/g, '')}Props {\n  id?: string;\n}\n\nexport const handler = () => {\n  // TODO: Add implementation\n  return true;\n};\n`;
      } else if (ext === 'py') {
        placeholderCode = `"""Module: ${extracted}"""\n\ndef main():\n    pass\n`;
      } else if (ext === 'json') {
        placeholderCode = `{\n  "name": "${extracted}"\n}\n`;
      } else if (ext === 'md') {
        placeholderCode = `# ${extracted.replace('.md', '')}\n\nDocumentation and specifications for this module.\n`;
      }

      files.push({
        path: extracted,
        description: `Architecture module: ${extracted}`,
        content: placeholderCode,
      });
    }
  }

  if (includeDocker) {
    files.push({
      path: 'Dockerfile',
      description: 'Multi-stage container build definition',
      content: `FROM node:20-alpine AS base\nWORKDIR /app\nCOPY package*.json ./\nRUN npm install\nCOPY . .\nRUN npm run build\nEXPOSE 3000\nCMD ["npm", "start"]\n`,
    });
    files.push({
      path: 'docker-compose.yml',
      description: 'Local services orchestration',
      content: `version: '3.8'\nservices:\n  app:\n    build: .\n    ports:\n      - "3000:3000"\n    environment:\n      - NODE_ENV=development\n`,
    });
  }

  if (includeCICD) {
    files.push({
      path: '.github/workflows/ci.yml',
      description: 'GitHub Actions Continuous Integration workflow',
      content: `name: CI\non: [push, pull_request]\njobs:\n  build-and-test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 20\n      - run: npm ci\n      - run: npm test --if-present\n`,
    });
  }

  files.push({
    path: '.env.example',
    description: 'Environment variable template',
    content: `# Server Configuration\nPORT=3000\nNODE_ENV=development\n\n# Secrets\nAPI_SECRET_KEY=change-this-in-production\n`,
  });

  files.push({
    path: '.gitignore',
    description: 'Git ignore rules',
    content: `node_modules\ndist\n.env\n.DS_Store\ncoverage\n*.log\nvenv\n__pycache__\n`,
  });

  files.push({
    path: 'README.md',
    description: 'Project overview and setup instructions',
    content: `# ${defaultProjectName}\n\nGenerated with **Project Architecture to Laptop Builder**.\n\n## 📋 Overview\n- **Pattern**: ${pattern}\n- **Stack**: ${stack.join(', ')}\n\n## 🚀 Getting Started on Laptop\n\`\`\`bash\n${startCommands.join('\n')}\n\`\`\`\n`,
  });

  return {
    projectName: defaultProjectName,
    projectTitle: `${defaultProjectName} Scaffolding`,
    summary: `Architecture scaffolded with ${files.length} files across ${stack.join(', ')}.`,
    architecturePattern: pattern,
    techStack: stack,
    quickStartCommands: startCommands,
    files,
  };
}
