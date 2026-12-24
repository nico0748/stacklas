import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeVersion, diffVersion, shouldAdopt, latestTag, isPrerelease, compareVersions } from '../src/lib/version.mjs';

test('接頭辞・接尾辞を外す', () => {
  const cases = {
    'docker-v29.10.2': '29.10.2', 'autopsy-4.23.1': '4.23.1', 'Ghidra_12.2_build': '12.2', 'maven-3.10.3': '3.10.3',
    'pmd_releases/7.30.0': '7.30.0', 'swift-6.4.4-RELEASE': '6.4.4', 'helm-chart-3.0.0': '3.0.0', '3.4.4-rtm': '3.4.4',
    'v1.2.3': '1.2.3', '19.2.0': '19.2.0', 'dev-2026-12': '2026-12', C23: 'C23', '2026.12.0-353': '2026.12.0-353', '1.0.0-rc.1': '1.0.0-rc.1',
  };
  for (const [a, b] of Object.entries(cases)) assert.equal(normalizeVersion(a), b, a);
});

test('変化を分類する', () => {
  const cases = [
    ['29.9.3', '29.10.2', 'minor'], ['docker-v29.10.2', '29.10.2', 'none'], ['1.3.0-rc3', '1.3.0', 'patch'],
    ['18.3.1', '19.0.0', 'major'], ['1.2', '1.2.0', 'none'], ['1.2', '1.2.1', 'patch'],
    ['2026.12.14', '2026.12.15', 'date'], ['2026.12.0-353', '2026.12.0-360', 'date'],
    ['3.10.1', '2.19.9', 'none'], ['2.19.9', '3.10.1', 'major'], ['1.0.0', '1.1.0-beta.1', 'none'],
    ['27.0.0-alpha.0.5.0', '26.15.1', 'rebase'], ['1.0.0-beta.1', '1.0.0-beta.2', 'patch'], ['1.0b1', '1.0b2', 'patch'],
    ['C17', 'C23', 'text'], [undefined, '1.0', 'none'], ['1.0', undefined, 'none'],
  ];
  for (const [a, b, want] of cases) assert.equal(diffVersion(a, b), want, `${a} → ${b}`);
  assert.equal(diffVersion('26.1', '26.2', 'calver'), 'date');
});

test('一時的に旧系列へ戻っても、更新として数えない', () => {
  assert.equal(diffVersion('3.10.1', '2.19.9'), 'none');
  assert.equal(diffVersion('3.10.1', '3.10.1'), 'none');
});

test('自動取得はプレリリースと後退を採用しない', () => {
  assert.equal(shouldAdopt('3.10.1', '2.19.9'), false);
  assert.equal(shouldAdopt('26.15.1', '27.0.0-alpha.0.5.0'), false);
  assert.equal(shouldAdopt('27.0.0-alpha.0.5.0', '26.15.1'), true);
  assert.equal(shouldAdopt(undefined, '1.0.0-beta.1'), true);
  assert.equal(shouldAdopt('1.0.0', '1.0.1'), true);
});

test('タグから最新の安定版を選ぶ', () => {
  assert.deepEqual(latestTag(['v2.4.1', 'gradle/8.10.0', 'gradle/8.9.0', 'maven/3.12.0'], '^gradle/(\\d+\\.\\d+\\.\\d+)$'), { tag: 'gradle/8.10.0', version: '8.10.0' });
  assert.equal(latestTag(['11.0.0-preview.2', '10.0.1'], '.*').version, '10.0.1');
  assert.equal(latestTag(['x'], '^v\\d'), null);
});

test('収録データの版はすべて自分自身と等しく比較できる', () => {
  const { entries } = JSON.parse(readFileSync(new URL('../src/data/meta.json', import.meta.url), 'utf8'));
  for (const [id, m] of Object.entries(entries)) {
    if (!m.version) continue;
    assert.equal(compareVersions(m.version.value, normalizeVersion(m.version.value)), 0, `${id}: ${m.version.value}`);
    isPrerelease(m.version.value);
  }
});
