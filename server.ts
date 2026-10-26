import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { parseArchitectureLocally } from './localScaffolder';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Helper to initialize GoogleGenAI with telemetry header
function getGeminiClient(customApiKey?: string): GoogleGenAI {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  return new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Helper to add timeout to promises
function withTimeout<T>(promise: Promise<T>, ms: number, errorMsg: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(errorMsg)), ms)),
  ]);
}

// Helper to wait
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Candidate models in order of stability, speed, and capability
// gemini-3.5-flash-lite and gemini-2.5-flash are exceptionally fast & reliable for large architecture generation
const MODEL_FALLBACK_LIST = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-3.5-flash',
];

// API: Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API: Analyze & Generate Project Architecture with resilient retry & multi-model fallback
app.post('/api/generate-architecture', async (req, res) => {
  const {
    prompt,
    textArchitecture,
    imageBase64,
    imageMimeType = 'image/png',
    techStackPreference,
    includeDocker = true,
    includeCICD = true,
    includeTests = true,
    codeCompleteness = 'full',
  } = req.body;

  const apiKey =
    (req.headers['x-gemini-api-key'] as string) ||
    req.body?.customApiKey ||
    process.env.GEMINI_API_KEY;

  const systemInstruction = `You are a Principal Software Architect and Project Scaffolding Engine.
Your job is to examine an uploaded architecture diagram image, whiteboard sketch, screenshot of a file tree, or textual project structure/specification, and produce a complete, production-grade project architecture.

Rules for output generation:
1. Identify all folders and files required for the project based on the input.
2. Produce clean relative paths for every file (e.g. "src/components/Header.tsx", "backend/api/routes.py", "docker-compose.yml", "package.json", "README.md", ".gitignore").
3. For key configuration and code files, provide REALISTIC, COMPREHENSIVE, and FUNCTIONAL starter code (imports, interfaces, server setups, routes, components, dependencies). If the architecture input is very large (many services or complex layers), provide full runnable code for core entrypoints, configs, and primary services, and clean functional skeletons for secondary modules so the response completes quickly and completely.
4. Include appropriate configuration files like package.json, requirements.txt, tsconfig.json, .env.example, Dockerfile, docker-compose.yml, README.md, etc. as appropriate for the detected tech stack.
5. If the user provided additional preferences (e.g. includeDocker: ${includeDocker}, includeCICD: ${includeCICD}, includeTests: ${includeTests}, techStackPreference: "${techStackPreference || 'auto-detect'}"), strictly adhere to them.
6. Provide accurate setup commands, tech stack labels, architecture pattern summary, and project name.`;

  const promptMessage = `Please analyze the provided project architecture input (image and/or text) and generate the exact project scaffolding and file structure.

User Request / Notes: ${prompt || 'Generate full project architecture and boilerplate files based on the input.'}
${techStackPreference ? `Tech Stack Preference: ${techStackPreference}` : ''}
${textArchitecture ? `\n--- Architecture Specification / Text / File Tree ---\n${textArchitecture}\n--- End Specification ---` : ''}

Generate the complete list of files with their full relative path and comprehensive starter code.`;

  const contents: any[] = [];

  if (imageBase64) {
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    contents.push({
      inlineData: {
        data: cleanBase64,
        mimeType: imageMimeType,
      },
    });
  }

  contents.push({
    text: promptMessage,
  });

  const requestPayload = contents.length === 1 ? contents[0].text : { parts: contents };

  const schemaConfig = {
    systemInstruction,
    temperature: 0.2,
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        projectName: {
          type: Type.STRING,
          description: 'Normalized directory name for the project, e.g. "my-saas-platform" or "ecommerce-api"',
        },
        projectTitle: {
          type: Type.STRING,
          description: 'Human-readable title of the project',
        },
        summary: {
          type: Type.STRING,
          description: 'High level summary of the architecture and layers',
        },
        architecturePattern: {
          type: Type.STRING,
          description: 'E.g. "Clean Architecture", "Modular Monolith", "Next.js 15 Full-Stack App Router", "Microservices", "MVC", "Event-Driven"',
        },
        techStack: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'List of technologies, frameworks, and databases used',
        },
        quickStartCommands: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Terminal commands needed to install and run the project after building it',
        },
        files: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              path: {
                type: Type.STRING,
                description: 'Relative file path inside the project root, e.g. "src/index.ts" or "backend/app/main.py"',
              },
              description: {
                type: Type.STRING,
                description: 'Short purpose of this file',
              },
              content: {
                type: Type.STRING,
                description: 'The complete starter code or configuration text for this file',
              },
              isExecutable: {
                type: Type.BOOLEAN,
                description: 'True if script should have execute permissions',
              },
            },
            required: ['path', 'content', 'description'],
          },
        },
      },
      required: [
        'projectName',
        'projectTitle',
        'summary',
        'architecturePattern',
        'techStack',
        'quickStartCommands',
        'files',
      ],
    },
  };

  // If API key is available, attempt multi-model generation with backoff
  if (apiKey) {
    const ai = getGeminiClient(apiKey);

    for (const modelName of MODEL_FALLBACK_LIST) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          console.log(`[ArchitectureBuilder] Trying model ${modelName} (attempt ${attempt})...`);
          const response = await withTimeout(
            ai.models.generateContent({
              model: modelName,
              contents: requestPayload,
              config: schemaConfig,
            }),
            35000,
            `Model ${modelName} call timed out after 35s`
          );

          const responseText = response.text;
          if (responseText) {
            const parsedData = JSON.parse(responseText);
            console.log(`[ArchitectureBuilder] Successfully generated with ${modelName}`);
            return res.json({
              success: true,
              data: parsedData,
              modelUsed: modelName,
            });
          }
        } catch (err: any) {
          const isRateOrDemandError =
            err?.message?.includes('503') ||
            err?.message?.includes('429') ||
            err?.message?.includes('high demand') ||
            err?.message?.includes('UNAVAILABLE') ||
            err?.status === 'UNAVAILABLE';

          console.warn(`[ArchitectureBuilder] Model ${modelName} attempt ${attempt} failed: ${err.message}`);

          if (isRateOrDemandError && attempt < 2) {
            // Wait 1s before retrying same model
            await delay(1000 * attempt);
            continue;
          }
          // Otherwise try next model in fallback list
          break;
        }
      }
    }
  }

  // Graceful Local Scaffolder Fallback (Ensures 100% uptime even during Google API 503 spikes)
  console.log('[ArchitectureBuilder] Activating intelligent local architecture parser fallback...');
  try {
    const fallbackScaffold = parseArchitectureLocally(
      textArchitecture || prompt || 'project-structure',
      prompt || '',
      techStackPreference,
      includeDocker,
      includeCICD,
      includeTests
    );

    return res.json({
      success: true,
      data: fallbackScaffold,
      isFallback: true,
      notice: 'Architecture generated using local project architect engine during high model demand.',
    });
  } catch (localError: any) {
    console.error('Local fallback failed:', localError);
    return res.status(500).json({
      success: false,
      error: 'Could not generate architecture. Please check your input and try again.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Project Architecture Builder server running on http://localhost:${PORT}`);
  });
}

startServer();
