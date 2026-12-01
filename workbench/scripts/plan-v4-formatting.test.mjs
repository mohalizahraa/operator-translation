import test from "node:test";
import assert from "node:assert/strict";
import {planFormatting} from "./plan-v4-formatting.mjs";
const fixture={
  "profile": "REAL SCALE v4",
  "profileRevision": "99a89a199b001167ee779f90a5d48a2b4576f24c",
  "books": [
    {
      "id": "synthetic-A",
      "revision": "r1",
      "sourceHash": "sha",
      "paragraphs": [
        {
          "tabId": "t",
          "startIndex": 1,
          "endIndex": 5,
          "role": "body",
          "evidence": "source"
        },
        {
          "tabId": "t",
          "startIndex": 5,
          "endIndex": 9,
          "role": "h2Continuous",
          "evidence": "source"
        },
        {
          "tabId": "t",
          "startIndex": 9,
          "endIndex": 11,
          "role": "unknown"
        }
      ]
    },
    {
      "id": "synthetic-B",
      "revision": "r2",
      "sourceHash": "sha2",
      "paragraphs": [
        {
          "tabId": "t",
          "segmentId": "footnote1",
          "startIndex": 0,
          "endIndex": 8,
          "role": "note",
          "evidence": "source"
        }
      ]
    }
  ]
};
test("all eligible books, bounded calls not bounded turns, revision guard, unknown role stays open",()=>{const r=planFormatting(fixture,1);assert.equal(r.plans.length,2);assert.equal(r.plans[0].firstBatch.writeControl.requiredRevisionId,"r1");assert.equal(r.plans[0].remainingPlannedRequests,1);assert.equal(r.plans[0].unresolved.length,2);assert.equal(r.plans[1].firstBatch.requests[0].updateParagraphStyle.paragraphStyle.spaceBelow.magnitude,0);assert.equal(r.complete,false);assert.ok(r.plans.every(p=>p.gates.every(g=>g.status==="OPEN")));});
test("V4 body spacing and continuous H2, no text or note changes",()=>{const r=planFormatting(fixture);const [a,b]=r.plans[0].firstBatch.requests;assert.equal(a.updateParagraphStyle.paragraphStyle.spaceAbove.magnitude,12);assert.equal(a.updateParagraphStyle.paragraphStyle.indentFirstLine.magnitude,18);assert.equal(b.updateParagraphStyle.paragraphStyle.pageBreakBefore,false);assert.ok([a,b].every(x=>Object.keys(x).join()==="updateParagraphStyle"));});
test("reject stale profile and overlapping or duplicate targets",()=>{assert.throws(()=>planFormatting({...fixture,profile:"REAL SCALE v3"}));const x=structuredClone(fixture);x.books[0].paragraphs[1].startIndex=4;assert.throws(()=>planFormatting(x));assert.throws(()=>planFormatting({...fixture,books:[fixture.books[0],fixture.books[0]]}));});
test("idempotent on verified effective geometry",()=>{const f=structuredClone(fixture);const r=planFormatting(f);f.books[0].paragraphs[0].effectiveStyle=r.plans[0].firstBatch.requests[0].updateParagraphStyle.paragraphStyle;assert.equal(planFormatting(f).plans[0].requestCount,1);});
test("semantic run styles compose; glyphs remain open and notes use V4 size",()=>{const x=structuredClone(fixture);x.books[0].runs=[{tabId:"t",startIndex:1,endIndex:4,role:"body",semanticColor:"quran",bold:true,italic:true,evidence:"source",glyph:false},{tabId:"t",startIndex:4,endIndex:5,role:"body",semanticColor:"honorific",bold:false,italic:false,evidence:"source",glyph:true}];x.books[1].runs=[{tabId:"t",segmentId:"footnote1",startIndex:1,endIndex:6,role:"note",semanticColor:"black",bold:false,italic:true,evidence:"source",glyph:false}];const r=planFormatting(x);const a=r.plans[0].firstBatch.requests.find(q=>q.updateTextStyle).updateTextStyle.textStyle;assert.equal(a.foregroundColor.color.rgbColor.green,115/255);assert.equal(a.bold,true);assert.equal(a.italic,true);assert.equal(r.plans[0].firstBatch.requests.filter(q=>q.updateTextStyle).length,1);assert.equal(r.plans[1].firstBatch.requests.find(q=>q.updateTextStyle).updateTextStyle.textStyle.fontSize.magnitude,12);assert.equal(r.complete,false);});
