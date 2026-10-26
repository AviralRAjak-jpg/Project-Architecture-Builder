import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
});

async function run() {
  const t0 = Date.now();
  console.log('Sending streaming request to gemini-2.5-flash...');
  try {
    const res = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: 'Generate a JSON structure for 5 files of a react app.',
    });
    let first = true;
    for await (const chunk of res) {
      if (first) {
        console.log('First chunk received in', Date.now() - t0, 'ms');
        first = false;
      }
      process.stdout.write(chunk.text || '');
    }
    console.log('\nStream completed in', (Date.now() - t0)/1000, 's');
  } catch (e: any) {
    console.error('Streaming error:', e);
  }
}
run();
