import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const cwd = mkdtempSync(join(tmpdir(), 'lint-fixture-'));
function run(status, ...args) {
  const result = spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });
  assert.equal(result.status, status, result.stderr + result.stdout);
  return result.stdout;
}

try {
  copyFileSync('bunfig.toml', join(cwd, 'bunfig.toml'));
  writeFileSync(
    join(cwd, 'probe.tsx'),
    `
import { useState } from 'react';
import Image from 'next/image';
const _unused = 1;
const { dropped, ...rest } = { dropped: 1, n: 2 };
export function Probe({ enabled }: { enabled: any }) {
  if (enabled) useState(0);
  return <div><Image src="/probe" /><script src="/probe.js" />
    {[rest.n].map((n) => <span>{n}</span>)}</div>;
}`
  );
  const [report] = JSON.parse(run(1, 'lint', '--no-script', '--format=json', 'probe.tsx'));
  for (const id of [
    '@next/next/no-sync-scripts',
    'react-hooks/rules-of-hooks',
    'react/jsx-key',
    '@typescript-eslint/no-explicit-any',
  ]) {
    assert(
      report.messages.some((m) => m.ruleId === id && m.severity === 2),
      id
    );
  }
  assert(report.messages.some((m) => m.ruleId === 'jsx-a11y/alt-text' && m.severity === 1));
  assert.equal(
    report.messages.filter(
      (m) => m.ruleId === '@typescript-eslint/no-unused-vars' && m.severity === 1
    ).length,
    2
  );
  const markdown = join(cwd, 'example.md');
  writeFileSync(markdown, '```js\r\nconst s = "text"\r\n```\r\n');
  run(1, 'fmt', '--no-script', '--check', 'example.md');
  run(0, 'fmt', '--no-script', 'example.md');
  assert.equal(readFileSync(markdown, 'utf8'), "```js\nconst s = 'text';\n```\n");
  run(0, 'fmt', '--no-script', '--check', 'example.md');
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
