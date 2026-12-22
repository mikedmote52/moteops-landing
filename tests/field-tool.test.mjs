import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const html = readFileSync(resolve(root, 'services.html'), 'utf8');
const css = readFileSync(resolve(root, 'field-tool.css'), 'utf8');
const require = createRequire(import.meta.url);
const tool = require('../field-tool.js');

test('uses the tactile field palette and drops the cream serif shell', () => {
  for (const token of ['#F6F6F3', '#FFFFFF', '#E2E4E0', '#D8DBD5', '#131517', '#525860', '#E8531A', '#15803D', '#141618', '#1C1F22']) {
    assert.match(css, new RegExp(token, 'i'), token);
  }
  assert.match(css, /Plus Jakarta Sans/);
  assert.match(css, /JetBrains Mono/);
  assert.match(css, /SF Mono/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(html + css, /Georgia|font-family:\s*serif|#faf7ef|#123e34|#10392f/i);
  assert.doesNotMatch(css, /linear-gradient|radial-gradient/);
  assert.match(css, /\.acts button\.act-approve:not\(:disabled\)\{[^}]*background:#15803D[^}]*color:#fff/);
  assert.match(css, /\.acts button:disabled[^{]*\{[^}]*color:var\(--slate\)/);
  assert.doesNotMatch(css, /\.act-approve\{[^}]*color:#fff/);
});

test('keeps booking, trades, about, and share tags', () => {
  assert.equal((html.match(/href="https:\/\/calendly\.com\/mikedmote\/30min"/g) || []).length >= 4, true);
  assert.match(html, /href="\/for\/plumbers\.html"/);
  assert.match(html, /href="\/for\/landscapers\.html"/);
  assert.match(html, /href="\/ai-practices\.html"/);
  assert.match(html, /I[’']ve spent 12 years as an ER physician assistant/);
  assert.match(html, /your OK before anything goes out\.\s*<a href="\/ai-practices\.html">/);
  assert.match(html, /hellomoteops@gmail\.com/);
  assert.match(html, /Quarterly AI Upgrade Check-In/);
  assert.match(html, /Missed-Call Text-Back &amp; 48-Hr Quote Follow-Up/);
  assert.match(html, /Owner AI Assistant Starter Kit \(Gmail, Calendar &amp; Drive\)/);
  assert.match(html, /Local Service Website &amp; Google Review Reply Workflow/);
  assert.match(html, /Hands-on AI workshop/);
  assert.match(html, /50% deposit to book, 50% once it's live and working/);
  assert.doesNotMatch(html, /No payment up front/i);
  assert.doesNotMatch(html, /Missed-Call &amp; Estimate Follow-Up Pack|Personal AI Assistant Setup|Local Website \+ Google Review Boost|90-Minute Team AI Workshop/);
  assert.equal((html.match(/<li class="card">/g) || []).length, 5);
  assert.match(html, /og:image" content="https:\/\/moteops\.tech\/og-image\.png/);
  assert.match(html, /twitter:card" content="summary_large_image"/);
  assert.match(html, /href="\/favicon\.ico"/);
  for (const id of ['top', 'start', 'tuesday', 'your-business', 'try', 'headache', 'packages', 'about', 'consult', 'method', 'boundaries', 'portfolio', 'care-hub-showcase', 'learn-by-doing', 'demo-gallery']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
});

test('does not claim a phone receptionist or a support desk that never sleeps', () => {
  const home = [html, css, readFileSync(resolve(root, 'field-tool.js'), 'utf8')].join('\n');
  const withoutDenials = home.replace(/\b(?:no|not) 24\/7\b/gi, '');
  assert.doesNotMatch(withoutDenials, /24\/7|after-hours answering|phone that answers itself/i);
  assert.match(html, /nothing goes to a customer without your OK/i);
  assert.match(html, /not an AI voice bot/i);
});

test('console reducer pauses, approves, edits, and keeps the missed-call rule', () => {
  assert.equal(tool.PAUSE_COPY, 'Paused. No new drafts will queue; nothing waiting goes out.');
  assert.match(tool.SCENES.call.steps[2].kicker, /AUTO-SENT \/\/ PRE-APPROVED ONCE/);
  assert.match(tool.SCENES.call.steps[0].text, /Water heater leaking in garage — Belmont Shore/);
  assert.match(tool.SCENES.quote.steps.map((step) => step.text).join(' '), /\$1,450/);
  assert.equal(tool.SCENES.quote.steps.filter((step) => step.draft).length, 1);
  assert.equal(tool.SCENES.review.steps.filter((step) => step.draft).length, 1);
  assert.equal(tool.SCENES.call.steps.filter((step) => step.sent).length, 1);

  let state = tool.fresh('call');
  state = tool.reducer(state, { type: 'start' });
  assert.equal(state.phase, 'running');
  while (state.phase === 'running') state = tool.reducer(state, { type: 'tick' });
  assert.equal(state.phase, 'waiting');
  assert.match(state.draft, /Belmont Shore/);
  state = tool.reducer(state, { type: 'pause' });
  assert.equal(state.notice, tool.PAUSE_COPY);
  assert.equal(tool.reducer(state, { type: 'approve', text: state.draft, at: 'Mon 9:00 AM' }).phase, 'waiting');
  state = tool.reducer(state, { type: 'resume' });
  state = tool.reducer(state, { type: 'edit' });
  state = tool.reducer(state, { type: 'approve', text: 'Edited callback.', at: 'Mon 9:01 AM' });
  assert.equal(state.phase, 'approved');
  assert.equal(state.draft, 'Edited callback.');
  assert.equal(state.approvedAt, 'Mon 9:01 AM');
  state = tool.reducer(tool.reducer(tool.fresh('quote'), { type: 'start' }), { type: 'tick' });
  while (state.phase === 'running') state = tool.reducer(state, { type: 'tick' });
  state = tool.reducer(state, { type: 'skip' });
  assert.equal(state.phase, 'skipped');
  assert.match(state.notice, /Nothing was sent/);
});
