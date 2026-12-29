import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {machines} from '../src/gymBook.ts'
import {lessons,lateralFrame,phaseAt,phaseTime} from '../src/gymLessons.ts'
import {anatomy} from '../src/gymAnatomy.ts'

const asset=name=>readFileSync(new URL('../public/gym-motion/'+name,import.meta.url))

test('every gym machine has distinct instruction, three cues and a target',()=>{
  assert.deepEqual(Object.keys(lessons).sort(),machines.map(m=>m.id).sort())
  assert.equal(new Set(Object.values(lessons).map(l=>l.clip)).size,machines.length)
  for(const [id,l] of Object.entries(lessons)){
    assert.ok(l.target&&l.location&&l.mistake&&l.primary.length,id)
    assert.equal(l.steps.length,3,id)
    assert.equal(new Set(l.steps).size,3,id)
    assert.ok(l.steps.every(s=>s.trim().length>=8),id)
    assert.equal(Boolean(l.assist),l.secondary.length>0,id)
  }
})

test('both sides of each labeled muscle exist and primary and secondary groups do not overlap',()=>{
  const ids=anatomy.map(([id])=>id)
  assert.equal(new Set(ids).size,ids.length)
  for(const [machine,l] of Object.entries(lessons)){
    const painted=new Set()
    for(const group of [...l.primary,...l.secondary]){
      const parts=ids.filter(id=>id.startsWith(group+'-'))
      for(const side of ['left','right'])assert.ok(parts.some(id=>id.endsWith('-'+side)),machine+' '+group+' '+side)
      for(const part of parts){
        assert.equal(painted.has(part),false,machine+' '+part)
        painted.add(part)
      }
    }
  }
})

test('all 14 silent H.264 demos and their poster images are bundled locally',()=>{
  const clips=Object.values(lessons).filter(l=>l.clip!=='lateral')
  assert.equal(clips.length,14)
  for(const {clip} of clips){
    assert.match(clip,/^[a-z0-9-]+$/)
    const video=asset(clip+'.mp4')
    assert.equal(video.toString('ascii',4,8),'ftyp',clip)
    assert.ok(video.includes('avc1')&&video.includes('vide'),clip)
    assert.equal(video.includes('soun'),false,clip)
    assert.equal(asset(clip+'.jpg').readUInt16BE(0),0xffd8,clip)
  }
})

test('step buttons seek to the right phase across complete video loops',()=>{
  for(const [id,l] of Object.entries(lessons)){
    if(l.clip==='lateral')continue
    const repetitions=id==='legpress'?3:2
    for(let cycle=0;cycle<repetitions*2;cycle++){
      for(let step=0;step<3;step++){
        const at=cycle*8/repetitions+phaseTime(id,step)
        assert.equal(phaseAt(id,at+0.001),step,id+' at '+at)
      }
    }
  }
})

test('machine lateral raise plays down, halfway, up, halfway and loops, using self-contained frames',()=>{
  assert.equal(lessons.lateral.clip,'lateral')
  assert.deepEqual([0,1,2,3,4,5].map(lateralFrame),[3,2,1,2,3,2])
  for(const index of [1,2,3]){
    const svg=asset('lateral-'+index+'.svg').toString()
    assert.match(svg,/<svg\b/)
    assert.match(svg,/<path\b/)
    assert.doesNotMatch(svg,/<script|href\s*=|<foreignObject|\bon\w+\s*=|url\(/i)
  }
})
