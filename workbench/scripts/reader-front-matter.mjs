// Read-only candidates from a private, source-classified front-matter manifest.
// Neither source evidence nor page layout is certified just because this script returns no flags.
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ID=/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/u;
const ROOT_CLASS=['retained','administrative','mixed','blank','unresolved'];
const exact=s=>s.replace(/\r\n/g,'\n').replace(/\n$/,'');
const bodyText=p=>exact((p?.paragraph?.elements??[]).map(x=>x.textRun?.content??'').join(''));
const pageStart=p=>p?.paragraph?.paragraphStyle?.pageBreakBefore===true||
 (p?.paragraph?.elements??[]).some(e=>!!e.pageBreak);
const present=s=>typeof s==='string'&&s.trim().length>0;
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=1&&n<=max;

function findTab(doc,id) {
 if (!Array.isArray(doc.tabs)||!doc.tabs.length) return id==='main'?doc:undefined;
 const matches=[];
 const go=aa=>{for(const t of aa){if((t.tabId??t.tabProperties?.tabId)===id)matches.push(t.documentTab??t);
  if(Array.isArray(t.childTabs))go(t.childTabs);
 }};
 go(doc.tabs);return matches.length===1?matches[0]:undefined;
}

export function auditReaderFrontMatter(input) {
 const {document:d,expectedRevision,sourceSha256,sourcePageCount,frontMatter}=input??{};
 if (!present(expectedRevision)||d?.revisionId!==expectedRevision) throw Error('revision_mismatch');
 if (typeof sourceSha256!=='string'||!/^[0-9a-f]{64}$/iu.test(sourceSha256)||!integer(sourcePageCount,100000)) throw Error('invalid_source');
 const {tabId,lastFrontSourcePage,firstOutsideFront,assignments}=frontMatter??{};
 if (!present(tabId)||!integer(lastFrontSourcePage,sourcePageCount)||
     !integer(firstOutsideFront?.startIndex,Number.MAX_SAFE_INTEGER)||!present(firstOutsideFront?.exactParagraph)||
     !Array.isArray(assignments)||!assignments.length||assignments.length>2000) throw Error('incomplete_front_matter_manifest');
 const native=findTab(d,tabId)?.body?.content;
 if (!Array.isArray(native)) throw Error('missing_native_tab');
 const end=native.findIndex(x=>x.startIndex===firstOutsideFront.startIndex&&x.paragraph&&bodyText(x)===exact(firstOutsideFront.exactParagraph));
 if(end<1||native.filter(x=>x.startIndex===firstOutsideFront.startIndex).length!==1) throw Error('boundary_mismatch');
 const front=native.slice(0,end);
 const findings=[],ids=new Set(),pages=new Set();
 for(const row of assignments){
  const {key,page,classification,sourceWitness,readerBlocks=[],excludedFragments=[]}=row??{};
  if(typeof key!=='string'||!ID.test(key)||ids.has(key)||!integer(page,lastFrontSourcePage)||
     !ROOT_CLASS.includes(classification)||!present(sourceWitness)||
     !Array.isArray(readerBlocks)||!Array.isArray(excludedFragments)||excludedFragments.some(f=>!present(f))) {
   throw Error('invalid_source_assignment');
  }
  ids.add(key);pages.add(page);
  if (['retained','mixed'].includes(classification)!==(readerBlocks.length>0)||
      ['administrative','mixed'].includes(classification)!==(excludedFragments.length>0)) {
   throw Error('invalid_front_matter_class_evidence');
  }
  const emit=(code,extra={})=>findings.push({key,page,code,...extra});
  if(classification==='unresolved')emit('source_classification_unresolved');
  for(const [index,fragment] of excludedFragments.entries()){
   const needle=exact(fragment);
   for(const p of front)if(p.paragraph&&bodyText(p).includes(needle)) {
    emit('possible_administration_in_reader_front',{fragment:index+1,at:p.startIndex??null});
   }
  }
  for(const [index,block] of readerBlocks.entries()){
   const {exactParagraphs,standalone=false,directions}=block??{};
   if(!Array.isArray(exactParagraphs)||!exactParagraphs.length||exactParagraphs.length>40||
      exactParagraphs.some(t=>!present(t))||typeof standalone!=='boolean'||
      (directions!==undefined&&(!Array.isArray(directions)||directions.length!==exactParagraphs.length||
       directions.some(x=>!['LEFT_TO_RIGHT','RIGHT_TO_LEFT',null].includes(x))))) {
    throw Error('invalid_expected_reader_block');
   }
   const want=exactParagraphs.map(exact);
   const found=front.flatMap((x,i)=>want.every((txt,k)=>!!front[i+k]?.paragraph&&bodyText(front[i+k])===txt)?[i]:[]);
   if(!found.length){emit('missing_retained_front_block',{block:index+1});continue;}
   if(found.length>1)emit('possible_duplicate_retained_front_block',{block:index+1,count:found.length});
   for(const i of found){
    const at=front[i].startIndex??null;
    if(directions?.some((v,k)=>v!==null&&front[i+k].paragraph.paragraphStyle?.direction!==v)){
     emit('front_block_direction_not_verified',{block:index+1,at});
    }
    if(standalone){
     let next=i+want.length;let right=pageStart(native[next]);
     while(next<end&&native[next]?.paragraph&&!bodyText(native[next]).trim()){
      next++; right||=pageStart(native[next]);
     }
     let prev=i;let left=pageStart(front[prev]);
     while(prev>0&&front[prev-1]?.paragraph&&!bodyText(front[prev-1]).trim()){
      prev--; left||=pageStart(front[prev]);
     }
     if(!left||!right)emit('standalone_display_break_not_evidenced',{block:index+1,at,opening:left,following:right});
    }
   }
  }
 }
 for(let page=1;page<=lastFrontSourcePage;page++)if(!pages.has(page))findings.push({page,code:'front_source_page_not_classified'});
 return {kind:'front-matter-review-candidates',acceptance:'not_assessed',lastFrontSourcePage,
  classifiedPhysicalPages:pages.size,assignmentsInspected:ids.size,findings};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [, , input, output, ...extra]=process.argv;
  if(!input||!output||extra.length||statSync(input).size>40*1024*1024)throw Error('usage');
  const report=auditReaderFrontMatter(JSON.parse(readFileSync(input,'utf8')));
  writeFileSync(output,JSON.stringify(report,null,2)+'\n',{mode:0o600,flag:'wx'});
  console.log(JSON.stringify({status:'CANDIDATES_ONLY',classifiedPhysicalPages:report.classifiedPhysicalPages,
   findings:report.findings.length}));
 }catch{
  console.error('FRONT_MATTER_AUDIT_FAILED: rejected input or output unavailable');
  process.exitCode=1;
 }
}
