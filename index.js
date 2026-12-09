import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const port = Number(process.env.PORT || 3000);
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.ico':'image/x-icon' };
const demoGames = [
  { id:'rdr2', title:'Red Dead Redemption 2', platforms:['PlayStation','Xbox','PC'], genre:'Open World', tag:'Panduan', description:'Panduan cerita, aktivitas, dan referensi fitur game.' },
  { id:'gta5', title:'Grand Theft Auto V', platforms:['PlayStation','Xbox','PC'], genre:'Open World', tag:'Kode resmi', description:'Referensi kode bawaan dan panduan permainan.' },
  { id:'sims4', title:'The Sims 4', platforms:['PlayStation','Xbox','PC'], genre:'Simulation', tag:'Panduan', description:'Panduan build, kebutuhan Sim, dan ekspansi.' },
  { id:'minecraft', title:'Minecraft', platforms:['PlayStation','Xbox','Switch','PC'], genre:'Sandbox', tag:'Referensi', description:'Referensi crafting, mobs, dan mekanik permainan.' }
];

async function getGames() {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return { data: demoGames, source: 'demo' };
  const response = await fetch(`${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/games?select=id,title,platforms,genre,tag,description&is_published=eq.true&order=title.asc`, {
    headers: { apikey: SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` }
  });
  if (!response.ok) throw new Error(`Database request failed (${response.status})`);
  return { data: await response.json(), source: 'database' };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (url.pathname === '/health') {
    res.writeHead(200, { 'content-type':'application/json' });
    return res.end(JSON.stringify({ status:'ok', app:'CheatHub' }));
  }
  if (url.pathname === '/api/health') {
    res.writeHead(200, { 'content-type':'application/json' });
    return res.end(JSON.stringify({ status:'ok', databaseConfigured:Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) }));
  }
  if (url.pathname === '/api/games' && req.method === 'GET') {
    try {
      const result = await getGames();
      res.writeHead(200, { 'content-type':'application/json', 'cache-control':'public, max-age=60' });
      return res.end(JSON.stringify(result));
    } catch (error) {
      res.writeHead(502, { 'content-type':'application/json' });
      return res.end(JSON.stringify({ error:'Tidak dapat mengambil data game dari database.' }));
    }
  }
  if (url.pathname === '/mcp') {
    res.writeHead(200, { 'content-type':'application/json' });
    return res.end(JSON.stringify({ name:'CheatHub', status:'online', protocol:'MCP endpoint scaffold' }));
  }
  const requested = normalize(decodeURIComponent(url.pathname)).replace(/^([.][.][/\\])+/, '');
  const filePath = join(dist, requested === '/' ? 'index.html' : requested);
  try {
    const body = await readFile(filePath);
    res.writeHead(200, { 'content-type':mime[extname(filePath)] || 'application/octet-stream' });
    return res.end(body);
  } catch {
    try {
      const body = await readFile(join(dist, 'index.html'));
      res.writeHead(200, { 'content-type':'text/html; charset=utf-8' });
      return res.end(body);
    } catch {
      res.writeHead(503, { 'content-type':'text/plain; charset=utf-8' });
      return res.end('CheatHub is starting.');
    }
  }
});
server.listen(port, '0.0.0.0', () => process.stdout.write(`CheatHub listening on ${port}\n`));
