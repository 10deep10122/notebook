import { access, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputRoot = join(projectRoot, 'site-dist');
await access(join(outputRoot, 'dist', 'server', 'index.js'));
const hosting = JSON.parse(await readFile(join(outputRoot, '.openai', 'hosting.json'), 'utf8'));
if (!hosting.project_id || hosting.static) throw new Error('Sites Worker hosting.json er ugyldig.');
const worker = await readFile(join(outputRoot, 'dist', 'server', 'index.js'), 'utf8');
if (!worker.includes('GEMINI_API_KEY') || !worker.includes('/api/gemini')) throw new Error('Gemini-proxyen mangler i Worker-outputtet.');
console.log('Sites Worker artifact is valid.');
