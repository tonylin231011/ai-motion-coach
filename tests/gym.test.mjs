import test from 'node:test'
import assert from 'node:assert/strict'
import {blank,day,logSet,machines,matches,parseBook,workout,undoSet} from '../src/gymBook.ts'
test('15 unique guides with setup, cues and illustrations',()=>{
  assert.equal(new Set(machines.map(x=>x.id)).size,15)
  for(const m of machines)assert.ok(Object.values(m).every(Boolean))
})
test('local day boundary, decimal load, zero assistance and rest deadline',()=>{
  const at=new Date(2026,11,1,23,59,59).getTime()
  const first=logSet({...blank,weight:'12.5',reps:'10'},at)
  const next=logSet({...first,weight:'0',editing:true,rest:'0'},at+2000)
  assert.equal(first.until,at+60000)
  assert.equal(next.until,0)
  assert.notEqual(day(at),day(at+2000))
  assert.deepEqual(next.logs.map(log=>log.kg),[0,12.5])
  assert.equal(blank.logs.length,0)
})
test('reject empty, negative, malformed and fractional counts',()=>{
  for(const patch of [{weight:''},{weight:'1.2.3'},{weight:'-1'},{reps:'0'},{reps:'1.5'},{rest:''},{sets:'0'},{sets:'1.1'},{sets:'100'},{rest:'3601'}])
    assert.throws(()=>logSet({...blank,weight:'10',reps:'8',...patch},1))
})
test('search matches labels, aliases and equipment numbers',()=>{
  for(const m of machines)assert.ok(matches(m,m.plate.toUpperCase()))
  const leg=machines.find(m=>m.id==='legpress')
  for(const name of ['leg-press','腿举','倒蹬','Ａ０３'])assert.ok(matches(leg,name,'A03'))
  assert.equal(matches(leg,'推胸'),false)
})
test('sets are suggested in their original order across days and manual edits win',()=>{
  const d1=new Date(2026,10,8,18).getTime(),d2=d1+2*86400000
  const first=logSet({...blank,weight:'12,5',reps:'10'},d1)
  const second=logSet({...first,weight:'20',reps:'8',editing:true},d1+5000)
  assert.equal(workout(second,d2).weight,'12.5')
  const next=logSet(second,d2)
  assert.equal(next.logs[0].reps,10)
  assert.equal(workout(next,d2).weight,'20')
  const changed=logSet({...next,weight:'17.5',reps:'9',editing:true},d2+2000)
  assert.deepEqual(workout(changed,d2).current.map(s=>s.kg),[12.5,17.5])
  assert.deepEqual(workout(changed,d2).previous.map(s=>s.reps),[10,8])
  const undone=undoSet(changed,d2+3000)
  assert.equal(undone.logs.length,3)
  assert.equal(undone.until,0)
  assert.equal(workout(undone,d2).weight,'17.5')
  assert.equal(undoSet(second,d2),second)
})
test('malformed local records fail without replacing data',()=>{
  assert.deepEqual(parseBook(null),{})
  const entry={...blank,code:'A03',seat:'4',notes:'test'}
  assert.deepEqual(parseBook(JSON.stringify({press:entry})).press,entry)
  for(const raw of ['null','[]','{','{"press":{}}',JSON.stringify({press:{...entry,logs:[null]}})])
    assert.throws(()=>parseBook(raw))
})
