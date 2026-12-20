import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {SquatCoach,squatFocus} from '../src/squatCoach.ts'
function fixture(){
 const c=new SquatCoach()
 return (id,cue,t,key='observe',phase='STANDING')=>c.update({feedbackId:id,cue,phase,repCount:id,confidence:.9},{key,bodyVisible:true,text:'调整机位'},t,10)
}
test('first, quiet, correction, specific recovery, quiet, final two',()=>{
 const send=fixture()
 assert.equal(send(1,'good1',2000).clip,'good1')
 assert.equal(send(2,'good2',5000),undefined)
 assert.equal(send(3,'fast',7400).clip,'fast')
 assert.match(send(4,'improved',9800).text,/慢下来/)
 assert.equal(send(5,'milestone',13000),undefined)
 assert.equal(send(8,'good2',21000).clip,'good2')
})
test('stale frames cannot retrigger a cue, repeated corrections are spaced',()=>{
 const send=fixture()
 const line=send(1,'shallow',1500)
 assert.equal(send(1,'shallow',2200),line)
 assert.equal(send(2,'shallow',5000),undefined)
 assert.match(send(3,'improved',7300).text,/幅度/)
 assert.equal(send(3,'improved',12000),undefined)
})
test('occlusion overrides praise; no improvement inferred across lost tracking',()=>{
 const send=fixture()
 send(1,'fast',2000)
 send(1,'fast',4000,'dark','BOTTOM')
 assert.equal(send(2,'improved',5300).clip,'unclear')
 assert.equal(send(3,'good2',9000),undefined)
 assert.equal(send(4,'unclear',10000,'legs-cropped'),undefined)
})
test('sustained visible form warning beats generic praise',()=>{
 const send=fixture()
 send(0,null,300,'lean','DESCENDING')
 send(0,null,800,'lean','BOTTOM')
 assert.match(send(1,'good1',2000).text,/前倾/)
})
test('focus uses recorded observations only; all fallback clips exist',()=>{
 assert.match(squatFocus([]),/入镜/)
 assert.match(squatFocus([{valid:true,issue:'fast'}]),/节奏偏快/)
 for(const key of ['fast','shallow','good1','good2','good3','improved','unclear','fading','rushing','incomplete'])assert.ok(existsSync('public/voice/v5-'+key+'.mp3'))
})
