import test from 'node:test';
import assert from 'node:assert/strict';
import {assessReaderEdition} from './reader-edition-preflight.mjs';
const black={foregroundColor:{color:{rgbColor:{}}}};
const gray={foregroundColor:{color:{rgbColor:{red:.4,green:.4,blue:.4}}}};
const green={foregroundColor:{color:{rgbColor:{red:56/255,green:118/255,blue:29/255}}}};
const font=(size=24)=>({fontSize:{magnitude:size,unit:'PT'},weightedFontFamily:{fontFamily:'Amiri'},bold:true});
const run=(content,textStyle={})=>({textRun:{content,textStyle}});
const par=(elements,namedStyleType='NORMAL_TEXT',props={})=>({paragraph:{elements,paragraphStyle:{namedStyleType,...props}}});
function fixture(){
 const body={content:[par([run('Lesson One\n',font())],'HEADING_1'),par([run('A chapter title\n',font())],'HEADING_1'),par([run('Source prose with an ordinary bibliographic page reference, p. 42.\n'),{footnoteReference:{footnoteId:'note'}}]),par([run('﴾A translated verse.﴿\n',green)])]};
 return{expectedRevision:'synthetic-r1',coverageAudited:true,document:{revisionId:'synthetic-r1',tabs:[{body,namedStyles:{styles:[{namedStyleType:'NORMAL_TEXT',textStyle:black},{namedStyleType:'HEADING_1',textStyle:black},{namedStyleType:'HEADING_3',textStyle:gray}]},footnotes:{note:{content:[par([run('Author, Book, p. 42.\n')])]}}}]}};
}
test('valid black and bracketed green manuscript with paired 24 pt headings passes',()=>assert.equal(assessReaderEdition(fixture()).ok,true));
test('production marker split over text runs is blocked in the body',()=>{let f=fixture();f.document.tabs[0].body.content.push(par([run('EDITORIAL SOURCE/ENGLISH '),run('CHECKPOINT — internal batch evidence')]));assert.equal(assessReaderEdition(f).counts.operationalMarkers,1);assert.equal(assessReaderEdition(f).ok,false);});
test('smaller chapter label fails despite valid H1',()=>{let f=fixture();f.document.tabs[0].body.content[0]=par([run('Lesson One\n',font(18))],'HEADING_1');assert.equal(assessReaderEdition(f).counts.invalidHeadingPairs,1);});
test('inherited gray and explicit gray fail; deliberate green outside verse fails',()=>{let f=fixture();f.document.tabs[0].body.content.push(par([run('Inherited heading')],'HEADING_3'),par([run('Gray body',gray)]),par([run('Not verse',green)]));assert.equal(assessReaderEdition(f).counts.nonBlackRuns,3);});
test('metadata in note and header, and proposed progress token, fail without leaking text',()=>{let f=fixture(),t=f.document.tabs[0];t.footnotes.note.content.push(par([run('Physical source page 42')]));t.headers={h:{content:[par([run('WORKING DRAFT / EVIDENCE CHECKPOINT — metadata')])]}};f.proposedParagraphs=['⟦WBPROGRESS:1:2:3⟧'];let r=assessReaderEdition(f);assert.equal(r.counts.operationalMarkers,3);assert.equal(r.ok,false);assert.ok(!JSON.stringify(r).includes('metadata'));});
test('stale revision, missing note, absent coverage, unresolved color fail closed',()=>{let f=fixture();f.expectedRevision='stale';assert.equal(assessReaderEdition(f).ok,false);f=fixture();delete f.document.tabs[0].footnotes.note;assert.equal(assessReaderEdition(f).counts.missingFootnotes,1);f=fixture();delete f.coverageAudited;assert.equal(assessReaderEdition(f).ok,false);f=fixture();f.document.tabs[0].namedStyles.styles=[];assert.ok(assessReaderEdition(f).counts.unresolvedColorRuns>0);});

const syntheticBold={bold:true};
function matchedQuoteFixture(){
 const f=fixture(), t=f.document.tabs[0];
 t.tabId='synthetic-tab';
 t.body.content.push(
  {...par([run('مثال عربي أول',syntheticBold)]),startIndex:200},
  {...par([run('والمثال الثاني',syntheticBold)]),startIndex:218},
  {...par([run('First translated paragraph.',syntheticBold)]),startIndex:234},
  {...par([run('Second ',syntheticBold),run('translated paragraph.',{bold:false})]),startIndex:263},
 );
 f.semanticStyleEvidence={revisionId:f.document.revisionId,matchedCitedQuotes:[{
  tabId:t.tabId, arabicParagraphStartIndices:[200,218],englishParagraphStartIndices:[234,263],
 }]};
 return f;
}
test('unbold English continuation in verified Arabic-first cited block blocks preflight',()=>{
 const f=matchedQuoteFixture(), result=assessReaderEdition(f);
 assert.equal(result.counts.citedQuotePairsChecked,1);
 assert.equal(result.counts.unboldEnglishQuoteParagraphs,1);
 assert.equal(result.ok,false);
 assert.ok(!JSON.stringify(result).includes('Second'));
 const p=f.document.tabs[0].body.content.at(-1).paragraph;
 p.elements[1].textRun.textStyle.bold=true;
 assert.equal(assessReaderEdition(f).ok,true);
});
test('ordinary unbold prose does not become a quote without exact human-reviewed evidence',()=>{
 const f=matchedQuoteFixture();delete f.semanticStyleEvidence;
 const result=assessReaderEdition(f);
 assert.equal(result.ok,true);
 assert.equal(result.counts.citedQuotePairsChecked,0);
 assert.equal(result.counts.unboldEnglishQuoteParagraphs,0);
});
test('stale, reversed, noncontiguous and wrong-tab quote evidence never guesses a scope',()=>{
 for (const mutate of [
  f=>f.semanticStyleEvidence.revisionId='other',
  f=>{const q=f.semanticStyleEvidence.matchedCitedQuotes[0];[q.arabicParagraphStartIndices,q.englishParagraphStartIndices]=[q.englishParagraphStartIndices,q.arabicParagraphStartIndices];},
  f=>f.document.tabs[0].body.content.splice(-2,0,{...par([run('An attribution or authorial interlude.')]),startIndex:233}),
  f=>f.semanticStyleEvidence.matchedCitedQuotes[0].tabId='other',
 ]){
  const f=matchedQuoteFixture();mutate(f);
  const r=assessReaderEdition(f);
  assert.equal(r.ok,false);
  assert.equal(r.counts.invalidCitedQuoteEvidence,1);
  assert.equal(r.counts.unboldEnglishQuoteParagraphs,0);
 }
});
function overviewFixture(heading, allMarked=false, markFinal=true){
 const f=fixture(), t=f.document.tabs[0], marked={listId:'synthetic-list',nestingLevel:0};
 const entry=(value,mark)=>{const p=par([run(value)]);if(mark)p.paragraph.bullet=marked;return p;};
 t.body.content.push(par([run(heading)],'HEADING_2'),
  entry('Lesson One: First synthetic topic',allMarked),
  entry('Lesson Sixteen: Other synthetic topic',allMarked),
  entry('Conclusion and Recommendations',markFinal),
  par([run('\n')]),par([run('Another section')],'HEADING_2'));
 return f;
}
test('lone native final bullet is caught in first and second volume overviews',()=>{
 for(const n of ['First','Second']){
  const f=overviewFixture(`Lessons in the ${n} Volume`);
  assert.equal(assessReaderEdition(f).counts.volumeOverviewLoneFinalBullets,1);
  assert.equal(assessReaderEdition(f).ok,false);
 }
});
test('uniform native lists, unbulleted peers and chapter-end lists are unaffected',()=>{
 for(const f of [
  overviewFixture('Lessons in the First Volume',true),
  overviewFixture('Lessons in the Second Volume',false,false),
  overviewFixture('End-of-chapter review',true),
  overviewFixture('A distinct chapter-end heading'),
 ]){
  assert.equal(assessReaderEdition(f).counts.volumeOverviewLoneFinalBullets,0);
  assert.equal(assessReaderEdition(f).ok,true);
 }
});
test('native nested tab envelope and named-style bold inheritance are supported',()=>{
 const f=matchedQuoteFixture(), t=f.document.tabs[0];
 const continuation=t.body.content.at(-1).paragraph;
 continuation.elements[1].textRun.textStyle={};
 t.namedStyles.styles[0].textStyle.bold=true;
 f.document.tabs=[{tabProperties:{tabId:'synthetic-main'},documentTab:{...t,body:{content:[par([run('Other paragraph')])]}},childTabs:[
  {tabProperties:{tabId:'synthetic-tab'},documentTab:t},
 ]}];
 assert.equal(assessReaderEdition(f).ok,true);
 continuation.elements[1].textRun.textStyle.bold=false;
 assert.equal(assessReaderEdition(f).counts.unboldEnglishQuoteParagraphs,1);
});

test('required release evidence fails closed on omission, incomplete coverage and stale revision',()=>{
 const f=fixture();
 f.requireSemanticStyleEvidence=true;
 assert.equal(assessReaderEdition(f).counts.invalidCitedQuoteEvidence,1);
 for(const complete of [undefined,false,'true']){
  f.semanticStyleEvidence={revisionId:f.document.revisionId,citedQuoteInventoryComplete:complete,matchedCitedQuotes:[]};
  const result=assessReaderEdition(f);
  assert.equal(result.ok,false);
  assert.equal(result.counts.citedQuoteInventoryComplete,0);
 }
 f.semanticStyleEvidence={revisionId:'stale',citedQuoteInventoryComplete:true,matchedCitedQuotes:[]};
 assert.equal(assessReaderEdition(f).ok,false);
 f.semanticStyleEvidence.revisionId=f.document.revisionId;
 assert.equal(assessReaderEdition(f).ok,true); // Explicitly verified quote-free edition.
 assert.equal(assessReaderEdition(f).counts.citedQuoteInventoryComplete,1);
});
test('explicit complete inventory still checks every supplied quote for bold',()=>{
 const f=matchedQuoteFixture();
 f.requireSemanticStyleEvidence=true;
 f.semanticStyleEvidence.citedQuoteInventoryComplete=true;
 assert.equal(assessReaderEdition(f).counts.unboldEnglishQuoteParagraphs,1);
 assert.equal(assessReaderEdition(f).ok,false);
 f.document.tabs[0].body.content.at(-1).paragraph.elements[1].textRun.textStyle.bold=true;
 assert.equal(assessReaderEdition(f).ok,true);
});

function v4SemanticFixture() {
 const f=matchedQuoteFixture(),t=f.document.tabs[0];
 const v4Verse={foregroundColor:{color:{rgbColor:{red:10/255,green:115/255,blue:54/255}}}};
 const v4Opener=[run('Lesson One',font(20)),run('\v'),run('A synthetic lesson title\n',font(20))];
 t.body.content.splice(0,2,par(v4Opener,'HEADING_1',{alignment:'CENTER',headingId:'synthetic-opener'}));
 t.body.content.find(p=>p.paragraph.elements[0].textRun.content.startsWith('﴾')).paragraph.elements[0].textRun.textStyle=v4Verse;
 t.body.content.at(-1).paragraph.elements[1].textRun.textStyle.bold=true;
 t.body.content.push(...overviewFixture('Lessons in the First Volume',false,false).document.tabs[0].body.content.slice(4));
 f.formatProfile='real-scale-v4';
 f.expectedOpenerCount=1;
 f.requireSemanticStyleEvidence=true;
 f.semanticStyleEvidence.citedQuoteInventoryComplete=true;
 return f;
}

test('v4 release route accepts v4 20pt/green styling with both languages bold and clean overview',()=>{
 const f=v4SemanticFixture(), r=assessReaderEdition(f);
 assert.equal(r.ok,true,JSON.stringify(r));
 assert.equal(r.counts.headingPairs,1);
 assert.equal(r.counts.citedQuotePairsChecked,1);
 assert.equal(r.counts.citedQuoteInventoryComplete,1);
 assert.equal(r.counts.volumeOverviewLoneFinalBullets,0);
 assert.equal(assessReaderEdition({...f,formatProfile:undefined}).ok,false);
});
test('v4 release route independently catches each exact native semantic defect',()=>{
 const quote=v4SemanticFixture(), q=quote.document.tabs[0].body.content.find(el=>el.startIndex===263);
 q.paragraph.elements[1].textRun.textStyle.bold=false;
 const qr=assessReaderEdition(quote);
 assert.equal(qr.ok,false);
 assert.equal(qr.counts.unboldEnglishQuoteParagraphs,1);
 assert.equal(qr.counts.volumeOverviewLoneFinalBullets,0);
 const overview=v4SemanticFixture(), final=overview.document.tabs[0].body.content.find(el=>el.paragraph.elements[0].textRun.content==='Conclusion and Recommendations');
 final.paragraph.bullet={listId:'synthetic-list',nestingLevel:0};
 const r=assessReaderEdition(overview);
 assert.equal(r.ok,false);
 assert.equal(r.counts.unboldEnglishQuoteParagraphs,0);
 assert.equal(r.counts.volumeOverviewLoneFinalBullets,1);
});
