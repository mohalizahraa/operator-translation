// Read-only planner for source-classified native Docs inventories. No credentials or manuscript IDs belong in Git.
export function planFormatting(input, limit=250) {
  if (!Number.isSafeInteger(limit)||limit<1) throw Error("invalid request limit");
  if(input?.profile!=="REAL SCALE v4"||input?.profileRevision!=="99a89a199b001167ee779f90a5d48a2b4576f24c") throw Error("unrecognized profile revision");
  if(!Array.isArray(input.books)||!input.books.length) throw Error("no authorized books");
  const pt=magnitude=>({magnitude,unit:"PT"});
  const specs={
    body:{alignment:"START",spaceAbove:pt(12),spaceBelow:pt(12),lineSpacing:115,indentStart:pt(0),indentFirstLine:pt(18),indentEnd:pt(0)},
    note:{alignment:"START",spaceAbove:pt(0),spaceBelow:pt(0),lineSpacing:115,indentStart:pt(0),indentFirstLine:pt(18),indentEnd:pt(0)},
    h1Label:{alignment:"CENTER",spaceAbove:pt(12),spaceBelow:pt(12),indentStart:pt(0),indentFirstLine:pt(0),indentEnd:pt(0),keepWithNext:true,keepLinesTogether:true,pageBreakBefore:true},
    h1Title:{alignment:"CENTER",spaceAbove:pt(12),spaceBelow:pt(12),indentStart:pt(0),indentFirstLine:pt(0),indentEnd:pt(0),keepWithNext:true,keepLinesTogether:true,pageBreakBefore:false},
    h2Opening:{alignment:"CENTER",spaceAbove:pt(18),spaceBelow:pt(6),indentStart:pt(0),indentFirstLine:pt(0),indentEnd:pt(0),keepWithNext:true,keepLinesTogether:true,pageBreakBefore:true},
    h2Continuous:{alignment:"CENTER",spaceAbove:pt(18),spaceBelow:pt(6),indentStart:pt(0),indentFirstLine:pt(0),indentEnd:pt(0),keepWithNext:true,keepLinesTogether:true,pageBreakBefore:false},
    h3:{alignment:"START",spaceAbove:pt(16),spaceBelow:pt(4),indentStart:pt(0),indentFirstLine:pt(0),indentEnd:pt(0),keepWithNext:true,keepLinesTogether:true,pageBreakBefore:false},
    h4:{alignment:"START",spaceAbove:pt(14),spaceBelow:pt(4),indentStart:pt(0),indentFirstLine:pt(0),indentEnd:pt(0),keepWithNext:true,keepLinesTogether:true,pageBreakBefore:false},
    arabicPair:{spaceAbove:pt(10),spaceBelow:pt(0),lineSpacing:115,keepWithNext:true},
    englishPair:{spaceAbove:pt(3),spaceBelow:pt(12),lineSpacing:115},
  };
  const gates=["source-coverage-and-exclusions","semantic-role-coverage","page-geometry","paragraph-geometry","effective-run-typography","quotation-placement-and-pairs","honorific-optical-render","list-hierarchy-and-wrap","native-note-content-and-anchors","dedicated-opening-centering","native-page-numbering","native-toc-fixed-point","all-page-render","regression-and-independent-review"];
  const unique=new Set();
  const plans=input.books.map(book=>{
    if(!book.id||!book.revision||!book.sourceHash||unique.has(book.id)||!Array.isArray(book.paragraphs)) throw Error("missing or duplicate book identity");
    unique.add(book.id);
    const requests=[],unresolved=[],seen=new Map();
    if(!book.paragraphs.length) unresolved.push({reason:"empty paragraph inventory"});
    for(const p of book.paragraphs){
      const {startIndex,endIndex,segmentId,tabId,role,evidence}=p;
      if(!tabId||!Number.isSafeInteger(startIndex)||!Number.isSafeInteger(endIndex)||startIndex<0||endIndex<=startIndex) throw Error("invalid native range");
      const key=JSON.stringify([tabId,segmentId??""]);
      const ranges=seen.get(key)??[];
      if(ranges.some(([s,e])=>startIndex<e&&endIndex>s)) throw Error("overlapping paragraph inventory");
      ranges.push([startIndex,endIndex]);seen.set(key,ranges);
      if(!evidence||!Object.hasOwn(specs,role)||role==="note"&&!segmentId||role!=="note"&&segmentId){unresolved.push({tabId,segmentId,startIndex,endIndex,role,reason:"role requires distinct source/host evidence or specialized handling"});continue;}
      const style=specs[role];
      const actual=p.effectiveStyle??{};
      if(Object.entries(style).every(([k,v])=>typeof v==="object"?actual[k]?.magnitude===v.magnitude&&actual[k]?.unit===v.unit:actual[k]===v))continue;
      requests.push({updateParagraphStyle:{range:{startIndex,endIndex,tabId,...(segmentId?{segmentId}:{})},paragraphStyle:style,fields:Object.keys(style).join(",")}});
    }
    const waves=[];for(let i=0;i<requests.length;i+=limit)waves.push(requests.slice(i,i+limit));
    return {id:book.id,sourceHash:book.sourceHash,plannedRevision:book.revision,inventoryCount:book.paragraphs.length,requestCount:requests.length,firstBatch:waves[0]?{writeControl:{requiredRevisionId:book.revision},requests:waves[0]}:null,remainingPlannedRequests:Math.max(0,requests.length-limit),unresolved,gates:gates.map(id=>({id,status:"OPEN"})),complete:false};
  });
  return {profile:input.profile,profileRevision:input.profileRevision,plans,complete:false,continuation:"After each verified batch, re-read the exact target and rebuild all remaining requests at the new revision; checkpoint privately and immediately admit the next safe batch across every eligible book. Never replay stale requests."};
}
