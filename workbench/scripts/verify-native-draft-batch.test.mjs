import test from 'node:test';
import assert from 'node:assert/strict';
import {LEGACY_ENGLISH_ONLY_PROFILE,planNativeDraftBatch} from './prepare-native-draft-batch.mjs';
import {inspectNativeDraftBatch} from './verify-native-draft-batch.mjs';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const rev='revision-verified-src-12345', finalRev='revision-final-verified-ABCDE',sha='a'.repeat(64);
const entries=[{type:'heading',text:'A synthetic heading'},{type:'body',text:'Alpha 😀 footnote appears here.'},{type:'bullet',text:'First point'},{type:'bullet',text:'Second point'},{type:'numbered',text:'What is correct?'},{type:'numbered',text:'What is not?'}];
const notes=[{entryIndex:1,anchorText:'footnote',text:'One synthetic source note.'}];
const docBefore={revisionId:rev,tabs:[{tabId:'t.0',body:{content:[{endIndex:1,sectionBreak:{}},{startIndex:1,endIndex:30,paragraph:{elements:[{textRun:{content:'Pre-existing fixture text.\n'}}]}},{startIndex:30,endIndex:31,paragraph:{elements:[{textRun:{content:'\n'}}]}}]}}]};
const manifest={projectId:12,sourceSha256:sha,targetRevision:rev,coverageAudited:true,existingUnits:[{fromPage:1,toPage:1,sourceUnitId:'old'}]};
const proposed={mode:'append',projectId:12,sourceUnitId:'fixture-2',sourceSha256:sha,fromPage:2,toPage:2,currentTargetRevision:rev};
function fixture(){
  const plan=planNativeDraftBatch({formatProfile:LEGACY_ENGLISH_ONLY_PROFILE,document:docBefore,projectId:12,manifest,proposed,tabId:'t.0',entries,notes});
  const phase1Result={revisionId:'phase-one-rev-12345',replies:plan.requests.map(()=>({}))};
  const noteId='kix.synthetic';
  phase1Result.replies[plan.privateNotePlan.replyOffset]={createFootnote:{footnoteId:noteId}};
  const phase2Result={revisionId:finalRev,replies:[{},{}]};
  const st=(type)=>({weightedFontFamily:{fontFamily:'Amiri'},fontSize:{magnitude:type==='heading'?18:14,unit:'PT'},bold:type==='heading'});
  const body=[{endIndex:1,sectionBreak:{}},{startIndex:1,endIndex:30,paragraph:{elements:[{textRun:{content:'Pre-existing fixture text.\n'}}]}}];
  let idx=30;
  for(const [i,e] of entries.entries()){
    const el=[];
    if(i===1){
      const pos=e.text.indexOf('footnote')+'footnote'.length;
      el.push({textRun:{content:e.text.slice(0,pos),textStyle:st(e.type)}});
      el.push({footnoteReference:{footnoteId:noteId}});
      el.push({textRun:{content:e.text.slice(pos)+'\n',textStyle:st(e.type)}});
    }else el.push({textRun:{content:e.text+'\n',textStyle:st(e.type)}});
    const group=i===2||i===3?'a':i===4||i===5?'b':null;
    const p={elements:el,paragraphStyle:{namedStyleType:e.type==='heading'?'HEADING_3':'NORMAL_TEXT'}};
    if(group)p.bullet={listId:group,nestingLevel:0};
    const end=idx+e.text.length+1+(i===1?1:0);
    body.push({startIndex:idx,endIndex:end,paragraph:p});idx=end;
  }
  body.push({startIndex:idx,endIndex:idx+1,paragraph:{elements:[{textRun:{content:'\n'}}]}});
  const footnotes={[noteId]:{content:[{paragraph:{elements:[{textRun:{content:' '+notes[0].text+'\n',textStyle:{weightedFontFamily:{fontFamily:'Amiri'},fontSize:{magnitude:10,unit:'PT'}}}}]}}]}};
  const document={revisionId:finalRev,tabs:[{tabId:'t.0',body:{content:body},footnotes}]};
  return {formatProfile:LEGACY_ENGLISH_ONLY_PROFILE,document,tabId:'t.0',entries,notes,phase1Plan:plan,phase1Result,phase2Result};
}
test('one source-controlled native batch verifies while explicitly leaving semantic/release gates open',()=>{
  const r=inspectNativeDraftBatch(fixture());
  assert.equal(r.nativeStructureVerified,true);assert.equal(r.paragraphs,6);assert.equal(r.notes,1);
  assert.equal(r.sourceFidelity,'NOT_CHECKED');assert.equal(r.renderedPdf,'NOT_CHECKED');assert.equal(r.sourcePagesAccepted,0);
});
test('one-point inherited font is a fail-closed regression',()=>{
  const f=fixture();f.document.tabs[0].body.content[4].paragraph.elements[0].textRun.textStyle.fontSize.magnitude=1;
  assert.throws(()=>inspectNativeDraftBatch(f),/INHERITED_OR_INCORRECT_TEXT_STYLE/);
});
test('wrong source note or missing anchor cannot be counted as native QA',()=>{
  const f=fixture();f.document.tabs[0].footnotes['kix.synthetic'].content[0].paragraph.elements[0].textRun.content='Wrong note\n';
  assert.throws(()=>inspectNativeDraftBatch(f),/FOOTNOTE_TEXT_MISMATCH/);
  const g=fixture();g.document.tabs[0].body.content[3].paragraph.elements=g.document.tabs[0].body.content[3].paragraph.elements.filter(x=>!x.footnoteReference);
  assert.throws(()=>inspectNativeDraftBatch(g),/NOTE_ANCHOR_COUNT_MISMATCH|PARAGRAPH_TEXT_MISMATCH/);
});
test('stale target or changed list group cannot be accepted',()=>{
  const f=fixture();f.document.revisionId='external-edit-after-phase2';
  assert.throws(()=>inspectNativeDraftBatch(f),/UNCONFIRMED_FINAL_REVISION/);
  const g=fixture();g.document.tabs[0].body.content[5].paragraph.bullet.listId='mismatched';
  assert.throws(()=>inspectNativeDraftBatch(g),/LIST_GROUPING_MISMATCH/);
});
test('wrong note placement is rejected even with matching text and reference ID',()=>{
  const f=fixture(),p=f.document.tabs[0].body.content[3].paragraph;
  const first=p.elements[0].textRun.content;
  p.elements[0].textRun.content=first.slice(0,-1);
  p.elements[2].textRun.content=first.slice(-1)+p.elements[2].textRun.content;
  assert.throws(()=>inspectNativeDraftBatch(f),/NOTE_ANCHOR_POSITION_MISMATCH/);
});

test('the read-only verifier CLI consumes only private input files and emits a source-incomplete receipt',()=>{
  const f=fixture(),dir=mkdtempSync(join(tmpdir(),'native-qa-cli-'));
  try{
    const paths=['doc.json','batch.json','plan.json','first.json','second.json'].map(p=>join(dir,p));
    const objs=[f.document,{formatProfile:f.formatProfile,entries:f.entries,notes:f.notes},f.phase1Plan,f.phase1Result,f.phase2Result];
    paths.forEach((p,i)=>writeFileSync(p,JSON.stringify(objs[i])));
    const script=fileURLToPath(new URL('./verify-native-draft-batch.mjs',import.meta.url));
    const run=spawnSync(process.execPath,[script,...paths,'t.0'],{encoding:'utf8'});
    assert.equal(run.status,0,run.stderr);
    assert.ok(run.stdout.includes('NATIVE_BATCH_QA_RESULT'));
    assert.ok(run.stdout.includes('NOT_CHECKED'));
    assert.equal(run.stdout.includes('A synthetic heading'),false);
  }finally{rmSync(dir,{recursive:true,force:true});}
});

test('note-free source batch verifies after phase one without inventing a phase-two revision',()=>{
  const f=fixture();
  const revised=planNativeDraftBatch({formatProfile:LEGACY_ENGLISH_ONLY_PROFILE,document:docBefore,projectId:12,manifest,proposed,tabId:'t.0',entries,notes:[]});
  f.phase1Plan=revised;
  f.phase1Result={revisionId:'confirmed-note-free-revision',replies:revised.requests.map(()=>({}))};
  f.phase2Result=null;
  f.notes=[];
  f.document.revisionId=f.phase1Result.revisionId;
  f.document.tabs[0].footnotes={};
  f.document.tabs[0].body.content[3].paragraph.elements=[{textRun:{content:entries[1].text+'\n',textStyle:{weightedFontFamily:{fontFamily:'Amiri'},fontSize:{magnitude:14,unit:'PT'},bold:false}}}];
  const result=inspectNativeDraftBatch(f);
  assert.equal(result.nativeStructureVerified,true);
  assert.equal(result.notes,0);
});

test('verifier will not certify a V4 target or an unlabelled legacy plan',()=>{
  const f=fixture();
  assert.throws(()=>inspectNativeDraftBatch({...f,formatProfile:'real-scale-v4'}),/EXPLICIT_LEGACY_ENGLISH_ONLY_PROFILE_REQUIRED/);
  delete f.phase1Plan.privateNotePlan.formatProfile;
  assert.throws(()=>inspectNativeDraftBatch(f),/EXPLICIT_LEGACY_ENGLISH_ONLY_PROFILE_REQUIRED/);
});
