import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const base='https://tonylin231011.github.io/ai-motion-coach/'
const sha=b=>createHash('sha256').update(b).digest('hex')
const paths=['index.html','manifest.webmanifest','app-icon.svg','mediapipe/pose_landmarker_lite.task',...(await readdir('dist/assets')).map(f=>'assets/'+f),...(await readdir('dist/mediapipe/wasm')).map(f=>'mediapipe/wasm/'+f),'voice/test.mp3']
for(const p of paths){const r=await fetch(base+p+'?v='+Date.now(),{signal:AbortSignal.timeout(180000)});assert.equal(r.status,200,p);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(await readFile('dist/'+p)),p);console.log('PASS '+p)}
const r=await fetch(base,{signal:AbortSignal.timeout(180000)});assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(await readFile('dist/index.html')));console.log('PASS Pages directory entry')
