/**
 * Private, read-only quotation reuse preflight. Attestations are supplied by
 * the caller: this tool does not authenticate sources, inspect Docs, authorize
 * a manuscript edit, or certify the result. Do not publish its input/output.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const fail = (code) => { throw new Error(code); };
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const present = (v) => typeof v === 'string' && v.trim().length !== 0;
const integer = (v) => Number.isSafeInteger(v) && v >= 1;
const schema = 'workbench-private-quote-reuse-v1';

// Do not trim, normalize Unicode, or drop marks/punctuation in exact matching.
export const exactExcerpt = (s) => s.replace(/\r\n?/g, '\n');
const searchExcerpt = (s) => s.normalize('NFKC').replace(/[\p{M}\u0640]/gu, '')
  .replace(/[\p{P}\p{S}\s]+/gu, ' ').trim();
const digest = (s) => createHash('sha256').update(s).digest('hex');

function quote(q) {
  if (!isObject(q) || !isObject(q.scope) || !isObject(q.witness)) fail('INVALID_QUOTE');
  const { arabic, scope: s, witness: w } = q;
  if (!present(arabic) || !/\p{Script=Arabic}/u.test(arabic) || !present(s.workKey)
      || !present(s.reading) || !present(s.segment) || !['whole', 'excerpt'].includes(s.extent))
    fail('INVALID_QUOTE_SCOPE');
  if (!present(w.id) || typeof w.sha256 !== 'string' || !/^[0-9a-f]{64}$/i.test(w.sha256)
      || !integer(w.pageCount) || !integer(w.firstPage) || !integer(w.lastPage)
      || w.firstPage > w.lastPage || w.lastPage > w.pageCount
      || w.authoritative !== true || w.visuallyVerified !== true)
    fail('UNVERIFIED_SOURCE_WITNESS');
  return { arabic: exactExcerpt(arabic),
    scope: { workKey: s.workKey, reading: s.reading, segment: s.segment, extent: s.extent },
    witness: { id: w.id, sha256: w.sha256.toLowerCase(), pageCount: w.pageCount,
      firstPage: w.firstPage, lastPage: w.lastPage, authoritative: true, visuallyVerified: true } };
}

function exactKey(q) {
  const { workKey, reading, segment, extent } = q.scope;
  return digest(JSON.stringify([q.arabic, workKey, reading, segment, extent]));
}

function record(r) {
  const q = quote(r);
  if (!present(r.id) || !present(r.english) || !isObject(r.review)
      || r.review.fidelityVerified !== true || !present(r.review.evidenceRef))
    fail('UNVERIFIED_TRANSLATION_RECORD');
  return { ...q, id: r.id, english: r.english,
    review: { fidelityVerified: true, evidenceRef: r.review.evidenceRef } };
}

export function buildQuoteReuseIndex(records) {
  if (!Array.isArray(records) || !records.length) fail('EMPTY_OR_INVALID_INDEX_INPUT');
  const seen = new Set();
  const entries = records.map((value) => {
    const r = record(value);
    if (seen.has(r.id)) fail('DUPLICATE_RECORD_ID');
    seen.add(r.id);
    return { ...r, exactKey: exactKey(r), searchKey: digest(searchExcerpt(r.arabic)),
      recordFingerprint: digest(JSON.stringify(r)) };
  });
  return { schema, entries };
}

function loadIndex(index) {
  if (!isObject(index) || index.schema !== schema || !Array.isArray(index.entries))
    fail('INVALID_INDEX');
  const built = buildQuoteReuseIndex(index.entries);
  if (built.entries.some((e, i) => e.exactKey !== index.entries[i].exactKey
      || e.searchKey !== index.entries[i].searchKey
      || e.recordFingerprint !== index.entries[i].recordFingerprint)) fail('INDEX_FINGERPRINT_MISMATCH');
  return built.entries;
}

function localDecision(v) {
  if (!isObject(v) || !['faithful', 'missing', 'defective', 'unknown'].includes(v.targetState))
    fail('INVALID_LOCAL_DECISION');
  if (v.targetState === 'faithful') return 'KEEP_EXISTING';
  const checked = isObject(v.checked) && ['scope', 'attribution', 'citation', 'noteLinkage',
    'placement', 'presentation'].every(k => v.checked[k] === true);
  if (v.targetState === 'unknown' || !checked || !present(v.targetRevision)
      || !present(v.targetAnchor) || !present(v.attribution) || !present(v.citation)
      || !present(v.placement) || !present(v.evidenceRef))
    return 'LOCAL_PROOF_REQUIRED';
  return 'READY';
}

/** Returns a candidate, never an edit instruction. Distinct faithful wordings are not auto-selected. */
export function lookupQuoteReuse(index, query) {
  const entries = loadIndex(index);
  const q = quote(query);
  const local = localDecision(query.local);
  if (local === 'KEEP_EXISTING') return { status: local };
  const hash = exactKey(q);
  const exact = entries.filter(e => e.exactKey === hash && e.arabic === q.arabic
    && Object.keys(q.scope).every(k => e.scope[k] === q.scope[k]));
  if (!exact.length) {
    const nearby = entries.filter(e => e.searchKey === digest(searchExcerpt(q.arabic))
      && e.scope.workKey === q.scope.workKey);
    return { status: nearby.length ? 'SEARCH_SUGGESTION_ONLY' : 'NO_MATCH',
      candidateIds: nearby.map(e => e.id) };
  }
  if (local !== 'READY') return { status: local, candidateIds: exact.map(e => e.id) };
  if (new Set(exact.map(e => e.english)).size !== 1)
    return { status: 'AMBIGUOUS_VERIFIED_WORDING', candidateIds: exact.map(e => e.id) };
  const { targetRevision, targetAnchor, attribution, citation, placement, evidenceRef } = query.local;
  return { status: 'EXACT_REUSE_CANDIDATE', english: exact[0].english, scope: q.scope,
    previous: exact.map(e => ({ id: e.id, witness: e.witness, evidenceRef: e.review.evidenceRef })),
    local: { witness: q.witness, targetRevision, targetAnchor, attribution, citation, placement, evidenceRef },
    requiresGuardedNativeReadback: true };
}

function cli(args) {
  const read = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
  const write = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + '\n',
    { flag: 'wx', mode: 0o600 });
  if (args[0] === 'build' && args.length === 3) {
    const index = buildQuoteReuseIndex(read(args[1]));
    write(args[2], index);
    return { status: 'PRIVATE_INDEX_WRITTEN', count: index.entries.length };
  }
  if (args[0] === 'lookup' && args.length === 4) {
    const result = lookupQuoteReuse(read(args[1]), read(args[2]));
    write(args[3], result);
    return { status: result.status };
  }
  fail('INVALID_USAGE');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(cli(process.argv.slice(2))));
  } catch (error) {
    // Never emit paths, manuscript text, or JSON parsing context.
    const code = /^[A-Z][A-Z0-9_]+$/.test(error?.message ?? '') ? error.message : 'INVALID_PRIVATE_IO';
    console.error(JSON.stringify({ status: 'BLOCKED', code }));
    process.exitCode = 1;
  }
}
