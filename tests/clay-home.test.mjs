import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const html = read('index.html');

test('the clay homepage loads nothing from other companies', () => {
  assert.match(html, /default-src 'none'/);
  for (const file of ['index.html', ...readdirSync(resolve(root, 'clay')).filter((f) => /\.(?:html|css|js)$/.test(f) && f !== 'three.min.js').map((f) => `clay/${f}`)]) {
    assert.doesNotMatch(read(file), /googleapis|jsdelivr|cdnjs|unpkg/, file);
  }
});

test('every local file the homepage needs exists', () => {
  for (const [, ref] of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
    const path = ref.split(/[?#]/)[0].slice(1);
    if (path) assert.ok(existsSync(resolve(root, path)), `missing ${path}`);
  }
});

test('the homepage keeps the services page, legal pages and approval promise in reach', () => {
  for (const path of ['/services.html', '/privacy.html', '/terms.html', '/ai-practices.html']) assert.ok(html.includes(`href="${path}"`), path);
  assert.match(html, /nothing goes to a customer without your OK/i);
  assert.match(html, /West Coast Medical Legal Consult LLC/);
  assert.match(html, /hellomoteops@gmail\.com/);
  assert.match(read('services.html'), /50% deposit to book, 50% once it's live and working/);
});

test('demos do not claim live AI on the public site', () => {
  for (const file of ['clay/clay.html', 'clay/arcade.html']) assert.doesNotMatch(read(file), /while you watch|Watch it get sculpted/i, file);
});

test('homepage scripts parse', () => {
  for (const file of readdirSync(resolve(root, 'clay')).filter((f) => f.endsWith('.js'))) assert.equal(spawnSync('node', ['--check', resolve(root, 'clay', file)]).status, 0, file);
});

test('the town never jokes with sensitive work and never mistakes one trade for another', () => {
  const trades = read('clay/trades.js').split('const sculpt')[0];
  const { tradeOf, persona } = new Function('window', `${read('clay/clients.js')}${trades};return{tradeOf,persona}`)({ name: '' });
  for (const q of ['a funeral home called Rest Easy', 'hospice nurse', 'domestic violence shelter', 'cancer support group', 'church']) assert.equal(tradeOf(q), 'gentle', q);
  for (const [q, k] of Object.entries({ daycare: 'daycare', student: 'school', plumber: 'plumb', 'nursing home': 'health', 'transport company': 'star', 'town planner': 'star', 'insurance broker': 'office', 'I teach piano': 'music', 'animal shelter': 'pets' })) assert.equal(tradeOf(q), k, q);
  assert.equal(persona('domestic violence shelter').name, 'Domestic violence shelter');
  assert.equal(persona('retired').hello, 'That’s allowed.');
});

test('working notes and backups stay out of the published copy', () => {
  const flow = read('.github/workflows/pages.yml');
  for (const path of ['docs', 'production', 'engagement', '.superpowers', 'data', '*.bak*']) assert.ok(flow.includes(path), path);
  assert.match(flow, /runner\.temp \}\}\/site'/);
});
