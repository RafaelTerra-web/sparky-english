// Isolated, localhost-only visual fixture. No production account or credential is used.
import { createServer, request } from 'node:http';
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { seal } from '../src/lib/auth-session.ts';
import { pcm16ToWav } from '../src/lib/eltis-gemini-shared.ts';

if (process.env.VERCEL) throw new Error('The visual fixture must never run on Vercel.');
process.env.SPARKY_SESSION_SECRET = randomBytes(32).toString('hex');
process.env.SPARKY_ALLOWED_EMAILS = 'preview@example.test';
process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3201';
process.env.SPARKY_DURABLE_PROGRESS = 'false';
process.env.BLOB_READ_WRITE_TOKEN = '';
process.env.SPARKY_MUSIC_STORAGE = 'local';
process.env.R2_ACCESS_KEY_ID = '';
process.env.R2_SECRET_ACCESS_KEY = '';
process.env.R2_UPLOAD_ACCESS_KEY_ID = '';
process.env.R2_UPLOAD_SECRET_ACCESS_KEY = '';
process.env.SUPABASE_SERVICE_ROLE_KEY = '';
process.env.GEMINI_API_KEY = '';
process.env.GEMINI_LESSON_OPENING_API_KEY = '';
process.env.OPENAI_API_KEY = '';
process.env.VERCEL_GIT_COMMIT_SHA = '';
process.env.VERCEL_DEPLOYMENT_ID = '';
process.env.VERCEL_ENV = '';
process.env.SPARKY_ONBOARDING_ENABLED = 'false';
const token = await seal({ sub: 'local-visual-fixture', email: 'preview@example.test', name: 'Estudante' }, 'session', 3600);
const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', '3200'], { env: { ...process.env, NODE_ENV: 'production' }, stdio: ['ignore', 'pipe', 'inherit'] });
let authenticated = true;
const openingAudio = pcm16ToWav(Buffer.alloc(24000 * 2 * 12));
const proxy = createServer((incoming, outgoing) => {
  // WebKit's native media loader can bypass Playwright request interception.
  if (incoming.method === 'GET' && incoming.url?.startsWith('/api/lesson-opening-audio?')) {
    const range = incoming.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const first = range ? Number(range[1]) : 0;
    const last = range?.[2] ? Math.min(Number(range[2]), openingAudio.length - 1) : openingAudio.length - 1;
    const headers = { 'Content-Type': 'audio/wav', 'Content-Length': String(last - first + 1), 'Accept-Ranges': 'bytes' };
    if (range) headers['Content-Range'] = `bytes ${first}-${last}/${openingAudio.length}`;
    outgoing.writeHead(range ? 206 : 200, headers);
    outgoing.end(openingAudio.subarray(first, last + 1));
    return;
  }
  if (incoming.url === '/api/session' && incoming.method === 'DELETE') authenticated = false;
  const headers = { ...incoming.headers };
  if (authenticated) headers.cookie = `${headers.cookie || ""}; __Host-sparky_session=${token}`;
  // The local app resolves its trusted origin from this fixture's runtime
  // NEXT_PUBLIC_SITE_URL. Preserve the browser's localhost Origin for writes.
  const upstream = request({ hostname: '127.0.0.1', port: 3200, path: incoming.url, method: incoming.method, headers }, (response) => {
    outgoing.writeHead(response.statusCode || 500, response.headers); response.pipe(outgoing);
  });
  upstream.on('error', () => { outgoing.writeHead(503); outgoing.end('A prévia está iniciando. Atualize em instantes.'); });
  incoming.pipe(upstream);
});
proxy.listen(3201, '127.0.0.1', () => console.log('Local test account: http://localhost:3201 — no production authentication is bypassed.'));
child.stdout.on('data', (chunk) => process.stdout.write(chunk));
function stop() { proxy.close(); child.kill(); }
process.on('SIGINT', () => { stop(); process.exit(0); });
process.on('SIGTERM', () => { stop(); process.exit(0); });
child.on('exit', () => { proxy.close(); });
