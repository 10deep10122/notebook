import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sourceRoot = join(projectRoot, 'dist');
const outputRoot = join(projectRoot, 'site-dist');
const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [path];
  }));
  return nested.flat();
}

const assets = {};
for (const file of await listFiles(sourceRoot)) {
  const path = `/${relative(sourceRoot, file).split(sep).join('/')}`;
  const bytes = await readFile(file);
  assets[path] = {
    body: bytes.toString('base64'),
    type: contentTypes[extname(file).toLowerCase()] || 'application/octet-stream'
  };
}

const worker = `const ASSETS = ${JSON.stringify(assets)};

const json = (value, status = 200) => new Response(JSON.stringify(value), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

const pause = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

function visitorIsSignedIn(request) {
  return Boolean(request.headers.get('oai-authenticated-user-id'));
}

async function generateWithGemini(request, env) {
  if (!env.GEMINI_API_KEY) return json({ error: 'Gemini er ikke konfigureret i cloudmiljøet.' }, 503);
  if (!visitorIsSignedIn(request) && env.ALLOW_ANONYMOUS_AI !== 'true') return json({ error: 'Du skal være logget ind på den hostede NordNote-side.' }, 401);
  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > 120000) return json({ error: 'AI-forespørgslen er for stor.' }, 413);

  let input;
  try { input = await request.json(); }
  catch { return json({ error: 'Ugyldig AI-forespørgsel.' }, 400); }

  const prompt = String(input.prompt || '').slice(0, 60000);
  const systemInstruction = String(input.systemInstruction || '').slice(0, 6000);
  const requestedModel = /^[a-zA-Z0-9._-]+$/.test(input.model || '') ? input.model : '';
  if (!prompt) return json({ error: 'AI-forespørgslen er tom.' }, 400);

  const models = [...new Set([
    requestedModel,
    env.GEMINI_MODEL,
    'gemini-flash-latest',
    'gemini-flash-lite-latest'
  ].filter(Boolean))];
  const body = JSON.stringify({
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.35, maxOutputTokens: 1800 }
  });
  let lastError = 'Gemini svarede ikke.';
  let lastStatus = 502;

  for (let index = 0; index < models.length; index += 1) {
    const model = models[index];
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await fetch(
        'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(env.GEMINI_API_KEY),
        { method: 'POST', headers: { 'content-type': 'application/json' }, body }
      );
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        const text = data.candidates?.[0]?.content?.parts?.map(part => part.text).join('\\n');
        if (text) return json({ text, model: data.modelVersion || model });
        lastError = 'Gemini returnerede et tomt svar.';
        lastStatus = 502;
        break;
      }
      lastError = data.error?.message || 'Gemini-fejl ' + response.status;
      lastStatus = response.status;
      if (![429, 503].includes(response.status)) break;
      if (attempt === 0) await pause(450 + (index * 150));
    }
  }

  const safeStatus = [400, 401, 403, 404, 429, 503].includes(lastStatus) ? lastStatus : 502;
  return json({ error: lastError }, safeStatus);
}

function serveAsset(pathname) {
  const path = pathname === '/' || pathname.endsWith('/') ? '/index.html' : pathname;
  const asset = ASSETS[path];
  if (!asset) return new Response('Ikke fundet', { status: 404 });
  const binary = atob(asset.body);
  const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
  const headers = {
    'content-type': asset.type,
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
    'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://api.github.com",
    'cache-control': path.endsWith('.png') ? 'public, max-age=86400' : 'no-cache'
  };
  return new Response(bytes, { headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/gemini/status' && request.method === 'GET') {
      return json({ configured: Boolean(env.GEMINI_API_KEY) });
    }
    if (url.pathname === '/api/gemini' && request.method === 'POST') {
      return generateWithGemini(request, env);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Metode ikke tilladt', { status: 405 });
    return serveAsset(url.pathname);
  }
};
`;

await rm(outputRoot, { recursive: true, force: true });
await mkdir(join(outputRoot, 'dist', 'server'), { recursive: true });
await mkdir(join(outputRoot, '.openai'), { recursive: true });
await writeFile(join(outputRoot, 'dist', 'server', 'index.js'), worker);
await writeFile(join(outputRoot, '.openai', 'hosting.json'), await readFile(join(projectRoot, '.openai', 'hosting.json')));
console.log(`Built Sites Worker with ${Object.keys(assets).length} embedded assets.`);
