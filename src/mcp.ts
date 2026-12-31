// The MCP server the chat talks to. Reading is marked read only, so it runs straight away.
// Booking changes data, so the chat asks the person to approve it first.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { bookCallback, type Followup, waiting } from './followups.ts';

const reply = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });

export function createMcpServer(list: Followup[], now: () => Date = () => new Date()): McpServer {
  const server = new McpServer({ name: 'followup-desk', version: '0.1.0' });

  server.registerTool(
    'list_waiting',
    {
      description: 'People still waiting for a follow-up, longest wait first. Also returns today\'s date.',
      inputSchema: { quietDays: z.number().int().min(0).default(0).describe('Days since the last contact.') },
      annotations: { readOnlyHint: true },
    },
    ({ quietDays }) => reply({ today: now().toISOString().slice(0, 10), people: waiting(list, quietDays, now()) }),
  );

  server.registerTool(
    'book_callback',
    {
      description: 'Book a callback date for one person.',
      inputSchema: { id: z.number().int(), date: z.string().describe('YYYY-MM-DD') },
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    ({ id, date }) => reply(bookCallback(list, id, date, now())),
  );

  return server;
}
