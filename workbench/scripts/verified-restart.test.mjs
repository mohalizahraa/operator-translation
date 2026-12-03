import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildRestartPacket, fingerprintDocument, fingerprintParagraph, verifyRestartPacket } from './verified-restart.mjs';

const para = (startIndex, text) => ({startIndex, endIndex: startIndex + text.length,
  paragraph: {elements: [{ startIndex, endIndex: startIndex + text.length, textRun: {content: text} }]}});
function fixture() {
  const first = para(1, 'invented fixture\n');
  const next = para(first.endIndex, 'another invented fixture\n');
  const content = [first, next];
  const documentTab = { body: { content }, footnotes: {} };
  const document = {documentId: 'synthetic-document', revisionId: 'rev-2',
    tabs: [{tabProperties: {tabId: 'outer'}, documentTab: {body: {content: [para(1, 'other tab\n')]}},
      childTabs: [{tabProperties: {tabId: 'tab-a'}, documentTab}]}]};
  const source = {observedFromCanonicalPdf: true, sha256: 'a'.repeat(64), pageCount: 20};
  const observation = {version: 1, completeUnprojectedNativeSnapshot: true, source, document};
  const anchor = p => ({tabId: 'tab-a', nativeIndex: p.startIndex, paragraphSha256: fingerprintParagraph(p)});
  const batch = {batchKey: 'batch-a', evidenceKey: 'private-receipt-a', requiredRevision: 'rev-1', postRevision: 'rev-2',
    readbackRevision: 'rev-2', readbackSha256: fingerprintDocument(document), guardApplied: true,
    readbackVerified: true, documentId: document.documentId, sourceSha256: source.sha256, sourcePageCount: source.pageCount,
    firstPage: 4, lastPage: 5, anchors: [anchor(first)]};
  const checkpoint = { version: 1, batch, nextPassage: {sourcePage: 6, ...anchor(next)}, holds: [] };
  return { observation, checkpoint, first, next, content, documentTab };
}

test('checks a complete tabbed native observation and emits no manuscript strings', () => {
  const {observation, checkpoint} = fixture();
  const packet = buildRestartPacket(observation, checkpoint);
  assert.deepEqual(verifyRestartPacket(observation, packet),
    {status: 'VERIFIED_RESUME_PREFLIGHT', checkedAnchors: 2, holds: 0});
  assert.ok(!JSON.stringify(packet).includes('invented fixture'));
  assert.equal(packet.batch.evidenceKey, 'private-receipt-a');
  const {tabs, documentId, revisionId} = observation.document;
  assert.equal(fingerprintDocument({tabs, revisionId, documentId}), fingerprintDocument(observation.document));
});

test('stops on incomplete native snapshots and stale, unread and unlocated batch evidence', () => {
  const {observation, checkpoint} = fixture();
  assert.throws(() => buildRestartPacket({...observation, completeUnprojectedNativeSnapshot: false}, checkpoint), /invalid_snapshot/);
  for (const mismatch of [{guardApplied: false}, {readbackVerified: false}, {readbackRevision: 'rev-1'},
    {readbackSha256: 'b'.repeat(64)}, {sourcePageCount: 21}, {evidenceKey: undefined}]) {
    assert.throws(() => buildRestartPacket(observation, {...checkpoint, batch: {...checkpoint.batch, ...mismatch}}), /unverified_batch/);
  }
  assert.throws(() => buildRestartPacket(observation,
    {...checkpoint, batch: {...checkpoint.batch, anchors: [{...checkpoint.batch.anchors[0], nativeIndex: 99}]}}), /unverified_anchor/);
});

test('fresh verify detects changed source signature, denominator, and document identity/revision', () => {
  const {observation, checkpoint} = fixture();
  const packet = buildRestartPacket(observation, checkpoint);
  for (const source of [{sha256: 'b'.repeat(64)}, {pageCount: 21}]) {
    assert.throws(() => verifyRestartPacket({...observation, source: {...observation.source, ...source}}, packet), /source_changed/);
  }
  for (const document of [{documentId: 'other'}, {revisionId: 'rev-3'}]) {
    assert.throws(() => verifyRestartPacket({...observation, document: {...observation.document, ...document}}, packet), /document_changed/);
  }
});

test('moves and edits at the next anchor fail without searching, non-anchor changes also fail', () => {
  for (const change of [(f) => {f.next.startIndex++;}, f => {f.next.paragraph.elements[0].textRun.content += ' ';}]) {
    const f = fixture();
    const packet = buildRestartPacket(f.observation, f.checkpoint);
    change(f);
    assert.throws(() => verifyRestartPacket(f.observation, packet), /anchor_changed/);
  }
  const f = fixture();
  const packet = buildRestartPacket(f.observation, f.checkpoint);
  f.documentTab.footnotes = { syntheticFootnote: {content: [para(1, 'invented note\n')]} };
  assert.throws(() => verifyRestartPacket(f.observation, packet), /document_changed/);
});

test('bounds ranges, holds and next physical passage and catches packet drift', () => {
  const {observation, checkpoint} = fixture();
  const hold = {holdKey: 'synthetic-hold', reason: 'source-access', firstPage: 6, lastPage: 7, blocksNextPassage: true};
  assert.throws(() => buildRestartPacket(observation, {...checkpoint, holds: [{...hold, lastPage: 21}]}), /invalid_holds/);
  assert.throws(() => buildRestartPacket(observation, {...checkpoint, holds: [hold, hold]}), /invalid_holds/);
  assert.throws(() => buildRestartPacket(observation, {...checkpoint, nextPassage: {...checkpoint.nextPassage, sourcePage: 8}}),
    /invalid_passage/);
  const packet = buildRestartPacket(observation, {...checkpoint, holds: [hold]});
  assert.equal(verifyRestartPacket(observation, packet).status, 'HELD');
  assert.throws(() => verifyRestartPacket(observation, {...packet, holds: []}), /invalid_packet/);
  const elsewhere = buildRestartPacket(observation, {...checkpoint, holds: [{...hold, firstPage: 7}]});
  assert.equal(verifyRestartPacket(observation, elsewhere).status, 'VERIFIED_RESUME_PREFLIGHT');
});

test('CLI writes private exclusive packet, emits aggregate status only, and fails closed', () => {
  const directory = mkdtempSync(join(tmpdir(), 'synthetic-restart-'));
  try {
    const {observation, checkpoint} = fixture();
    const script = fileURLToPath(new URL('./verified-restart.mjs', import.meta.url));
    const paths = ['current.json', 'readback.json', 'packet.json'].map(name => join(directory, name));
    writeFileSync(paths[0], JSON.stringify(observation));
    writeFileSync(paths[1], JSON.stringify(checkpoint));
    let output = execFileSync(process.execPath, [script, 'build', ...paths], {encoding:'utf8'});
    assert.equal(JSON.parse(output).status, 'VERIFIED_RESUME_PREFLIGHT');
    assert.ok(!output.includes('synthetic-document'));
    assert.equal(statSync(paths[2]).mode & 0o777, 0o600);
    const previous = readFileSync(paths[2], 'utf8');
    const again = spawnSync(process.execPath, [script, 'build', ...paths], {encoding:'utf8'});
    assert.equal(again.status, 1);
    assert.equal(readFileSync(paths[2], 'utf8'), previous);
    output = execFileSync(process.execPath, [script, 'verify', paths[0], paths[2]], {encoding:'utf8'});
    assert.equal(JSON.parse(output).checkedAnchors, 2);
    observation.document.revisionId = 'rev-3';
    writeFileSync(paths[0], JSON.stringify(observation));
    const stale = spawnSync(process.execPath, [script, 'verify', paths[0], paths[2]], {encoding:'utf8'});
    assert.equal(stale.status, 1);
    assert.deepEqual(JSON.parse(stale.stdout), {status:'RESTART_BLOCKED', reason:'document_changed'});
  } finally {
    rmSync(directory, {recursive:true, force:true});
  }
});
