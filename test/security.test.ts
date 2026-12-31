import assert from 'node:assert/strict';
import test from 'node:test';
import { isLocalRequest } from '../src/security.ts';

test('only this computer and this page are answered', () => {
  assert.ok(isLocalRequest({ host: 'localhost:3000' }, 3000));
  assert.ok(isLocalRequest({ host: '127.0.0.1:3000', origin: 'http://127.0.0.1:3000' }, 3000));
  assert.ok(!isLocalRequest({ host: 'evil.example:3000', origin: 'http://evil.example:3000' }, 3000));
  assert.ok(!isLocalRequest({ host: 'localhost:3000', origin: 'https://evil.example' }, 3000));
  assert.ok(!isLocalRequest({ host: 'localhost:3000', origin: 'null' }, 3000));
});
