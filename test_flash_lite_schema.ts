import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
});

const schema = {
  type: Type.OBJECT,
  properties: {
    projectName: { type: Type.STRING },
    projectTitle: { type: Type.STRING },
    summary: { type: Type.STRING },
    architecturePattern: { type: Type.STRING },
    techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
    quickStartCommands: { type: Type.ARRAY, items: { type: Type.STRING } },
    files: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          path: { type: Type.STRING },
          description: { type: Type.STRING },
          content: { type: Type.STRING },
        },
        required: ['path', 'content', 'description']
      }
    }
  },
  required: ['projectName', 'projectTitle', 'summary', 'architecturePattern', 'techStack', 'quickStartCommands', 'files']
};

async function run() {
  const t0 = Date.now();
  console.log('Testing gemini-3.5-flash-lite with schema...');
  try {
    const res = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: 'Generate 6 core files for a Next.js 15 app.',
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      }
    });
    console.log('gemini-3.5-flash-lite SUCCESS in', (Date.now() - t0)/1000, 's, files:', JSON.parse(res.text).files?.length);
  } catch (e: any) {
    console.log('gemini-3.5-flash-lite FAILED:', e.message);
  }
}
run();
