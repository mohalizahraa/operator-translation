import assert from 'node:assert/strict';
import test from 'node:test';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,statSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {auditReaderFrontMatter} from './reader-front-matter.mjs';

const arabic='مثال افتتاحي',en='Opening example.';
const p=(startIndex,text,direction,pageBreakBefore=false)=>({startIndex,paragraph:{
 elements:[{textRun:{content:text+'\n'}}],
 paragraphStyle:{direction,pageBreakBefore}
}});
const L='LEFT_TO_RIGHT',R='RIGHT_TO_LEFT';
const manifest=()=>({
 expectedRevision:'rev-fixture',sourceSha256:'8'.repeat(64),sourcePageCount:32,
 document:{revisionId:'rev-fixture',tabs:[{tabProperties:{tabId:'tab1'},documentTab:{body:{content:[
  p(1,'A synthetic title',L),p(20,'',L,true),p(22,arabic,R),p(45,en,L),
  p(75,'First substantive chapter',L,true),p(100,'The scholar cited Catalogue Fixture 33.',L)
 ]}}}]},
 frontMatter:{tabId:'tab1',lastFrontSourcePage:4,firstOutsideFront:{startIndex:75,exactParagraph:'First substantive chapter'},assignments:[
  {key:'ar1-title',page:1,classification:'retained',sourceWitness:'fixture visual p1',readerBlocks:[{exactParagraphs:['A synthetic title']}]},
  {key:'ar2-admin',page:2,classification:'administrative',sourceWitness:'fixture visual p2',excludedFragments:['Catalogue Fixture 33','Orders and pricing']},
  {key:'ar3-opening',page:3,classification:'retained',sourceWitness:'fixture visual p3',readerBlocks:[{exactParagraphs:[arabic,en],directions:[R,L],standalone:true}]},
  {key:'ar4-blank',page:4,classification:'blank',sourceWitness:'fixture visual p4'}
 ]}
});
const content=x=>x.document.tabs[0].documentTab.body.content;
const codes=p=>p.findings.map(k=>k.code).sort();

test('standalone bilingual front page, intentional admin absence and later scholarly mention yield no front flags',()=>{
 const r=auditReaderFrontMatter(manifest());
 assert.equal(r.classifiedPhysicalPages,4);
 assert.equal(r.acceptance,'not_assessed');
 assert.deepEqual(r.findings,[]);
});
test('finds admin in front, missing Arabic, known uncertainty and uncovered source pages',()=>{
 const x=manifest();
 content(x).splice(1,1,p(20,'Orders and pricing',L));
 content(x).splice(2,1);
 x.frontMatter.assignments.pop();
 x.frontMatter.assignments.push({key:'uncertain',page:2,classification:'unresolved',sourceWitness:'fixture unreadable margin'});
 assert.deepEqual(codes(auditReaderFrontMatter(x)),[
  'front_source_page_not_classified','missing_retained_front_block',
  'possible_administration_in_reader_front','source_classification_unresolved'
 ]);
});
test('mixed source may preserve title while omitting catalogue matter',()=>{
 const x=manifest();
 x.frontMatter.assignments[0].classification='mixed';
 x.frontMatter.assignments[0].excludedFragments=['Old Catalogue'];
 content(x).splice(1,0,p(19,'Old Catalogue',L));
 assert.deepEqual(codes(auditReaderFrontMatter(x)),['possible_administration_in_reader_front']);
});
test('checks native directions and dedicated-page boundaries without certifying physical layout',()=>{
 const x=manifest();
 content(x)[1].paragraph.paragraphStyle.pageBreakBefore=false;
 content(x)[2].paragraph.paragraphStyle.direction=L;
 assert.deepEqual(codes(auditReaderFrontMatter(x)),['front_block_direction_not_verified','standalone_display_break_not_evidenced']);
 const y=manifest();
 content(y).splice(4,0,p(65,'',L,true),p(68,'',L,true));
 assert.deepEqual(codes(auditReaderFrontMatter(y)),[]);
});
test('fails closed on stale revision, moved heading, and invented completeness',()=>{
 const x=manifest();x.expectedRevision='stale';
 assert.throws(()=>auditReaderFrontMatter(x),/revision_mismatch/);
 const y=manifest();y.frontMatter.firstOutsideFront.exactParagraph='Wrong heading';
 assert.throws(()=>auditReaderFrontMatter(y),/boundary_mismatch/);
 const z=manifest();z.frontMatter.assignments[1].excludedFragments=[];
 assert.throws(()=>auditReaderFrontMatter(z),/invalid_front_matter_class_evidence/);
});
test('CLI exports only private local evidence and refuses clobbering',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'front-fixture-'));
 try{
  const a=join(tmp,'private.json'),b=join(tmp,'result.json');
  writeFileSync(a,JSON.stringify(manifest()));
  const cli=fileURLToPath(new URL('./reader-front-matter.mjs',import.meta.url));
  const run=()=>spawnSync(process.execPath,[cli,a,b],{encoding:'utf8'});
  const out=run();
  assert.equal(out.status,0,out.stderr);
  assert.deepEqual(JSON.parse(out.stdout),{status:'CANDIDATES_ONLY',classifiedPhysicalPages:4,findings:0});
  assert.equal(statSync(b).mode&0o777,0o600);
  const prev=readFileSync(b,'utf8');
  assert.equal(run().status,1);
  assert.equal(readFileSync(b,'utf8'),prev);
 } finally {rmSync(tmp,{recursive:true,force:true})}
});
