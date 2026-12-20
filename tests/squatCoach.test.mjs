import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {SquatCoach,squatFocus} from '../src/squatCoach.ts'
function fixture(){
 const c=new SquatCoach()
 return (id,cue,t,key='observe',phase='STANDING')=>c.update({feedbackId:id,cue,phase,repCount:id,confidence:.9},{key,bodyVisible:true,text:'调整机位'},t,10)
}
test('first, quiet, correction, specific recovery, halfway, final two',()=>{
 const send=fixture()
 assert.equal(send(1,'good1',2000).clip,'first')
 assert.equal(send(2,'good2',5000),undefined)
 assert.equal(send(3,'fast',7400).clip,'fast')
 assert.match(send(4,'improved',9800).text,/慢下来/)
 assert.equal(send(5,'milestone',13000).text.includes('过半'),true)
 assert.equal(send(8,'good2',21000).clip,'two')
})
test('stale frames cannot retrigger a cue, persistent issues get a fresh reminder',()=>{
 const send=fixture()
 const line=send(1,'shallow',1500)
 assert.equal(send(1,'shallow',2200),line)
 assert.equal(send(2,'shallow',5000).text.includes('还是'),true)
 assert.match(send(3,'improved',7300).text,/蹲到位/)
 assert.equal(send(3,'improved',14000),undefined)
})
test('occlusion overrides praise; no improvement inferred across lost tracking',()=>{
 const send=fixture()
 send(1,'fast',2000)
 send(1,'fast',4000,'dark','BOTTOM')
 assert.equal(send(2,'improved',5300).clip,'unclear')
 assert.equal(send(3,'good2',9000).clip,'beat')
 assert.equal(send(4,'unclear',10000,'legs-cropped'),undefined)
})
test('sustained visible form warning beats generic praise',()=>{
 const send=fixture()
 send(0,null,300,'lean','DESCENDING')
 send(0,null,800,'lean','BOTTOM')
 assert.equal(send(1,'good1',2000).clip,'lean')
})
test('focus uses recorded observations only; all fallback clips exist',()=>{
 assert.match(squatFocus([]),/入镜/)
 assert.match(squatFocus([{valid:true,issue:'fast'}]),/节奏偏快/)
 for(const key of ["lean","knees","half","two","beat","again","slower","depth","back","steady","first","short",'fast','unclear','fading','rushing','incomplete'])assert.ok(existsSync('public/voice/v5-'+key+'.mp3'))
})

test('ten reps after framing: first, cadence, half and final two are not throttled',()=>{
 const send=fixture()
 send(0,null,0,'near');send(0,null,1000,'near')
 const heard=[]
 for(let n=1;n<=10;n++){
   const line=send(n,'good1',1100+(n-1)*1700)
   if(line)heard.push(n)
 }
 assert.deepEqual(heard,[1,3,5,8])
})

test('correction stays for six seconds unless superseded by a new event',()=>{
 const send=fixture()
 const line=send(1,'shallow',1000)
 assert.equal(send(1,'shallow',6900),line)
 assert.equal(send(1,'shallow',7100),undefined)
})

test('independent leg evidence allows depth only, never fabricate a lost rep',()=>{
 const c=new SquatCoach()
 const s={confidence:.4,phase:'STANDING',feedbackId:1,repCount:1,cue:'good1'}
 const f={bodyVisible:true,key:'observe',depth:.05,torsoVisible:false}
 assert.match(c.update(s,f,1000,10).text,/深度到了.*肩部没看清/)
 assert.equal(c.update({...s,feedbackId:2,cue:'unclear'},{...f,depth:null,key:'legs-cropped',text:'腿部出框'},4000,10).clip,'unclear')
})
