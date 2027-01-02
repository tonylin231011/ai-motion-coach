import test from 'node:test'
import assert from 'node:assert/strict'
import {topics,issues,links,readLights} from '../src/journalData.ts'
test('each chapter has a stable link, source, activity and graph connection',()=>{
 const ids=new Set(topics.map(t=>t.id))
 assert.equal(ids.size,topics.length)
 assert.ok(issues.length>=2)
 assert.equal(new Set(topics.map(t=>t.area)).size,7)
 for(const [a,b,n] of links)assert.ok(ids.has(a)&&ids.has(b)&&n&&a!==b)
 for(const t of topics)assert.ok(t.tryIt&&t.source.startsWith('https://')&&links.some(([a,b])=>[a,b].includes(t.id)))
})
test('reading progress survives reordering and retains other issues',()=>{
 assert.deepEqual(readLights(null),[])
 assert.deepEqual(readLights('["lat","lat","future"]'),['lat','future'])
 assert.throws(()=>readLights('{}'))
})
