// Serves the page and the MCP endpoint on one port. The list lives in memory and resets on restart.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { sampleFollowups } from './followups.ts';
import { createMcpServer } from './mcp.ts';
import { isLocalRequest, MAX_BODY_BYTES, SECURITY_HEADERS } from './security.ts';

const PORT = Number(process.env.PORT ?? 3000);
const list = sampleFollowups();
const PAGES = new Map<string, [string, string]>([
  ['/', ['index.html', 'text/html']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/free-mode.js', ['free-mode.js', 'text/javascript']],
]);
// The chat library is served from node_modules, at the exact version the lock file records, not from a CDN.
const VENDOR = new URL('../node_modules/@tensorpass/aiconnect-elements/dist/', import.meta.url);

createServer(async (request, response) => {
  try {
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) response.setHeader(name, value);
    // Only this computer and this page get an answer.
    if (!isLocalRequest(request.headers, PORT)) {
      response.writeHead(403).end();
      return;
    }
    const path = request.url?.split('?')[0] ?? '';
    const vendor = /^\/vendor\/(aiconnect-[a-z-]+\.js)$/.exec(path)?.[1];
    if (request.url === '/api/mcp' && request.method === 'POST') {
      // A tool call is tiny, so anything large or of unknown size is refused.
      const size = Number(request.headers['content-length']);
      if (!Number.isInteger(size) || size > MAX_BODY_BYTES) {
        response.writeHead(413).end();
        return;
      }
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      const server = createMcpServer(list);
      response.on('close', () => void server.close());
      await server.connect(transport);
      await transport.handleRequest(request, response);
    } else if (request.url === '/api/followups' && request.method === 'GET') {
      const body = JSON.stringify({ today: new Date().toISOString().slice(0, 10), people: list });
      response.writeHead(200, { 'content-type': 'application/json' }).end(body);
    } else if (PAGES.has(path) && request.method === 'GET') {
      const [file, type] = PAGES.get(path)!;
      const content = await readFile(new URL(`../public/${file}`, import.meta.url));
      response.writeHead(200, { 'content-type': `${type}; charset=utf-8` }).end(content);
    } else if (vendor && request.method === 'GET') {
      const content = await readFile(new URL(vendor, VENDOR)).catch(() => null);
      response.writeHead(content ? 200 : 404, { 'content-type': 'text/javascript; charset=utf-8' }).end(content);
    } else {
      response.writeHead(request.url === '/api/mcp' ? 405 : 404).end();
    }
  } catch (error) {
    console.error(error);
    if (!response.headersSent) {
      response.writeHead(500).end();
    }
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Follow-up desk on http://localhost:${PORT}`));
