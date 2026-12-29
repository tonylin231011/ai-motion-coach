import {readdir,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const base='https://tonylin231011.github.io/ai-motion-coach/gym-motion/'
const folder=new URL('../dist/gym-motion/',import.meta.url)
const hash=data=>createHash('sha256').update(data).digest('hex')
const files=await readdir(folder)
assert.equal(files.filter(name=>name.endsWith('.mp4')).length,14)
assert.equal(files.filter(name=>name.endsWith('.jpg')).length,14)
assert.equal(files.filter(name=>name.endsWith('.svg')).length,3)
const queue=files.slice()
const types={mp4:'video/mp4',jpg:'image/jpeg',svg:'image/svg+xml'}
async function verify(){
  while(queue.length){
    const name=queue.shift()
    assert.match(name,/^[a-zA-Z0-9.-]+$/)
    const digest=hash(await readFile(new URL(name,folder)))
    const response=await fetch(base+name+'?v='+digest.slice(0,12),{signal:AbortSignal.timeout(90000)})
    assert.equal(response.status,200,name)
    const expected=types[name.split('.').pop()]
    if(expected)assert.equal(response.headers.get('content-type')?.split(';')[0],expected,name)
    assert.equal(hash(Buffer.from(await response.arrayBuffer())),digest,name)
    console.log('PASS '+name)
  }
}
await Promise.all(Array.from({length:4},verify))
console.log('PASS '+files.length+' gym assets on GitHub Pages')
