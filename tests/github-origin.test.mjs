// Regression test for the fork distribution: CLI, update checks and skill
// notices must use the fork repository as origin, never upstream's npm.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { fetchLatestVersion } from '../lib/commands/update.js';

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const FORK_URL = 'https://raw.githubusercontent.com/marcello-morsello/reversa/main/package.json';

test('update checks the fork package.json on GitHub, not upstream npm', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    calls.push(String(url));
    return { ok: true, json: async () => ({ version: '9.9.9' }) };
  });

  const version = await fetchLatestVersion();

  assert.equal(version, '9.9.9');
  assert.deepEqual(calls, [FORK_URL]);
});

test('CLI help tells the user to run the fork spec and points to the fork repo', () => {
  const bin = fileURLToPath(new URL('../bin/reversa.js', import.meta.url));
  const result = spawnSync(process.execPath, [bin, '--help'], { encoding: 'utf8' });

  assert.equal(result.status, 0);
  assert.match(result.stdout, /npx github:marcello-morsello\/reversa <comando>/);
  assert.match(result.stdout, /https:\/\/github\.com\/marcello-morsello\/reversa/);
  assert.doesNotMatch(result.stdout, /npx reversa\b/);
  assert.doesNotMatch(result.stdout, /github\.com\/sandeco\/reversa/);
});

test('version notice in agents and docs uses the fork origin', () => {
  const skill = read('agents/reversa/SKILL.md');
  assert.match(skill, new RegExp(FORK_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(skill, /npx github:marcello-morsello\/reversa update/);
  assert.doesNotMatch(skill, /registry\.npmjs\.org\/reversa\/latest/);
});

test('package version is ahead of the upstream npm release', () => {
  const { version } = JSON.parse(read('package.json'));
  assert.match(version, /^1\.3\.8-ma2is\.\d+$/);
});
