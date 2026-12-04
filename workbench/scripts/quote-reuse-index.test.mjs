import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildQuoteReuseIndex, exactExcerpt, lookupQuoteReuse } from './quote-reuse-index.mjs';

// Synthetic, unrelated fixture lines; no manuscript evidence or private IDs.
const witness = (id, char, firstPage, lastPage = firstPage) => ({
  id, sha256: char.repeat(64), pageCount: 20, firstPage, lastPage,
  authoritative: true, visuallyVerified: true,
});
const record = () => ({
  id: 'synthetic-record-01', arabic: 'صَبَاحٌ سَعِيدٌ.\nالمِزَاجُ هَادِئٌ.',
  english: 'Good morning. The mood is calm.',
  scope: { workKey: 'synthetic-greeting', reading: 'fixture-reading', segment: 'both-sentences', extent: 'excerpt' },
  witness: witness('synthetic-edition-a', 'a', 1, 2),
  review: { fidelityVerified: true, evidenceRef: 'synthetic-previous-review' },
});
const query = () => ({
  arabic: record().arabic, scope: record().scope,
  witness: witness('synthetic-edition-b', 'b', 3),
  local: { targetState: 'missing', targetRevision: 'fixture-rev', targetAnchor: 'fixture-anchor',
    attribution: 'none in fixture', citation: 'none in fixture', placement: 'body', evidenceRef: 'synthetic-new-review',
    checked: { scope: true, attribution: true, citation: true, noteLinkage: true, placement: true, presentation: true } },
});
const index = () => buildQuoteReuseIndex([record()]);

test('exact reuse crosses visually checked editions and retains both proofs', () => {
  const q = query();
  q.arabic = q.arabic.replace('\n', '\r\n');
  const r = lookupQuoteReuse(index(), q);
  assert.equal(r.status, 'EXACT_REUSE_CANDIDATE');
  assert.equal(r.english, record().english);
  assert.equal(r.previous[0].witness.id, 'synthetic-edition-a');
  assert.equal(r.local.witness.id, 'synthetic-edition-b');
  assert.equal(r.local.targetRevision, 'fixture-rev');
  assert.equal(r.local.targetAnchor, 'fixture-anchor');
  assert.equal(r.requiresGuardedNativeReadback, true);
});

test('diacritic, punctuation, whitespace and Unicode-normalization variants never authorize reuse', () => {
  for (const arabic of [
    query().arabic.replace('َ', ''), query().arabic.replace('.', '،'),
    query().arabic.replace(' ', '  '), query().arabic.normalize('NFD'),
  ]) {
    assert.notEqual(exactExcerpt(arabic), exactExcerpt(record().arabic));
    const r = lookupQuoteReuse(index(), { ...query(), arabic });
    assert.equal(r.status, 'SEARCH_SUGGESTION_ONLY');
    assert.equal(r.english, undefined);
  }
});

test('identical string with changed semantic extent, reading or segment is only a suggestion', () => {
  for (const change of [{ extent: 'whole' }, { reading: 'different-reading' }, { segment: 'different-boundary' }]) {
    const q = query();
    const r = lookupQuoteReuse(index(), { ...q, scope: { ...q.scope, ...change } });
    assert.equal(r.status, 'SEARCH_SUGGESTION_ONLY');
    assert.equal(r.english, undefined);
  }
  const q = query();
  assert.equal(lookupQuoteReuse(index(), { ...q, scope: { ...q.scope, workKey: 'unrelated' } }).status, 'NO_MATCH');
});

test('an exact index hit is blocked until the local scope and every local check is verified', () => {
  for (const key of Object.keys(query().local.checked)) {
    const q = query();
    q.local.checked[key] = false;
    const r = lookupQuoteReuse(index(), q);
    assert.equal(r.status, 'LOCAL_PROOF_REQUIRED');
    assert.equal(r.english, undefined);
  }
  for (const k of ['targetRevision', 'targetAnchor', 'attribution', 'citation', 'placement', 'evidenceRef']) {
    const q = query();
    delete q.local[k];
    assert.equal(lookupQuoteReuse(index(), q).status, 'LOCAL_PROOF_REQUIRED');
  }
  const q = query();
  q.local.targetState = 'faithful';
  assert.deepEqual(lookupQuoteReuse(index(), q), { status: 'KEEP_EXISTING' });
});

test('no invented proof, impossible page span, duplicate ID or corrupted stored index', () => {
  const bad = record();
  bad.witness.visuallyVerified = false;
  assert.throws(() => buildQuoteReuseIndex([bad]), /UNVERIFIED_SOURCE_WITNESS/);
  bad.witness.visuallyVerified = true;
  bad.witness.lastPage = 99;
  assert.throws(() => buildQuoteReuseIndex([bad]), /UNVERIFIED_SOURCE_WITNESS/);
  const noReview = record();
  noReview.review.fidelityVerified = false;
  assert.throws(() => buildQuoteReuseIndex([noReview]), /UNVERIFIED_TRANSLATION_RECORD/);
  assert.throws(() => buildQuoteReuseIndex([record(), record()]), /DUPLICATE_RECORD_ID/);
  const tampered = index();
  tampered.entries[0].arabic += 'ت';
  assert.throws(() => lookupQuoteReuse(tampered, query()), /INDEX_FINGERPRINT_MISMATCH/);
  const alteredEnglish = index();
  alteredEnglish.entries[0].english = 'Not independently checked.';
  assert.throws(() => lookupQuoteReuse(alteredEnglish, query()), /INDEX_FINGERPRINT_MISMATCH/);
  const unverifiedQuery = query();
  unverifiedQuery.witness.authoritative = false;
  assert.throws(() => lookupQuoteReuse(index(), unverifiedQuery), /UNVERIFIED_SOURCE_WITNESS/);
});

test('competing verified wordings do not produce a reusable winner', () => {
  const r2 = { ...record(), id: 'synthetic-second-wording', english: 'Morning greetings. The mood is peaceful.' };
  const result = lookupQuoteReuse(buildQuoteReuseIndex([record(), r2]), query());
  assert.equal(result.status, 'AMBIGUOUS_VERIFIED_WORDING');
  assert.equal(result.english, undefined);
});

test('CLI writes exclusive private artifacts and prints only status; failures do not disclose inputs', () => {
  const dir = mkdtempSync(join(tmpdir(), 'quote-index-fixture-'));
  const file = name => join(dir, name + '.json');
  const script = fileURLToPath(new URL('./quote-reuse-index.mjs', import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
  try {
    writeFileSync(file('records'), JSON.stringify([record()]));
    writeFileSync(file('query'), JSON.stringify(query()));
    let r = run('build', file('records'), file('index'));
    assert.equal(r.status, 0);
    assert.deepEqual(JSON.parse(r.stdout), { status: 'PRIVATE_INDEX_WRITTEN', count: 1 });
    r = run('lookup', file('index'), file('query'), file('result'));
    assert.equal(r.status, 0);
    assert.deepEqual(JSON.parse(r.stdout), { status: 'EXACT_REUSE_CANDIDATE' });
    assert.equal(JSON.parse(readFileSync(file('result'), 'utf8')).english, record().english);
    if (process.platform !== 'win32')
      for (const n of ['index', 'result']) assert.equal(statSync(file(n)).mode & 0o777, 0o600);
    r = run('lookup', file('index'), file('query'), file('result'));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /"status":"BLOCKED"/);
    assert.doesNotMatch(r.stderr, /synthetic|Good morning|quote-index-fixture/);
    writeFileSync(file('query'), '{ do not log this text');
    r = run('lookup', file('index'), file('query'), file('new-result'));
    assert.equal(r.status, 1);
    assert.doesNotMatch(r.stderr, /do not log this|quote-index-fixture/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
