import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { auditTranslationCandidates } from './audit-translation-candidates.mjs';

const AR='مِثَال تَجْرِيبِي';
const EN='A synthetic example.';
const paragraph=(x,n,noteId)=>({startIndex:n,paragraph:{elements:[
 {startIndex:n,textRun:{content:x+'\n'}},
 ...(noteId?[{startIndex:n+x.length,footnoteReference:{footnoteId:noteId}}]:[]),
]}});
const note={content:[paragraph('An example note.',0)]};
function make(body, defs={}) {
 return {sourceSha256:'a'.repeat(64),sourcePageCount:12,expectedRevision:'mock-revision',
  document:{revisionId:'mock-revision',tabs:[{tabProperties:{tabId:'t.synthetic'},documentTab:{body:{content:body},footnotes:defs}}]},
  units:[{id:'unit-1',tabId:'t.synthetic',sourcePage:2,sourceEvidence:'verified',
   englishParagraph:EN,arabicParagraphs:[AR]}]};
}
const codes=result=>result.findings.map(a=>a.code).sort();

test('exact adjacent pair and note raise no candidate, never an acceptance',()=>{
 const x=make([paragraph(AR,8),paragraph(EN,28,'f')],{f:note});
 x.units[0].expectedFootnoteId='f';
 const result=auditTranslationCandidates(x);
 assert.equal(result.acceptance,'not_assessed');
 assert.deepEqual(result.findings,[]);
});

test('distinguishes missing, wrong-location, repeated text and broken anchor',()=>{
 const x=make([paragraph(AR,10),paragraph(AR,27),paragraph(EN,44,'missing'),
  paragraph('Intervening paragraph.',80),paragraph(EN,110,'missing')]);
 x.units[0].expectedFootnoteId='expected';
 const c=codes(auditTranslationCandidates(x));
 for(const k of ['possible_duplicate_english_anchor','missing_exact_preceding_arabic','immediately_repeated_arabic_block',
  'missing_or_empty_native_note','repeated_native_note_anchor','expected_note_anchor_not_at_english_block']) {
  assert.ok(c.includes(k),k);
 }
 assert.deepEqual(codes(auditTranslationCandidates(make([paragraph(AR,1)]))),['missing_exact_english_anchor']);
});

test('protects intentional recurrence, exact Arabic variants and native block boundaries',()=>{
 const both=make([paragraph(AR,8),paragraph(EN,30),paragraph(AR,55),paragraph(EN,80)]);
 both.units[0].expectedCount=2;
 assert.equal(auditTranslationCandidates(both).findings.length,0);
 const different=make([paragraph(AR.replace('ِ','َ'),8),paragraph(EN,30)]);
 assert.deepEqual(codes(auditTranslationCandidates(different)),['missing_exact_preceding_arabic']);
 const separated=make([paragraph(AR,8),{startIndex:25,sectionBreak:{}},paragraph(EN,30)]);
 assert.deepEqual(codes(auditTranslationCandidates(separated)),['missing_exact_preceding_arabic']);
});

test('records source holds without inferring omissions and fails closed on unsuitable input',()=>{
 const x=make([paragraph(EN,5)]); x.units[0].sourceEvidence='unreadable';
 assert.deepEqual(codes(auditTranslationCandidates(x)),['held_for_source_verification']);
 x.units[0].sourcePage=13;
 assert.throws(()=>auditTranslationCandidates(x),/invalid_source_unit/);
 x.units[0].sourcePage=2; x.units[0].sourceEvidence='inferred';
 assert.throws(()=>auditTranslationCandidates(x),/unverified_or_invalid_source_unit/);
 x.expectedRevision='moved';
 assert.throws(()=>auditTranslationCandidates(x),/revision_mismatch/);
});

test('checks nested native notes; a table interrupts direct body adjacency',()=>{
 const tableCell={content:[paragraph('Table entry.',24,'empty')]};
 const x=make([paragraph(AR,2),{table:{tableRows:[{tableCells:[tableCell]}]}},paragraph(EN,100)],
  {empty:{content:[paragraph('    ',0)]}});
 assert.deepEqual(codes(auditTranslationCandidates(x)),['missing_exact_preceding_arabic','missing_or_empty_native_note']);
});

test('CLI emits only counts, writes a new private report, and rejects overwrite',()=>{
 const root=mkdtempSync(join(tmpdir(),'quote-audit-fixture-'));
 try {
  const input=join(root,'inputs.json'), output=join(root,'report.json');
  const cli=fileURLToPath(new URL('./audit-translation-candidates.mjs',import.meta.url));
  writeFileSync(input,JSON.stringify(make([paragraph(EN,8)])));
  const cmd=()=>spawnSync(process.execPath,[cli,input,output],{encoding:'utf8'});
  const first=cmd(); assert.equal(first.status,0,first.stderr);
  assert.deepEqual(JSON.parse(first.stdout),{status:'CANDIDATES_ONLY',unitsInspected:1,candidates:1});
  assert.equal(statSync(output).mode&0o777,0o600);
  const saved=readFileSync(output,'utf8');
  assert.deepEqual(codes(JSON.parse(saved)),['missing_exact_preceding_arabic']);
  assert.equal(cmd().status,1);
  assert.equal(readFileSync(output,'utf8'),saved);
 } finally { rmSync(root,{recursive:true,force:true}); }
});
