import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const sha256 = /^[0-9a-f]{64}$/i;
const paragraph = s => s.replace(/\r\n/g, '\n').replace(/\n$/, '');
const plain = p => paragraph((p?.elements ?? []).map(e => e.textRun?.content ?? '').join(''));

function bounds(value, max) {
 return Number.isSafeInteger(value) && value > 0 && value <= max;
}

function tabsOf(document) {
 if (!document || typeof document !== 'object') throw Error('invalid_document');
 const out = new Map();
 function add(id, tab) {
  if (typeof id !== 'string' || !id || out.has(id) || !Array.isArray(tab?.body?.content)) {
   throw Error('incomplete_document_tabs');
  }
  out.set(id, tab);
 }
 function walk(tabs) {
  for (const item of tabs) {
   add(item.tabId ?? item.tabProperties?.tabId, item.documentTab ?? item);
   if (item.childTabs != null) {
    if (!Array.isArray(item.childTabs)) throw Error('invalid_child_tabs');
    walk(item.childTabs);
   }
  }
 }
 if (Array.isArray(document.tabs) && document.tabs.length) walk(document.tabs);
 else add('main', document);
 return out;
}

function walkElements(content, visit) {
 if (!Array.isArray(content)) throw Error('incomplete_segment');
 for (const item of content) {
  if (item.paragraph) visit(item);
  else if (item.table) for (const row of item.table.tableRows ?? []) {
   for (const cell of row.tableCells ?? []) walkElements(cell.content, visit);
  }
  else if (item.tableOfContents) walkElements(item.tableOfContents.content, visit);
 }
}

/**
 * Produce only review candidates from a private, source-verified occurrence inventory
 * and an exact native readback. It does not classify manuscript prose on its own,
 * modify a document, or certify translation, formatting, or citation placement.
 */
export function auditTranslationCandidates(input) {
 const { document, expectedRevision, sourceSha256, sourcePageCount, units } = input ?? {};
 if (typeof expectedRevision !== 'string' || !expectedRevision ||
     document?.revisionId !== expectedRevision) throw Error('revision_mismatch');
 if (typeof sourceSha256 !== 'string' || !sha256.test(sourceSha256) ||
     !bounds(sourcePageCount, 100000) || !Array.isArray(units) || units.length > 100000) {
  throw Error('invalid_source_inventory');
 }
 const tabs = tabsOf(document);
 const findings = [];
 const bodyByTab = new Map();
 const refsByTab = new Map();
 const anchorsByTab = new Map();

 for (const [tabId, tab] of tabs) {
  const body = [];
  // Each container is a separate lane: neither a table boundary nor a section
  // break counts as paragraph adjacency in the exact source-pair check.
  for (const el of tab.body.content) body.push(el.paragraph ? el : null);
  bodyByTab.set(tabId, body);
  const anchors = new Map();
  for (const [i, el] of body.entries()) {
   if (!el) continue;
   const s = plain(el.paragraph);
   let matched = anchors.get(s);
   if (!matched) { matched = []; anchors.set(s, matched); }
   matched.push(i);
  }
  anchorsByTab.set(tabId, anchors);
  const refs = new Map();
  refsByTab.set(tabId, refs);
  function scan(elements, surface, segmentId) {
   walkElements(elements, el => {
    for (const e of el.paragraph.elements ?? []) {
     const id = e.footnoteReference?.footnoteId;
     if (!id) continue;
     const locations = refs.get(id) ?? [];
     locations.push({ surface, segmentId, at: e.startIndex ?? el.startIndex ?? null });
     refs.set(id, locations);
    }
   });
  }
  scan(tab.body.content, 'body', null);
  for (const segment of ['headers', 'footers', 'footnotes']) {
   for (const [id, value] of Object.entries(tab[segment] ?? {})) {
    scan(value.content, segment, id);
   }
  }
  for (const [noteId, locations] of refs) {
   let noteHasText = false;
   const def = tab.footnotes?.[noteId];
   if (def) walkElements(def.content, ({paragraph:p}) => {
    if (plain(p).trim() || p.elements?.some(e => e.inlineObjectElement || e.equation)) noteHasText=true;
   });
   if (!def || !noteHasText) findings.push({code:'missing_or_empty_native_note',tabId,noteId,locations});
   if (locations.length > 1) findings.push({code:'repeated_native_note_anchor',tabId,noteId,locations});
  }
 }

 const ids = new Set();
 for (const unit of units) {
  const { id, tabId, sourcePage, englishParagraph, arabicParagraphs,
          sourceEvidence, expectedCount=1, expectedFootnoteId } = unit ?? {};
  if (typeof id !== 'string' || !id || ids.has(id) || !bodyByTab.has(tabId) ||
      !bounds(sourcePage, sourcePageCount)) throw Error('invalid_source_unit');
  ids.add(id);
  if (sourceEvidence === 'unreadable' || sourceEvidence === 'ambiguous') {
   findings.push({code:'held_for_source_verification',id,tabId,sourcePage});
   continue;
  }
  if (sourceEvidence !== 'verified' || typeof englishParagraph !== 'string' || !englishParagraph.trim() ||
      !Array.isArray(arabicParagraphs) || !arabicParagraphs.length || arabicParagraphs.length>40 ||
      arabicParagraphs.some(s => typeof s !== 'string' || !/\p{Script=Arabic}/u.test(s)) ||
      !bounds(expectedCount,1000) ||
      (expectedFootnoteId != null && (typeof expectedFootnoteId!=='string' || !expectedFootnoteId))) {
   throw Error('unverified_or_invalid_source_unit');
  }
  const body = bodyByTab.get(tabId);
  const matches = anchorsByTab.get(tabId).get(paragraph(englishParagraph)) ?? [];
  const add = (code, extra={}) => findings.push({code,id,tabId,sourcePage,...extra});
  if (matches.length<expectedCount) add('missing_exact_english_anchor',{expectedCount,observedCount:matches.length});
  if (matches.length>expectedCount) add('possible_duplicate_english_anchor',{expectedCount,observedCount:matches.length});
  for (const n of matches) {
   const element = body[n];
   const location = {at:element.startIndex??null};
   const arabic=arabicParagraphs.map(paragraph);
   const pairedAt=(end, words) => end>=words.length && words.every((s,k)=>{
    const prev=body[end-words.length+k];
    return !!prev && plain(prev.paragraph)===s;
   });
   if (!pairedAt(n,arabic)) add('missing_exact_preceding_arabic',{...location});
   else if (pairedAt(n-arabic.length,arabic)) add('immediately_repeated_arabic_block',{...location});
   if (expectedFootnoteId &&
       !(element.paragraph.elements??[]).some(e=>e.footnoteReference?.footnoteId===expectedFootnoteId)) {
    add('expected_note_anchor_not_at_english_block',{...location,expectedFootnoteId});
   }
  }
 }
 return { kind:'translation-review-candidates', acceptance:'not_assessed',
  sourcePageCount, unitsInspected:ids.size, findings };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
 try {
  const [, , source, privateOutput, ...extra] = process.argv;
  if (!source || !privateOutput || extra.length) throw Error('usage');
  const input=JSON.parse(readFileSync(source,'utf8'));
  const report=auditTranslationCandidates(input);
  writeFileSync(privateOutput,JSON.stringify(report,null,2)+'\n',{mode:0o600,flag:'wx'});
  console.log(JSON.stringify({status:'CANDIDATES_ONLY',unitsInspected:report.unitsInspected,candidates:report.findings.length}));
 } catch {
  console.error('TRANSLATION_CANDIDATE_AUDIT_FAILED: rejected input or output unavailable');
  process.exitCode=1;
 }
}
