import test from 'node:test';
import assert from 'node:assert/strict';
import {summarize,emptyTotals,suggestion,report,parseReport,elapsed,toggle,pauseAll} from '../src/core.js';
function task(actual=null) {
  return {group:0, title:'PRIVATE_CANARY', plan:30, actual, ms:0, start:null};
}
test('pending is different from zero',()=>{
 assert.deepEqual(summarize(emptyTotals(),[task(),task(0)])[0],[1,30,0])
});
test('no changes to imported baseline, undo removes contribution',()=>{
 const base=emptyTotals(),t=task(120);
 assert.deepEqual(summarize(base,[t])[0],[1,30,120]);
 t.actual=null;
 assert.deepEqual(summarize(base,[t]),emptyTotals())
});
test('each category calibrates separately, smoothed and bounded',()=>{
 const totals=summarize(emptyTotals(),[task(60)]);
 assert.equal(suggestion(totals,0,30),45);
 assert.equal(suggestion(totals,1,30),30);
 assert.equal(suggestion(summarize(emptyTotals(),[task(500)]),0,30),60);
 assert.equal(suggestion(summarize(emptyTotals(),[task(0)]),0,30),15)
});
test('summary contains only counts and minutes, never names or durations in ms',()=>{
 const t=task(31); t.ms=87342;
 const s=report(summarize(emptyTotals(),[t]));
 assert.deepEqual(JSON.parse(s),{format:'focus-grove/1',totals:[[1,30,31],[0,0,0],[0,0,0],[0,0,0]]});
 assert.deepEqual(parseReport(s)[0],[1,30,31]);
});
test('strict JSON schema denies extra fields, invalid totals, oversized input',()=>{
 const x=JSON.parse(report(emptyTotals()));
 for (const s of ['x'.repeat(4097),'{}','null',JSON.stringify({...x,title:'test'}),JSON.stringify({...x,totals:[]})]) assert.throws(()=>parseReport(s));
 for (const r of [[1,0,1],[1,1,1441],[0,0,1],[-1,0,0],[1,1,1.2],[1,1,'a'],[1,1,1,1]]) {
  x.totals[0]=r; assert.throws(()=>parseReport(JSON.stringify(x)))
 }
});
test('only one running clock, pause and resume preserve elapsed time',()=>{
 const a=task(),b=task(),list=[a,b];
 toggle(list,a,0);toggle(list,b,100);toggle(list,a,350);pauseAll(list,500);
 assert.deepEqual([a.ms,b.ms],[250,250]);
 assert.equal(elapsed(a,1000),250)
});
test('clock bounds and closed task',()=>{
 const a=task(),b=task(12);
 toggle([a,b],b,10);assert.equal(b.start,null);
 toggle([a],a,20);
 assert.equal(elapsed(a,10),0);assert.equal(elapsed(a,1e12),86400000)
})
