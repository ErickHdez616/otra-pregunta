import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {predict,parseCount,canShowFamily,trial,questions,samples,expressions,evidence} from '../docs/math.mjs'
import {formula,coaching} from '../docs/coach.mjs'

const probe = y => trial('A',{x:2,y}).report
test('one strip has four explanations and the proposal is two',()=>{
  const r=trial('A').report
  assert.deepEqual(r.fit,['frame','repeat','constant','swap'])
  assert.equal(r.best.x,2)
  assert.deepEqual(r.best.branches.map(branch=>branch.y),[7,10,11,14])
  assert.equal(r.best.worst,1)
})
for(const [n,rule] of [[7,'constant'],[10,'frame'],[11,'swap'],[14,'repeat']]) {
  test(`the second count ${n} is compatible with ${rule}`,()=>{
    const r=probe(n)
    assert.deepEqual(r.fit,[rule])
    assert.equal(r.kind,rule==='frame'?'explain':'compare')
    assert.equal(r.best,null)
  })
}
test('mixed reasoning is left for discussion',()=>{
  assert.equal(probe(6).kind,'mixed')
  assert.equal(trial('L').report.kind,'mixed')
  assert.deepEqual(probe(6).fit,[])
  assert.equal(probe(6).best,null)
})
test('skip is different from a numeric zero',()=>{
  assert.equal(trial('G').report.answered,0)
  assert.equal(trial('G',{x:0,y:0}).report.answered,1)
  assert.equal(probe(null).answered,1)
  assert.deepEqual(probe(null).fit,trial('A').report.fit)
  assert.notDeepEqual(probe(0).fit,probe(null).fit)
  assert.deepEqual(trial('G',{x:0,y:0}).report.fit,['repeat','strips'])
})
test('same sizes make swapping invisible',()=>{
  const r=trial('I').report
  assert.equal(r.kind,'equivalent')
  assert.deepEqual(r.fit,['frame','swap'])
  assert.equal(r.best,null)
  for(const x of questions)assert.equal(predict('frame',3,3,x),predict('swap',3,3,x))
})
test('one strip splits the two explanations for sample J',()=>{
  const r=trial('J').report
  assert.equal(r.best.x,1)
  assert.deepEqual(r.fit,['constant','strips'])
})
test('repeating a question can raise the count without narrowing the explanation',()=>{
  const a=trial('A').report,k=trial('K').report
  assert.equal(a.matches,1)
  assert.equal(k.matches,2)
  assert.deepEqual(k.fit,a.fit)
  assert.equal(k.best.x,2)
})
test('all three one-out-of-two samples use different formulas',()=>{
  const rr=['B','D','E'].map(id=>trial(id).report)
  assert.ok(rr.every(r=>r.answered===2&&r.matches===1))
  assert.equal(new Set(rr.map(r=>r.fit[0])).size,3)
  assert.equal(new Set(['B','D','E'].map(id=>coaching(id,null,true).prompt)).size,3)
})
test('no trial can change the saved observations',()=>{
  const initial=JSON.stringify(samples)
  const r=trial('A',{x:5,y:0})
  r.work.pop()
  assert.throws(()=>{r.work[0].y=0},TypeError)
  assert.equal(JSON.stringify(samples),initial)
})
test('the mock handoff needs both a grant and a human check',()=>{
  for(const s of samples) {
    for (const flag of [false,null,undefined,'true',1,{},[]])assert.equal(canShowFamily(s.id,flag),false)
    assert.equal(canShowFamily(s.id,true),s.share)
    assert.equal(coaching(s.id,null,false,true).family,null)
  }
  assert.equal(canShowFamily('lost',true),false)
})
test('blocked stays blocked for every exercise and language',()=>{
  for(const id of ['H','L'])for (const en of [true,false])for(const x of questions){
    for(const y of [null,0,3,6,10,14,55,999])assert.equal(coaching(id,{x,y},true,en).family,null)
  }
})
test('language changes the note but keeps evidence and privacy state',()=>{
  for(const s of samples)for(const attempt of [null,{x:4,y:3},{x:2,y:null}]) {
    const es=coaching(s.id,attempt,true)
    const en=coaching(s.id,attempt,true,true)
    assert.deepEqual(es.item,en.item)
    assert.notEqual(es.handoff,en.handoff)
    if(s.share)assert.notEqual(es.family,en.family)
    assert.notEqual(es.prompt,en.prompt)
  }
})
test('coaching always gives a usable next step',()=>{
  let total=0
  for(const {id} of samples)for(const x of questions)for(const y of [null,...Array.from({length:64},(_,i)=>i)])for(const en of [true,false]){
    const c=coaching(id,{x,y},true,en)
    for(const line of [c.title,c.prompt,c.reply,c.handoff,...(c.item.share?[c.family]:[])]){
      assert.ok(typeof line==='string'&&line.trim().length)
      assert.doesNotMatch(line,/undefined|NaN|\bnull\b|@|https?:/i)
    }
    total++
  }
  assert.equal(total,10920)
})
test('signed, decimal and exponential text is never rounded into a tile',()=>{
  for(const bad of ['',' ','001','00','+1','-0','-1','2.1','2.00','1,0','1e3','1000','<x>','3 2','٠','Infinity',8,null,false,[]]) {
    assert.throws(()=>parseCount(bad),TypeError)
  }
  for (let i=0;i<=999;i++)assert.equal(parseCount(' '+i+' '),i)
})
test('coordinates and counts are validated before matching',()=>{
  for(const n of [-1,0,9,1.2,'2',null,false]) {
    assert.throws(()=>predict('frame',n,2,2),RangeError)
    assert.throws(()=>predict('frame',2,n,2),RangeError)
  }
  for(const n of [7,'1',9,3.5,-1,undefined,null]) {
    assert.throws(()=>predict('frame',2,2,n),RangeError)
    assert.throws(()=>trial('B',{x:n,y:null}),TypeError)
  }
  for(const n of [1000,'1',1.5,-1,false,undefined])assert.throws(()=>trial('B',{x:0,y:n}),TypeError)
  assert.throws(()=>predict('other',2,2,1),RangeError)
  assert.throws(()=>trial('Z'),RangeError)
  assert.throws(()=>trial('A',''),TypeError)
  assert.throws(()=>evidence(2,2,'no'),TypeError)
  assert.throws(()=>formula('other',2,2),RangeError)
})
test('each compatible expression stays compatible when its prediction is observed',()=>{
  let observations=0
  for(let b=1;b<=8;b++)for(let s=1;s<=8;s++)for(const x of questions)for(const rule of expressions){
    const r=evidence(b,s,[{x,y:predict(rule,b,s,x)}])
    assert.ok(r.fit.includes(rule))
    for(const q of questions) {
      const row=r.all[q]
      assert.equal(row.x,q)
      assert.deepEqual(row.branches.flatMap(b=>b.rules).sort(),r.fit.slice().sort())
      if (r.best)assert.ok(r.best.worst<=row.worst)
      observations++
    }
  }
  assert.equal(observations,15680)
})
test('saved study, wraparound and total number of strips',()=>{
  const rows=readFileSync(new URL('../outcomes.csv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split(',').map(Number))
  assert.equal(rows.length,2240)
  assert.equal(rows.filter(r=>r[5]===1).length,1706)
  const probes=rows.filter(r=>r[7]>0)
  assert.equal(probes.length,438)
  for(const [i,count] of [[8,422],[9,422],[10,182],[11,398]])assert.equal(probes.filter(r=>r[i]===1).length,count)
  assert.equal(probes.reduce((n,r)=>n+r[7],0),694)
  assert.equal(probes.reduce((n,r)=>n+(r[2]+1)%7,0),836)
  assert.equal(probes.filter(r=>r[2]===2).length,24)
  assert.ok(rows.every(r=>r[8]===r[9]))
})
test('no remote submission, free-text notes or persistent learner storage',()=>{
  const read=name=>readFileSync(new URL('../docs/'+name,import.meta.url),'utf8')
  for(const name of ['atelier.js','coach.mjs','math.mjs','index.html']) {
    assert.doesNotMatch(read(name),/fetch\(|sendBeacon\(|localStorage|sessionStorage|indexedDB|document\.cookie|<form |<textarea|XMLHttpRequest|WebSocket\(/)
  }
  assert.doesNotMatch(read('atelier.js'),/searchParams\.set\(['"](?:count|answer|response|y|feedback|grant|checked)['"]/)
  assert.deepEqual(samples.filter(s=>!s.share).map(s=>s.id),['H','L'])
})
