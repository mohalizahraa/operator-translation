// REAL SCALE v4 native structural checks; no source or manuscript contents.
const markerPatterns=[
  /\bEDITORIAL\s*(?:\/\s*)?(?:SOURCE(?:\s*\/\s*ENGLISH)?\s+CHECKPOINT|STATUS\s*[—–:-]\s*WORKING DRAFT|WORKING COPY\s*[—–:-]\s*NOT COMPLETE)\b/i,
  /\bWORKING DRAFT\s*\/\s*EVIDENCE CHECKPOINT\b/i,
  /\bSOURCE[- ]EQUIVALENT STAGED DRAFT\b/i,
  /\b(?:ORIGINAL\s+)?PHYSICAL\s+(?:(?:ARABIC|SOURCE|PDF)\s+)*(?:PAGES?|PP?\.?)\s*\d/i,
  /\bCANONICAL WORKBENCH PROJECT\s*#?\d+\b/i,
  /\bSOURCE:\s*(?:THE OFFICIAL\s+\d+[- ]PAGE ARABIC PDF|CANONICAL ARABIC PDF)\b/i,
  /\b(?:NEXT\s+(?:ORIGINAL\s+)?PHYSICAL\s+(?:PDF\s+)?P?\d+|VISUALLY VERIFIED BLANK|INTENTIONALLY BLANK SOURCE PAGE|INDEPENDENT QA OPEN|OVERLAP[- ]CHECK LOGIC|NOT INTEGRATED INTO THE MAIN MANUSCRIPT|TRANSLATION AND SOURCE-ALIGNED EDITORIAL VERIFICATION)\b/i,
  /⟦WBPROGRESS:\d+:\d+:\d+⟧/i,
  /\b(?:SHA-?256|MAC (?:WORKFLOW |SOURCE-IMAGE )?RUN)\s*[a-f0-9]{6,}\b/i,
  /\b(?:SOURCE[- ]PAGE CONCORDANCE|SOURCE[- ]PAGE DISPOSITIONS DRAFTED|PHYSICAL PAGE CHECKPOINT)\b/i
];
const labelBody=String.raw`(?:Chapter|Lesson|Part|Book)\s+(?:\d+|[IVXLCDM]+|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Eleven|Twelve|Thirteen|Fourteen|Fifteen|Sixteen|Seventeen|Eighteen|Nineteen|Twenty(?:[- ](?:One|Two|Three|Four|Five|Six|Seven|Eight|Nine))?)`;
const label=new RegExp(`^${labelBody}$`,'i');
const labelledOpening=new RegExp(String.raw`^${labelBody}(?=[\s:：—–]|$)`,'i');
const approvedHonorifics=new Set(['﵊','﵋','﵍','ﷺ','ﷻ']);
const arabicBrackets=new Set(['﴾','﴿']);
const verseColor=[10/255,115/255,54/255];
const honorificColor=[3/255,48/255,25/255];
const own=(o,k)=>Object.hasOwn(o??{},k);
function effective(styles,prop){
 for(const style of styles)if(own(style,prop)&&style[prop]!=null)return style[prop];
}
function rgb(styles){
 const color=effective(styles,'foregroundColor')?.color;
 const c=color?.rgbColor;
 if(!c||typeof c!=='object'||Array.isArray(c)||own(color,'themeColor'))return;
 if(Object.keys(c).some(k=>!['red','green','blue'].includes(k)))return;
 const amounts=['red','green','blue'].map(k=>own(c,k)?c[k]:0);
 if(amounts.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0||v>1))return;
 return amounts;
}
const exactRGB=(c,expected)=>!!c&&c.every((v,i)=>Math.abs(v-expected[i])<0.000001);
const black=c=>exactRGB(c,[0,0,0]);
const text=p=>(p.elements??[]).map(e=>e.textRun?.content??'').join('');
const styleType=p=>p.paragraphStyle?.namedStyleType??'NORMAL_TEXT';
const visible=p=>(p.elements??[]).filter(e=>e.textRun?.content?.trim());
const styleChain=(s,p,styles,field)=>[s,styles[styleType(p)]?.[field],styles.NORMAL_TEXT?.[field]];
const lessonRun=(e,styles,p)=>{
 const chain=styleChain(e.textRun.textStyle,p,styles,'textStyle');
 const size=effective(chain,'fontSize');
 return size?.magnitude===20&&(size.unit??'PT')==='PT'&&
 effective(chain,'bold')===true&&
 effective(chain,'weightedFontFamily')?.fontFamily==='Amiri'&&black(rgb(chain));
};
function paragraphs(elements,visit,surface){
 if(!Array.isArray(elements))return;
 for(const el of elements){
  if(el.paragraph)visit(el.paragraph,surface);
  else if(el.table){
   for(const row of el.table.tableRows??[])for(const cell of row.tableCells??[])paragraphs(cell.content,visit,surface);
  }else if(el.tableOfContents)paragraphs(el.tableOfContents.content,visit,'toc');
 }
}
// The ornamental bracket order differs between editions/languages because of
// bidi rendering. Match opposite endpoints in logical text indices, independent
// of orientation, and never carry quote state into another paragraph/surface.
function verseMask(value){
 const bracketIndices=[];
 for(let i=0;i<value.length;i++)if(arabicBrackets.has(value[i]))bracketIndices.push(i);
 const mask=new Uint8Array(value.length);
 for(let p=0;p+1<bracketIndices.length;p+=2){
  const a=bracketIndices[p],b=bracketIndices[p+1];
  if(value[a]!==value[b]&&value.slice(a+1,b).trim())mask.fill(1,a,b+1);
 }
 return mask;
}
export function assessReaderEditionV4({document,expectedRevision,coverageAudited,proposedParagraphs=[],formatProfile='real-scale-v4',expectedOpenerCount}={}){
 const counts={operationalMarkers:0,nonBlackRuns:0,unresolvedColorRuns:0,headingPairs:0,invalidHeadingPairs:0,openerCountMismatch:0,missingFootnotes:0,unknownTextSurfaces:0,paragraphs:0};
 const fail=(code)=>({ok:false,code,counts});
 if(formatProfile!=='real-scale-v4')return fail('unsupported_format_profile');
 if(expectedOpenerCount!==undefined&&(!Number.isSafeInteger(expectedOpenerCount)||expectedOpenerCount<0))return fail('invalid_expected_opener_count');
 if(!document||typeof expectedRevision!=='string'||!expectedRevision||document.revisionId!==expectedRevision||coverageAudited!==true)return fail('unverified_revision_or_coverage');
 if(!Array.isArray(proposedParagraphs)||proposedParagraphs.some(p=>typeof p!=='string'))return fail('invalid_proposed_paragraphs');
 for(const p of proposedParagraphs)if(markerPatterns.some(rx=>rx.test(p)))counts.operationalMarkers++;
 const tabs=[];
 const walk=t=>{for(const tab of t??[]){tabs.push(tab.documentTab??tab);walk(tab.childTabs);}};
 if(Array.isArray(document.tabs))walk(document.tabs);
 else if(document.body)tabs.push(document);
 if(!tabs.length)return fail('missing_native_document');
 for(const tab of tabs){
  if(!Array.isArray(tab.body?.content)||!Array.isArray(tab.namedStyles?.styles))return fail('incomplete_native_document');
  const styles=Object.fromEntries(tab.namedStyles.styles.map(s=>[s.namedStyleType,s]));
  const refs=new Set();
  const openerIds=new Set();
  const visit=(p,surface)=>{
   counts.paragraphs++;
   const value=text(p);
   if(markerPatterns.some(rx=>rx.test(value)))counts.operationalMarkers++;
   const headingText=value.replace(/\n$/,'').trim();
   if(surface==='body'&&styleType(p)==='HEADING_1'&&labelledOpening.test(headingText)){
    counts.headingPairs++;
    const lines=headingText.split(/[\n\v\u2028]/u).map(l=>l.trim());
    const chain=styleChain(p.paragraphStyle,p,styles,'paragraphStyle');
    const headingId=p.paragraphStyle?.headingId;
    const validHeadingId=typeof headingId==='string'&&!!headingId.trim()&&!openerIds.has(headingId);
    if(validHeadingId)openerIds.add(headingId);
    if(lines.length!==2||!label.test(lines[0])||!lines[1]||label.test(lines[1])||
       !validHeadingId||effective(chain,'alignment')!=='CENTER'||!visible(p).length||
       !visible(p).every(e=>lessonRun(e,styles,p)))counts.invalidHeadingPairs++;
   }
   const mask=surface==='toc'?null:verseMask(value);
   let offset=0;
   for(const e of p.elements??[]){
    if(e.footnoteReference?.footnoteId)refs.add(e.footnoteReference.footnoteId);
    if(!e.textRun){if(!e.footnoteReference&&!e.pageBreak&&!e.columnBreak&&!e.inlineObjectElement&&!e.horizontalRule&&!e.autoText)counts.unknownTextSurfaces++;continue;}
    const content=e.textRun.content??'';
    const start=offset;
    offset+=content.length;
    if(!content.trim())continue;
    const c=rgb(styleChain(e.textRun.textStyle,p,styles,'textStyle'));
    if(!c){counts.unresolvedColorRuns++;continue;}
    // Exact semantic color, including brackets; do not let meaning or styling
    // bleed into ordinary prose, another paragraph, a table or a TOC.
    let matches=true;
    for(let i=0;i<content.length;i++){
     const ch=content[i];
     if(/\s/u.test(ch))continue;
     const expected=surface!=='toc'&&approvedHonorifics.has(ch)?honorificColor:
       mask?.[start+i]?verseColor:null;
     if(expected?!exactRGB(c,expected):!black(c)){matches=false;break;}
    }
    if(!matches)counts.nonBlackRuns++;
   }
  };
  paragraphs(tab.body.content,visit,'body');
  for(const seg of ['footnotes','headers','footers']){
   for(const entry of Object.values(tab[seg]??{})){
    if(!Array.isArray(entry.content))return fail('incomplete_native_segment');
    paragraphs(entry.content,visit,seg);
   }
  }
  for(const ref of refs)if(!tab.footnotes?.[ref])counts.missingFootnotes++;
 }
 if(!counts.paragraphs)return fail('empty_native_document');
 if(expectedOpenerCount!==undefined&&counts.headingPairs!==expectedOpenerCount)counts.openerCountMismatch=1;
 const failures=counts.openerCountMismatch+counts.operationalMarkers+counts.nonBlackRuns+counts.unresolvedColorRuns+counts.invalidHeadingPairs+counts.missingFootnotes+counts.unknownTextSurfaces;
 return {ok:failures===0,code:failures?'READER_EDITION_PREFLIGHT_FAIL':'READER_EDITION_PREFLIGHT_PASS',counts};
}
