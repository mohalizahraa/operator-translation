import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { assessSourceCarryForward, compareTimingRounds, planVerifiedBatches, sourcePageScopeSha256 } from './verified-batch-plan.mjs';

const sha = 'a'.repeat(64);
const doc = 'fixture-book';
const writer = 'fixture-writer';
const safe = {structuralChange: false, knownReflow: false, novelMethod: false, anomaly: false, immediateProofRequired: false};

function batch(i, extra = {}) {
  return {documentKey: doc, writerKey: writer, batchKey: 'batch-' + i,
    requiredRevision: 'revision-' + (i - 1), postRevision: 'revision-' + i, readbackRevision: 'revision-' + i,
    guardApplied: true, readbackVerified: true, readbackSha256: sha, committedAtMs: i * 180,
    readbackAtMs: i * 180 + 10, compatibilityKey: 'text', risks: {...safe}, ...extra};
}
function plan(batches, terminal = {}, sourceEvidence) {
  return {version: 1, documentKey: doc, writerKey: writer, baseRevision: 'revision-0',
    batches, terminal: {contentAndStructureStable: true, requiresNativeToc: true, ...terminal}, sourceEvidence};
}
const proof = (i, extra = {}) => ({revision: 'revision-' + i, pdfSha256: sha, checked: true,
  observedAtMs: i * 180 + 50, ...extra});
const finalProof = (i, extra = {}) => proof(i, {fullRenderedCheck: true, pageNumbersVerified: true,
  nativeToc: true, tocNormalized: true, contentsDestinationsVerified: true, paginationFixedPoint: true, ...extra});

test('groups compatible verified readbacks, isolates structural work, and plans the terminal proof', () => {
  const out = planVerifiedBatches(plan([batch(1), batch(2), batch(3, {risks: {...safe, structuralChange: true},
    render: proof(3)}), batch(4), batch(5, {compatibilityKey: 'style'})]));
  assert.equal(out.ok, true);
  assert.deepEqual(out.groups.map(g => [g.firstBatch, g.lastBatch, g.kind, g.proofRecorded]),
    [[1, 2, 'grouped', false], [3, 3, 'immediate', true], [4, 4, 'grouped', false], [5, 5, 'grouped', false]]);
  assert.equal(out.terminal.next, 'refresh_normalize_native_toc_render_and_verify_fixed_point');
  assert.equal(out.acceptanceEstablished, false);
});

test('rejects wrong writer/target, duplicates, stale or unverified revisions and unknown risk', () => {
  for (const [extra, code] of [
    [{writerKey: 'other'}, 'invalid_target_writer_or_batch'],
    [{documentKey: 'other'}, 'invalid_target_writer_or_batch'],
    [{batchKey: 'batch-1'}, 'invalid_target_writer_or_batch'],
    [{requiredRevision: 'stale'}, 'unverified_or_noncontiguous_revision_chain'],
    [{postRevision: 'revision-0', readbackRevision: 'revision-0'}, 'unverified_or_noncontiguous_revision_chain'],
    [{readbackVerified: false}, 'unverified_or_noncontiguous_revision_chain'],
    [{readbackRevision: 'revision-other'}, 'unverified_or_noncontiguous_revision_chain'],
    [{guardApplied: false}, 'unverified_or_noncontiguous_revision_chain'],
    [{readbackSha256: 'not-a-hash'}, 'unverified_or_noncontiguous_revision_chain'],
    [{committedAtMs: 168}, 'unverified_or_noncontiguous_revision_chain'],
    [{risks: {}}, 'unclassified_batch_risk'],
    [{risks: {...safe, newUnknownRisk: true}}, 'unclassified_batch_risk'],
  ]) assert.deepEqual(planVerifiedBatches(plan([batch(1), batch(2, extra)])), {ok: false, code, batch: 2});
});

test('does not continue past immediate risks without timely exact proof', () => {
  const risky = batch(1, {risks: {...safe, anomaly: true}});
  assert.equal(planVerifiedBatches(plan([risky,batch(2)])).code, 'later_write_before_required_immediate_render');
  assert.equal(planVerifiedBatches(plan([{...risky,render: proof(0)},batch(2)])).code,
    'unverified_or_stale_intermediate_render');
  assert.equal(planVerifiedBatches(plan([{...risky,render: proof(1, {observedAtMs: 361})},batch(2)])).code,
    'intermediate_proof_recorded_after_later_mutation');
  assert.equal(planVerifiedBatches(plan([risky],{render: finalProof(1)})).terminal.next,
    'complete_required_intermediate_render');
});

test('requires exact current stable terminal render, native TOC and destinations when applicable', () => {
  const input = [batch(1),batch(2)];
  for (const k of ['nativeToc','tocNormalized','contentsDestinationsVerified','paginationFixedPoint','pageNumbersVerified',
    'fullRenderedCheck']) assert.equal(planVerifiedBatches(plan(input,{render: finalProof(2,{[k]: false})})).terminal.reopenLayout,true);
  assert.equal(planVerifiedBatches(plan(input,{render: finalProof(1)})).terminal.reopenLayout,true);
  assert.equal(planVerifiedBatches(plan(input,{contentAndStructureStable:false,render:finalProof(2)})).terminal.reopenLayout,true);
  assert.deepEqual(planVerifiedBatches(plan(input,{render:finalProof(2)})).terminal,
    {reopenLayout:false,renderedProofRecorded:true,next:'retain_verified_layout'});
  assert.equal(planVerifiedBatches(plan(input,{requiresNativeToc:false,render:proof(2,
    {fullRenderedCheck:true,pageNumbersVerified:true})})).terminal.renderedProofRecorded,true);
});

test('carry-forward requires prior independent review and exact current source, scope, text, notes and anchors', () => {
  const previous = {documentKey:doc,revision:'revision-0',independentlyReviewed:true,
    sourceSha256:sha,sourceScopeSha256:sha,textSha256:sha,notesSha256:sha,anchorsSha256:sha};
  const current = {...previous,revision:'revision-1'};
  assert.deepEqual(assessSourceCarryForward(previous,current),{carryForward:true,changedSurfaces:[]});
  for (const k of ['sourceSha256','sourceScopeSha256','textSha256','notesSha256','anchorsSha256']) {
    assert.deepEqual(assessSourceCarryForward(previous,{...current,[k]:'b'.repeat(64)}),
      {carryForward:false,changedSurfaces:[k]});
  }
  assert.equal(assessSourceCarryForward({...previous,independentlyReviewed:false},current).carryForward,false);
  assert.equal(assessSourceCarryForward(previous,{...current,documentKey:'other'}).carryForward,false);
  assert.equal(planVerifiedBatches(plan([batch(1)],{},{previous,current:previous})).sourceEvidence.reason,
    'evidence_not_bound_to_current_target_revision');
  const out = planVerifiedBatches(plan([batch(1)],{},{previous,current}));
  assert.equal(out.sourceEvidence.carryForward,true);
  assert.equal(out.terminal.reopenLayout,true);
});

function round(elapsedMs, extra = {}) {
  const stages = {source:100,preparation:100,editing:100,waiting:100,reviewing:100,rendering:100,rework:100};
  return {unit:'archive-page', comparabilityKey:'same-job-and-difficulty', acceptanceChecksSha256:sha,
    sameAcceptanceChecksVerified:true,noPriorityDisplacement:true,elapsedMs, oldestPendingMsBefore:30,
    oldestPendingMsAfter:20,pendingBefore:1,pendingAfter:1,
    batches:[{batchKey:'a',independentlyVerified:true,verifiedUnits:7,stageMs:{...stages}},
      {batchKey:'b',independentlyVerified:true,verifiedUnits:3,stageMs:{...stages}}], ...extra};
}
test('timing recommends only comparable higher verified throughput with no worse backlog or rework', () => {
  const compare = (baseline,candidate) => compareTimingRounds({version:1,baseline,candidate});
  const base = round(3000), faster = round(2500);
  assert.equal(compare(base,faster).recommendAdopting,false);
  assert.equal(compare(base,faster).comparisonFavoursCandidate,true);
  assert.equal(compare(base,faster).evidenceMode,'exploratory_legacy_counts');
  assert.equal(compare(base,round(2500,{oldestPendingMsAfter:40})).recommendAdopting,false);
  assert.equal(compare(base,round(2500,{pendingAfter:2})).recommendAdopting,false);
  assert.equal(compare(base,round(3500)).recommendAdopting,false);
  assert.equal(compare(base,round(2500,{acceptanceChecksSha256:'b'.repeat(64)})).ok,false);
  assert.equal(compare(base,round(2500,{noPriorityDisplacement:false})).ok,false);
  faster.batches[0].stageMs.rework = 150;
  assert.deepEqual(compare(base,faster).reasons,['rework_not_comparable_or_worse','legacy_counts_exploratory_only']);
  faster.batches[0].independentlyVerified = false;
  assert.equal(compare(base,faster).ok,false);
});

function receipt(revision, entries) {
  const r = {documentKey:doc, revision, sourceSha256:sha, sourcePageCount:10,
    pages:entries.map(([physicalPage,coverage]) => ({physicalPage,coverage}))};
  r.acceptedScopeSha256 = sourcePageScopeSha256(r);
  const link = {verified:true, documentKey:doc, revision, acceptedScopeSha256:r.acceptedScopeSha256};
  return {...r, independentReview:{...link,receiptSha256:sha}, nativeReadback:{...link,nativeStateSha256:sha},
    privateCheckpoint:{...link,receiptSha256:sha}};
}
const comparePages = (baseline,candidate) => compareTimingRounds({version:1,baseline,candidate});
function pageRound(elapsedMs, scopes) {
  const r = round(elapsedMs,{unit:'physical-source-page'});
  r.batches.forEach((b,i) => { b.acceptedSourcePages = receipt('r-' + i,scopes[i]); });
  return r;
}
test('receipt timing credits each complete source page once, excluding overlapping partial pages', () => {
  const base = pageRound(3000, [[[1,'complete']],[[2,'complete']]]);
  const larger = pageRound(2500, [[[1,'complete'],[2,'partial'],[3,'partial']],
    [[1,'complete'],[2,'complete'],[3,'partial'],[4,'complete']]]);
  const out = comparePages(base,larger);
  assert.equal(out.evidenceMode,'source_page_receipts');
  assert.equal(out.candidate.verified,3);
  assert.equal(out.candidate.partialPagesNotCredited,3);
  assert.equal(out.candidate.duplicatePagesNotCredited,1);
  assert.equal(out.recommendAdopting,true);
  assert.equal(out.acceptanceEstablished,false);
  assert.doesNotMatch(JSON.stringify(out),/fixture-book|r-0|aaaaaaaa/);
});
test('receipt timing rejects missing, stale or scope-mismatched readback or checkpoint', () => {
  const make = () => pageRound(2500, [[[1,'complete']],[[2,'complete']]]);
  for (const corrupt of [
    r => { delete r.nativeReadback; }, r => { r.nativeReadback.revision = 'other'; },
    r => { delete r.privateCheckpoint; }, r => { delete r.independentReview; },
    r => { r.pages[0].physicalPage = 3; }, r => { r.pages[0].physicalPage = 11; },
  ]) {
    const bad = make();
    corrupt(bad.batches[0].acceptedSourcePages);
    assert.equal(comparePages(make(),bad).code,'missing_or_invalid_source_page_receipt');
  }
  const bad = make();
  delete bad.batches[1].acceptedSourcePages;
  assert.equal(comparePages(make(),bad).ok,false);
});

test('one exact source hash cannot carry different physical page counts across rounds', () => {
  const base = pageRound(3000, [[[1,'complete']],[[2,'complete']]]);
  const other = pageRound(2500, [[[1,'complete']],[[2,'complete']]]);
  for (const batch of other.batches) {
    const r = batch.acceptedSourcePages;
    r.sourcePageCount = 11;
    r.acceptedScopeSha256 = sourcePageScopeSha256(r);
    for (const field of ['independentReview','nativeReadback','privateCheckpoint']) {
      r[field].acceptedScopeSha256 = r.acceptedScopeSha256;
    }
  }
  assert.equal(comparePages(base,other).code,'missing_or_invalid_source_page_receipt');
});

test('CLI exit, actionable reports and privacy-safe failure without input text or identifiers', () => {
  const folder = mkdtempSync(join(tmpdir(),'batch-plan-fixture-'));
  try {
    const path = join(folder,'fixture.json');
    const script = fileURLToPath(new URL('./verified-batch-plan.mjs',import.meta.url));
    const go = mode => spawnSync(process.execPath,[script,mode,path],{encoding:'utf8'});
    writeFileSync(path,JSON.stringify(plan([batch(1),batch(2)])));
    let run = go('plan');
    assert.equal(run.status,0);
    assert.equal(JSON.parse(run.stdout).groups[0].lastBatch,2);
    assert.doesNotMatch(run.stdout,/fixture-book|fixture-writer|revision-1|batch-1/);
    writeFileSync(path,JSON.stringify({version:1,baseline:round(3000),candidate:round(2500)}));
    run = go('compare');
    assert.equal(run.status,0);
    assert.equal(JSON.parse(run.stdout).recommendAdopting,false);
    writeFileSync(path,'invalid fixture receipt');
    run = go('plan');
    assert.equal(run.status,1);
    assert.equal(JSON.parse(run.stdout).code,'invalid_private_input_or_invocation');
    assert.doesNotMatch(run.stdout+run.stderr,/invalid fixture receipt|fixture.json/);
  } finally {rmSync(folder,{recursive:true,force:true});}
});
