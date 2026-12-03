// Native, read-only outlier scans; private evidence input. This is not a
// semantic quotation classifier or a substitute for source/render review.
const text=p=>(p?.elements??[]).map(e=>e.textRun?.content??'').join('').trim();
const style=p=>p?.paragraphStyle?.namedStyleType??'NORMAL_TEXT';
const heading=p=>/^HEADING_[1-6]$/.test(style(p));
const isOverview=p=>heading(p)&&/^Lessons in the (?:First|Second) Volume$/iu.test(text(p));
const isLesson=p=>/^Lesson\s+(?:\d+|[IVXLCDM]+|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen|Fourteen|Fifteen|Sixteen|Seventeen|Eighteen|Nineteen|Twenty(?:[- ](?:One|Two|Three|Four|Five|Six|Seven|Eight|Nine))?)(?=[\s:：.—–-]|$)/iu.test(text(p));
const isConclusion=p=>/^Conclusion and Recommendations$/iu.test(text(p));
const bullet=p=>p?.bullet??p?.paragraphStyle?.bullet;
const meaningfulRuns=p=>(p?.elements??[]).map(e=>e.textRun).filter(r=>r&&/[\p{L}\p{N}]/u.test(r.content?.replace(/[﵊﵋﵍ﷺﷻ]/gu,'')??''));
const effectiveBold=(r,p,styles)=>r.textStyle?.bold??styles.get(style(p))?.bold??styles.get('NORMAL_TEXT')?.bold??false;
const hasScript=(p,s)=>s.test(text(p));

function countOverviewOutliers(content) {
 let count=0;
 for(let i=0;i<content.length;i++){
  if(!isOverview(content[i].paragraph))continue;
  const entries=[];
  // This narrowly identifies the known volume-wide overview shape. It does
  // not treat ordinary prose or another chapter's review list as an overview.
  for(let j=i+1;j<content.length;j++){
   const p=content[j].paragraph;
   if(!p||heading(p))break;
   if(text(p))entries.push(p);
  }
  const last=entries.at(-1), peers=entries.slice(0,-1);
  if(peers.length>=2&&peers.every(p=>style(p)==='NORMAL_TEXT'&&isLesson(p)&&!bullet(p))&&
     style(last)==='NORMAL_TEXT'&&isConclusion(last)&&bullet(last))count++;
 }
 return count;
}

function nativeTabs(document){
 const map=new Map();
 function walk(items){
  for(const tab of items??[]){
   const part=tab.documentTab??tab;
   const id=tab.tabProperties?.tabId??part.tabId??null;
   map.set(id,part);
   walk(tab.childTabs);
  }
 }
 if(Array.isArray(document?.tabs))walk(document.tabs);
 else if(document?.body)map.set(null,document);
 return map;
}

export function assessSemanticStyleQa(document, evidence, requireCoverage=false) {
 const counts={volumeOverviewLoneFinalBullets:0,citedQuotePairsChecked:0,citedQuoteInventoryComplete:0,invalidCitedQuoteEvidence:0,unboldEnglishQuoteParagraphs:0};
 const tabs=nativeTabs(document);
 for(const tab of tabs.values())counts.volumeOverviewLoneFinalBullets+=countOverviewOutliers(tab.body?.content??[]);
 if(evidence===undefined&&!requireCoverage)return counts; // Compatibility mode does not verify emphasis coverage.
 if(!evidence||evidence.revisionId!==document?.revisionId||!Array.isArray(evidence.matchedCitedQuotes)||
    (requireCoverage&&evidence.citedQuoteInventoryComplete!==true)){
  counts.invalidCitedQuoteEvidence++;
  return counts;
 }
 const used=new Set();
 const tabEvidence=new Map();
 for(const pair of evidence.matchedCitedQuotes){
  const tabId=pair?.tabId??null, tab=tabs.get(tabId);
  const content=tab?.body?.content;
  const ar=pair?.arabicParagraphStartIndices, en=pair?.englishParagraphStartIndices;
  if(!Array.isArray(content)||!Array.isArray(ar)||!Array.isArray(en)||ar.length<1||en.length<1||Math.max(ar.length,en.length)<2){
   counts.invalidCitedQuoteEvidence++;continue;
  }
  const startIndices=[...ar,...en];
  const locationKeys=startIndices.map(index=>JSON.stringify([tabId,index]));
  if(!tabEvidence.has(tabId))tabEvidence.set(tabId,{
   byStart:new Map(content.map((el,i)=>[el.startIndex,{el,i}])),
   styles:new Map((tab.namedStyles?.styles??[]).map(s=>[s.namedStyleType,s.textStyle])),
  });
  const {byStart,styles}=tabEvidence.get(tabId);
  const entries=startIndices.map(index=>byStart.get(index));
  if(startIndices.some((n,i)=>!Number.isSafeInteger(n)||n<1||(i>0&&n<=startIndices[i-1]))||
     locationKeys.some(key=>used.has(key))||
     entries.some((item,i)=>!item?.el.paragraph||(i>0&&content.slice(entries[i-1]?.i+1,item.i)
       .some(el=>!el.paragraph||text(el.paragraph))))){
   counts.invalidCitedQuoteEvidence++;continue;
  }
  const paragraphs=entries.map(item=>item.el.paragraph);
  const arParagraphs=paragraphs.slice(0,ar.length), enParagraphs=paragraphs.slice(ar.length);
  if(arParagraphs.some(p=>!hasScript(p,/\p{Script=Arabic}/u))||
     enParagraphs.some(p=>!hasScript(p,/\p{Script=Latin}/u))){
   counts.invalidCitedQuoteEvidence++;continue;
  }
  const bold=p=>{const runs=meaningfulRuns(p);return runs.length>0&&runs.every(r=>effectiveBold(r,p,styles)===true);};
  if(!arParagraphs.every(bold)){counts.invalidCitedQuoteEvidence++;continue;}
  locationKeys.forEach(key=>used.add(key));
  counts.citedQuotePairsChecked++;
  counts.unboldEnglishQuoteParagraphs+=enParagraphs.filter(p=>!bold(p)).length;
 }
 if(evidence.citedQuoteInventoryComplete===true&&!counts.invalidCitedQuoteEvidence)counts.citedQuoteInventoryComplete=1;
 return counts;
}
