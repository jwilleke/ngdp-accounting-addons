import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

interface Lockfile {
  packages: Record<string, { version?: string }>;
}

const lock = JSON.parse(
  readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8')
) as Lockfile;

const versionsOf = (name: string): string[] =>
  Object.entries(lock.packages)
    .filter(([path]) => path === `node_modules/${name}` || path.endsWith(`/node_modules/${name}`))
    .map(([, entry]) => entry.version ?? '');

const atLeast = (version: string, floor: string): boolean => {
  const have = version.split('.').map(Number);
  const want = floor.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (have[i] !== want[i]) return have[i] > want[i];
  }
  return true;
};

describe('package-lock.json', () => {
  test('locks no vite below 8.3.7', () => {
    const versions = versionsOf('vite');
    expect(versions.length).toBeGreaterThan(0);
    for (const v of versions) expect(atLeast(v, '8.3.7'), `vite ${v}`).toBe(true);
  });

  test('locks no css-what below 8.1.0', () => {
    const versions = versionsOf('css-what');
    expect(versions.length).toBeGreaterThan(0);
    for (const v of versions) expect(atLeast(v, '8.1.0'), `css-what ${v}`).toBe(true);
  });
});
