// Local integrity preflight only. Fetch fresh complete native tabs and source evidence separately.
import { createHash } from 'node:crypto';
import { closeSync, fstatSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const VERSION = 1;
const MAX_INPUT = 128 * 1024 * 1024;
const MAX_HOLDS = 32;
const MAX_ANCHORS = 512;
const HOLD_REASONS = new Set(['source-access', 'source-fidelity', 'native-layout', 'independent-review', 'human-decision']);
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const token = v => typeof v === 'string' && /^[a-zA-Z0-9_.:@/-]{1,160}$/u.test(v);
const hash = v => typeof v === 'string' && /^[a-f0-9]{64}$/u.test(v);
const count = v => Number.isSafeInteger(v) && v > 0;
const need = (ok, code) => { if (!ok) throw new Error(code); };
const knownErrors = new Set([
  'usage', 'invalid_input', 'invalid_snapshot', 'invalid_native_tab', 'invalid_source',
  'unverified_batch', 'unverified_anchor', 'invalid_passage', 'invalid_holds', 'invalid_packet',
  'document_changed', 'source_changed', 'anchor_changed',
]);

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (object(value)) return Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])]));
  return value;
}
const sha = value => createHash('sha256').update(JSON.stringify(canonical(value)), 'utf8').digest('hex');

/** Hash the full native JSON document, sorting only object keys, preserving exact strings and arrays. */
export function fingerprintDocument(document) {
  need(object(document) && token(document.documentId) && token(document.revisionId) &&
    Array.isArray(document.tabs) && document.tabs.length > 0, 'invalid_snapshot');
  collectTabs(document.tabs);
  return sha(document);
}

/** Hash a full native structural Paragraph node (indices, styles, exact text and native anchors). */
export function fingerprintParagraph(node) {
  need(object(node?.paragraph) && Array.isArray(node.paragraph.elements) &&
    node.paragraph.elements.length > 0 && count(node.startIndex) && count(node.endIndex) &&
    node.endIndex > node.startIndex, 'unverified_anchor');
  return sha(node);
}

function collectTabs(list, tabs = new Map()) {
  for (const tab of list) {
    const id = tab?.tabProperties?.tabId;
    const body = tab?.documentTab?.body?.content;
    need(token(id) && !tabs.has(id) && Array.isArray(body) && body.length > 0, 'invalid_native_tab');
    tabs.set(id, body);
    if (tab.childTabs !== undefined) {
      need(Array.isArray(tab.childTabs), 'invalid_native_tab');
      collectTabs(tab.childTabs, tabs);
    }
  }
  return tabs;
}

function anchor(a, tabs, mismatchCode = 'unverified_anchor') {
  need(token(a?.tabId) && count(a?.nativeIndex) && hash(a?.paragraphSha256), 'unverified_anchor');
  const matches = tabs.get(a.tabId)?.filter(node => node?.startIndex === a.nativeIndex && object(node.paragraph)) ?? [];
  need(matches.length === 1 && fingerprintParagraph(matches[0]) === a.paragraphSha256, mismatchCode);
  return { tabId: a.tabId, nativeIndex: a.nativeIndex, paragraphSha256: a.paragraphSha256 };
}

function source(s) {
  need(s?.observedFromCanonicalPdf === true && hash(s.sha256) && count(s.pageCount), 'invalid_source');
  return { sha256: s.sha256, pageCount: s.pageCount };
}

function current(input) {
  need(input?.version === VERSION && input.completeUnprojectedNativeSnapshot === true, 'invalid_snapshot');
  const doc = input.document;
  return { doc, fingerprint: fingerprintDocument(doc), source: source(input.source), tabs: collectTabs(doc.tabs) };
}

function page(value, s) {
  return count(value) && value <= s.pageCount;
}

function holds(values, s) {
  need(Array.isArray(values) && values.length <= MAX_HOLDS, 'invalid_holds');
  const seen = new Set();
  return values.map(h => {
    need(token(h?.holdKey) && !seen.has(h.holdKey) && HOLD_REASONS.has(h.reason) &&
      page(h.firstPage, s) && page(h.lastPage, s) && h.lastPage >= h.firstPage &&
      typeof h.blocksNextPassage === 'boolean', 'invalid_holds');
    seen.add(h.holdKey);
    return { holdKey: h.holdKey, reason: h.reason, firstPage: h.firstPage, lastPage: h.lastPage,
      blocksNextPassage: h.blocksNextPassage };
  });
}

function statusFor(next, values) {
  return values.some(h => h.blocksNextPassage && h.firstPage <= next.sourcePage && next.sourcePage <= h.lastPage)
    ? 'HELD' : 'VERIFIED_RESUME_PREFLIGHT';
}

/** Build a checkpoint from a freshly observed snapshot and independently collected guarded readback receipt. */
export function buildRestartPacket(observation, checkpoint) {
  const state = current(observation);
  const b = checkpoint?.batch;
  need(checkpoint?.version === VERSION && token(b?.batchKey) && token(b?.evidenceKey) && token(b?.requiredRevision) &&
    b.requiredRevision !== state.doc.revisionId && b.readbackVerified === true && b.guardApplied === true &&
    b.documentId === state.doc.documentId && b.postRevision === state.doc.revisionId &&
    b.readbackRevision === state.doc.revisionId && b.readbackSha256 === state.fingerprint &&
    b.sourceSha256 === state.source.sha256 && b.sourcePageCount === state.source.pageCount &&
    page(b.firstPage, state.source) && page(b.lastPage, state.source) && b.lastPage >= b.firstPage &&
    Array.isArray(b.anchors) && b.anchors.length > 0 && b.anchors.length <= MAX_ANCHORS, 'unverified_batch');
  const anchors = b.anchors.map(a => anchor(a, state.tabs));
  need(new Set(anchors.map(a => JSON.stringify([a.tabId, a.nativeIndex]))).size === anchors.length, 'unverified_batch');
  const next = checkpoint.nextPassage;
  need(page(next?.sourcePage, state.source) && next.sourcePage >= b.lastPage &&
    next.sourcePage - b.lastPage <= 1, 'invalid_passage');
  const nextPassage = { sourcePage: next.sourcePage, ...anchor(next, state.tabs) };
  const blocked = holds(checkpoint.holds, state.source);
  const packet = { version: VERSION, documentId: state.doc.documentId, revision: state.doc.revisionId,
    documentSha256: state.fingerprint, source: state.source,
    batch: { batchKey: b.batchKey, evidenceKey: b.evidenceKey, requiredRevision: b.requiredRevision, firstPage: b.firstPage,
      lastPage: b.lastPage, anchors }, nextPassage, holds: blocked };
  return { ...packet, packetSha256: sha(packet) };
}

/** Verify the private packet against a second current observation; no fuzzy relocation or automatic repair. */
export function verifyRestartPacket(observation, packet) {
  const state = current(observation);
  need(object(packet) && packet.version === VERSION && hash(packet.packetSha256), 'invalid_packet');
  const { packetSha256, ...payload } = packet;
  need(packetSha256 === sha(payload), 'invalid_packet');
  need(packet.documentId === state.doc.documentId && packet.revision === state.doc.revisionId, 'document_changed');
  need(packet.source?.sha256 === state.source.sha256 && packet.source?.pageCount === state.source.pageCount, 'source_changed');
  anchor(packet.nextPassage, state.tabs, 'anchor_changed');
  need(packet.documentSha256 === state.fingerprint, 'document_changed');
  const rebuilt = buildRestartPacket(observation, {
    version: VERSION,
    batch: { ...packet.batch, documentId: packet.documentId, postRevision: packet.revision,
      readbackRevision: packet.revision, readbackSha256: packet.documentSha256, readbackVerified: true,
      guardApplied: true, sourceSha256: packet.source.sha256, sourcePageCount: packet.source.pageCount },
    nextPassage: packet.nextPassage,
    holds: packet.holds,
  });
  need(rebuilt.packetSha256 === packetSha256, 'invalid_packet');
  return { status: statusFor(packet.nextPassage, packet.holds), checkedAnchors: packet.batch.anchors.length + 1,
    holds: packet.holds.length };
}

function readJson(path) {
  const fd = openSync(path, 'r');
  try {
    const st = fstatSync(fd);
    need(st.isFile() && st.size <= MAX_INPUT, 'invalid_input');
    // Bound actual bytes too, even if a concurrent writer grows the file after stat.
    const bytes = readFileSync(fd);
    need(bytes.length <= MAX_INPUT, 'invalid_input');
    return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } finally {
    closeSync(fd);
  }
}

function writePrivate(path, packet) {
  const fd = openSync(path, 'wx', 0o600);
  try {
    writeFileSync(fd, JSON.stringify(packet, null, 2) + '\n');
  } finally {
    closeSync(fd);
  }
}

function main(args) {
  const [mode, observation, evidence, output] = args;
  need((mode === 'build' && args.length === 4) || (mode === 'verify' && args.length === 3), 'usage');
  const observed = readJson(observation);
  const supplied = readJson(evidence);
  const packet = mode === 'build' ? buildRestartPacket(observed, supplied) : supplied;
  const result = verifyRestartPacket(observed, packet);
  if (mode === 'build') writePrivate(output, packet);
  process.stdout.write(JSON.stringify(result) + '\n');
  if (result.status === 'HELD') process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    const reason = knownErrors.has(error?.message) ? error.message : 'read_write_or_schema_error';
    process.stdout.write(JSON.stringify({ status: 'RESTART_BLOCKED', reason }) + '\n');
    process.exitCode = 1;
  }
}
