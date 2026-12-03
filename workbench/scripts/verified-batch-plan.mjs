// Private receipt consistency only. This tool never edits, exports, or certifies a manuscript.
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const VERSION = 1;
const MAX_INPUT_BYTES = 8 * 1024 * 1024;
const MAX_BATCHES = 10000;
const RISKS = ['structuralChange', 'knownReflow', 'novelMethod', 'anomaly', 'immediateProofRequired'];
const HASHES = ['sourceSha256', 'sourceScopeSha256', 'textSha256', 'notesSha256', 'anchorsSha256'];
const STAGES = ['source', 'preparation', 'editing', 'waiting', 'reviewing', 'rendering', 'rework'];
const object = v => !!v && typeof v === 'object' && !Array.isArray(v);
const key = v => typeof v === 'string' && v.length > 0 && v.length <= 512 && v === v.trim() && !/[\x00-\x1f\x7f]/u.test(v);
const hash = v => typeof v === 'string' && /^[a-f0-9]{64}$/u.test(v);
const time = v => Number.isSafeInteger(v) && v >= 0;
const bool = v => typeof v === 'boolean';
const fail = (code, batch) => ({ok: false, code, ...(batch ? {batch} : {})});

function proofMatches(proof, revision, after) {
  return object(proof) && proof.revision === revision && hash(proof.pdfSha256) &&
    time(proof.observedAtMs) && proof.observedAtMs >= after && proof.checked === true;
}

/** Earlier source review remains evidence only for the same source witness, scope and exact native surfaces. */
export function assessSourceCarryForward(previous, current) {
  if (!object(previous) || !object(current) || previous.independentlyReviewed !== true ||
      !key(previous.revision) || !key(current.revision) ||
      !key(previous.documentKey) || previous.documentKey !== current.documentKey ||
      HASHES.some(field => !hash(previous[field]) || !hash(current[field]))) {
    return {carryForward: false, reason: 'unverified_or_incomplete_fingerprints'};
  }
  const unequal = HASHES.filter(field => previous[field] !== current[field]);
  return {carryForward: unequal.length === 0, changedSurfaces: unequal};
}

/**
 * Validate exact guarded readback receipts, returning proposed intermediate and terminal render work.
 * Every risk property is required; silence is not a "safe" classification.
 */
export function planVerifiedBatches(input) {
  if (!object(input) || input.version !== VERSION || !key(input.documentKey) ||
      !key(input.writerKey) || !key(input.baseRevision) || !Array.isArray(input.batches) ||
      input.batches.length === 0 || input.batches.length > MAX_BATCHES ||
      !object(input.terminal) || !bool(input.terminal.contentAndStructureStable) ||
      !bool(input.terminal.requiresNativeToc)) return fail('invalid_plan_input');

  const { batches, terminal } = input;
  let revision = input.baseRevision, previousReadback = 0;
  const revisions = new Set([revision]), batchKeys = new Set(), groups = [];
  let ordinary = [];
  const flush = () => {
    if (ordinary.length) {
      const first = ordinary[0], last = ordinary[ordinary.length - 1];
      groups.push({firstBatch: first.number, lastBatch: last.number, kind: 'grouped', reasons: [],
        proofRecorded: proofMatches(last.receipt.render, last.receipt.postRevision, last.receipt.readbackAtMs)});
      ordinary = [];
    }
  };
  for (const [i, b] of batches.entries()) {
    const number = i + 1;
    if (!object(b) || b.documentKey !== input.documentKey || b.writerKey !== input.writerKey ||
        !key(b.batchKey) || batchKeys.has(b.batchKey)) return fail('invalid_target_writer_or_batch', number);
    if (b.requiredRevision !== revision || !key(b.postRevision) || revisions.has(b.postRevision) ||
        b.readbackRevision !== b.postRevision || b.guardApplied !== true ||
        b.readbackVerified !== true || !hash(b.readbackSha256) ||
        !time(b.committedAtMs) || !time(b.readbackAtMs) ||
        b.committedAtMs < previousReadback || b.readbackAtMs < b.committedAtMs) {
      return fail('unverified_or_noncontiguous_revision_chain', number);
    }
    if (!key(b.compatibilityKey) || !object(b.risks) ||
        RISKS.some(r => !bool(b.risks[r])) ||
        Object.keys(b.risks).some(r => !RISKS.includes(r))) return fail('unclassified_batch_risk', number);
    const reasons = RISKS.filter(r => b.risks[r]);
    const proofRecorded = proofMatches(b.render, b.postRevision, b.readbackAtMs);
    if (b.render !== undefined && !proofRecorded) return fail('unverified_or_stale_intermediate_render', number);
    if (b.render !== undefined && i + 1 < batches.length &&
        (!time(batches[i + 1]?.committedAtMs) || b.render.observedAtMs > batches[i + 1].committedAtMs)) {
      return fail('intermediate_proof_recorded_after_later_mutation', number);
    }
    if (reasons.length) {
      if (!proofRecorded && i + 1 < batches.length) return fail('later_write_before_required_immediate_render', number);
      flush();
      groups.push({firstBatch: number, lastBatch: number, kind: 'immediate', reasons, proofRecorded});
    } else {
      if (ordinary.length && ordinary[0].receipt.compatibilityKey !== b.compatibilityKey) flush();
      ordinary.push({number, receipt: b});
      // A real prior export is an evidence boundary and cannot be rewritten as a future render.
      if (proofRecorded) flush();
    }
    revisions.add(b.postRevision); batchKeys.add(b.batchKey);
    revision = b.postRevision; previousReadback = b.readbackAtMs;
  }
  flush();

  const tp = terminal.render;
  const fullProof = proofMatches(tp, revision, previousReadback) && tp.fullRenderedCheck === true &&
    tp.pageNumbersVerified === true &&
    (!terminal.requiresNativeToc || (tp.nativeToc === true && tp.tocNormalized === true &&
      tp.contentsDestinationsVerified === true && tp.paginationFixedPoint === true));
  const pendingImmediate = groups.some(g => g.kind === 'immediate' && !g.proofRecorded);
  const terminalProofComplete = !pendingImmediate && terminal.contentAndStructureStable && fullProof;
  const reopenLayout = !terminalProofComplete;
  return {
    ok: true, code: 'VERIFIED_BATCH_RENDER_PLAN', batchCount: batches.length, groups,
    terminal: {
      reopenLayout,
      renderedProofRecorded: terminalProofComplete,
      next: pendingImmediate ? 'complete_required_intermediate_render'
        : terminalProofComplete ? 'retain_verified_layout'
        : !terminal.contentAndStructureStable ? 'finish_material_content_and_structure'
        : terminal.requiresNativeToc ? 'refresh_normalize_native_toc_render_and_verify_fixed_point'
        : 'render_and_verify_final_layout',
    },
    ...(input.sourceEvidence === undefined ? {} : {
      sourceEvidence: input.sourceEvidence?.current?.revision !== revision ||
        input.sourceEvidence?.current?.documentKey !== input.documentKey
        ? {carryForward: false, reason: 'evidence_not_bound_to_current_target_revision'}
        : assessSourceCarryForward(input.sourceEvidence.previous, input.sourceEvidence.current),
    }),
    acceptanceEstablished: false,
  };
}

/** Stable digest of the exact source edition and page scope (order independent). */
export function sourcePageScopeSha256({sourceSha256, sourcePageCount, pages}) {
  const scope = pages.map(p => [p.physicalPage, p.coverage]).sort((a, b) => a[0] - b[0]);
  return createHash('sha256').update(JSON.stringify([sourceSha256, sourcePageCount, scope])).digest('hex');
}

// Receipt mode validates the links between privately collected evidence, not its provenance.
function creditPhysicalPages(receipt, ledger) {
  if (!object(receipt) || !key(receipt.documentKey) || !key(receipt.revision) ||
      !hash(receipt.sourceSha256) || !time(receipt.sourcePageCount) || receipt.sourcePageCount === 0 ||
      !hash(receipt.acceptedScopeSha256) || !Array.isArray(receipt.pages) || !receipt.pages.length ||
      receipt.pages.length > receipt.sourcePageCount || ledger.examined + receipt.pages.length > 100000) return null;
  for (const [field, evidenceHash] of [['independentReview', 'receiptSha256'],
    ['nativeReadback', 'nativeStateSha256'], ['privateCheckpoint', 'receiptSha256']]) {
    const evidence = receipt[field];
    if (!object(evidence) || evidence.verified !== true || !hash(evidence[evidenceHash]) ||
        evidence.documentKey !== receipt.documentKey || evidence.revision !== receipt.revision ||
        evidence.acceptedScopeSha256 !== receipt.acceptedScopeSha256) return null;
  }
  const count = ledger.counts.get(receipt.sourceSha256);
  if (count !== undefined && count !== receipt.sourcePageCount) return null;
  ledger.counts.set(receipt.sourceSha256, receipt.sourcePageCount);
  ledger.examined += receipt.pages.length;
  let credit = 0, partial = 0, duplicate = 0;
  const localPages = new Set();
  for (const page of receipt.pages) {
    if (!object(page) || !time(page.physicalPage) || page.physicalPage < 1 ||
        page.physicalPage > receipt.sourcePageCount || localPages.has(page.physicalPage) ||
        !['complete', 'partial'].includes(page.coverage)) return null;
    localPages.add(page.physicalPage);
    if (page.coverage === 'partial') { partial++; continue; }
    const identity = receipt.sourceSha256 + ':' + page.physicalPage;
    if (ledger.complete.has(identity)) { duplicate++; continue; }
    ledger.complete.add(identity);
    credit++;
  }
  if (receipt.acceptedScopeSha256 !== sourcePageScopeSha256(receipt)) return null;
  return {credit, partial, duplicate};
}

function measure(round, receiptBacked, sourceCounts) {
  const batches = round?.batches;
  if (!Array.isArray(batches) || batches.length < 2 || batches.length > MAX_BATCHES ||
      !key(round.unit) || !key(round.comparabilityKey) || !hash(round.acceptanceChecksSha256) ||
      round.sameAcceptanceChecksVerified !== true || round.noPriorityDisplacement !== true ||
      !time(round.elapsedMs) || round.elapsedMs === 0 || !time(round.oldestPendingMsBefore) ||
      !time(round.oldestPendingMsAfter) || !time(round.pendingBefore) || !time(round.pendingAfter)) return null;
  const seen = new Set();
  const ledger = {examined: 0, complete: new Set(), counts: sourceCounts};
  let verified = 0, rework = 0, partialPagesNotCredited = 0, duplicatePagesNotCredited = 0;
  const stageMs = Object.fromEntries(STAGES.map(k => [k, 0]));
  for (const b of batches) {
    if (!object(b) || !key(b.batchKey) || seen.has(b.batchKey) || (!receiptBacked && !time(b.verifiedUnits)) ||
        b.independentlyVerified !== true || !object(b.stageMs) ||
        STAGES.some(k => !time(b.stageMs[k])) ||
        Object.keys(b.stageMs).some(k => !STAGES.includes(k))) return null;
    seen.add(b.batchKey);
    if (receiptBacked) {
      const pages = creditPhysicalPages(b.acceptedSourcePages, ledger);
      if (!pages) return null;
      verified += pages.credit;
      partialPagesNotCredited += pages.partial;
      duplicatePagesNotCredited += pages.duplicate;
    } else verified += b.verifiedUnits;
    rework += b.stageMs.rework;
    for (const k of STAGES) stageMs[k] += b.stageMs[k];
  }
  if (![verified, rework, ...Object.values(stageMs)].every(time)) return null;
  const unitsPerHour = (verified / round.elapsedMs) * 3600000;
  return {verified, unitsPerHour, ...(receiptBacked ? {partialPagesNotCredited, duplicatePagesNotCredited} : {}),
    reworkMsPerUnit: verified ? rework / verified : null, stageMs,
    queueGrowth: round.pendingAfter - round.pendingBefore, queueAgeGrowthMs: round.oldestPendingMsAfter - round.oldestPendingMsBefore};
}

/** Two comparable timing rounds, each with at least two source-reviewed verified batches. */
export function compareTimingRounds(input) {
  if (!object(input) || input.version !== VERSION) return fail('invalid_comparison_input');
  const {baseline, candidate} = input;
  const receiptBacked = [baseline, candidate].some(round => Array.isArray(round?.batches) &&
    round.batches.some(batch => object(batch) && Object.hasOwn(batch, 'acceptedSourcePages')));
  if (receiptBacked && (baseline?.unit !== 'physical-source-page' || candidate?.unit !== 'physical-source-page')) {
    return fail('receipt_unit_must_be_physical_source_page');
  }
  const sourceCounts = new Map();
  const a = measure(baseline, receiptBacked, sourceCounts), b = measure(candidate, receiptBacked, sourceCounts);
  if (receiptBacked && (!a || !b)) return fail('missing_or_invalid_source_page_receipt');
  if (!a || !b || baseline.unit !== candidate.unit ||
      baseline.comparabilityKey !== candidate.comparabilityKey ||
      baseline.acceptanceChecksSha256 !== candidate.acceptanceChecksSha256) return fail('rounds_not_comparable');
  const reasons = [];
  if (b.unitsPerHour <= a.unitsPerHour) reasons.push('verified_throughput_not_improved');
  if (a.reworkMsPerUnit === null || b.reworkMsPerUnit === null || b.reworkMsPerUnit > a.reworkMsPerUnit) {
    reasons.push('rework_not_comparable_or_worse');
  }
  if (b.queueGrowth > 0 || b.queueGrowth > a.queueGrowth || b.queueAgeGrowthMs > 0 || b.queueAgeGrowthMs > a.queueAgeGrowthMs) {
    reasons.push('review_backlog_grew_or_aged');
  }
  const comparisonFavoursCandidate = reasons.length === 0;
  if (!receiptBacked) reasons.push('legacy_counts_exploratory_only');
  return {ok: true, code: receiptBacked ? 'VERIFIED_THROUGHPUT_COMPARISON' : 'EXPLORATORY_THROUGHPUT_COMPARISON',
    evidenceMode: receiptBacked ? 'source_page_receipts' : 'exploratory_legacy_counts',
    comparisonFavoursCandidate, recommendAdopting: receiptBacked && comparisonFavoursCandidate,
    baseline: a, candidate: b, reasons, acceptanceEstablished: false};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [mode, path] = process.argv.slice(2);
    if (process.argv.length !== 4 || !['plan', 'compare'].includes(mode) || !path) {
      throw new Error('invalid invocation');
    }
    const st = statSync(path);
    if (!st.isFile() || st.size === 0 || st.size > MAX_INPUT_BYTES) throw new Error('invalid input file');
    const input = JSON.parse(readFileSync(path, 'utf8'));
    const result = mode === 'plan' ? planVerifiedBatches(input) : compareTimingRounds(input);
    process.stdout.write(JSON.stringify(result) + '\n');
    if (!result.ok) process.exitCode = 1;
  } catch {
    process.stdout.write(JSON.stringify(fail('invalid_private_input_or_invocation')) + '\n');
    process.exitCode = 1;
  }
}
