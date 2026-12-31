import assert from 'node:assert/strict';
import test from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { bookCallback, sampleFollowups, waiting } from '../src/followups.ts';
import { createMcpServer } from '../src/mcp.ts';

const today = new Date('2027-01-01T09:00:00Z');

test('the longest wait comes first and recent contacts are left out', () => {
  assert.deepEqual(waiting(sampleFollowups(), 7, today).map((p) => p.id), [1, 3]);
});

test('a booked person leaves the waiting list', () => {
  const list = sampleFollowups();
  bookCallback(list, 1, '2027-01-04', today);
  assert.deepEqual(waiting(list, 7, today).map((p) => p.id), [3]);
});

test('bad bookings are refused and change nothing', () => {
  const list = sampleFollowups();
  for (const [id, date] of [[99, '2027-01-04'], [1, '2027-02-30'], [1, 'Monday'], [1, '2026-12-01']] as const) {
    assert.ok('error' in bookCallback(list, id, date, today), `${id} ${date}`);
  }
  assert.deepEqual(list, sampleFollowups());
});

test('an MCP client sees both tools and only the read is marked read only', async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createMcpServer(sampleFollowups(), () => today).connect(serverSide);
  const client = new Client({ name: 'test', version: '1.0.0' });
  await client.connect(clientSide);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((t) => [t.name, t.annotations?.readOnlyHint]), [['list_waiting', true], ['book_callback', false]]);
  await client.close();
});
