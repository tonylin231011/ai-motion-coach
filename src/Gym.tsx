import { useEffect, useRef, useState } from 'react'
import { blank, day, levels, logSet, machines, matches, parseBook, undoSet, validPlan, workout,
  type Machine, type Book, type Entry } from './gymBook'
import { Icon } from './CoachIcons'

const key='motion-coach.gym.v1'
const routeId=()=>machines.find(m=>location.hash==='#gym/'+m.id)?.id??''
function readBook():Book {
  return parseBook(localStorage.getItem(key))
}
function Sketch({m}:{m:Machine}){
  return <svg viewBox="0 0 90 80" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path stroke="#c2c6cd" d={m.frame}/><path stroke="#ff7042" strokeWidth="6" d={m.contact}/>
  </svg>
}

async function photo(id:string, value?:Blob|null):Promise<Blob|undefined>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open('motion-coach-gym-photos',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('photos')
    req.onsuccess=()=>resolve(req.result)
    req.onerror=()=>reject()
  })
  try{
    return await new Promise<Blob|undefined>((resolve,reject)=>{
      const tx=db.transaction('photos',value===undefined?'readonly':'readwrite')
      const store=tx.objectStore('photos')
      const req=value===undefined?store.get(id):value?store.put(value,id):store.delete(id)
      tx.oncomplete=()=>resolve(value===undefined?req.result:value??undefined)
      tx.onabort=()=>reject()
    })
  }finally{db.close()}
}

function MachinePreview({m,hasPhoto}:{m:Machine;hasPhoto?:boolean}){
  const [url,setUrl]=useState('')
  useEffect(()=>{
    if(!hasPhoto)return
    let objectUrl='',active=true
    photo(m.id).then(blob=>{
      if(!active||!blob)return
      objectUrl=URL.createObjectURL(blob)
      setUrl(objectUrl)
    }).catch(()=>{ /* The built-in drawing is always available. */ })
    return ()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl)}
  },[m.id,hasPhoto])
  return hasPhoto&&url?<img className="g-thumb" src={url} alt=""/>:<Sketch m={m}/>
}

function MachinePhoto({m,mark}:{m:Machine;mark:(saved:boolean)=>void}){
  const [src,setSrc]=useState(''),[busy,setBusy]=useState(true),[error,setError]=useState('')
  const mounted=useRef(false)
  useEffect(()=>{
    let active=true
    mounted.current=true
    photo(m.id).then(b=>{if(active&&b)setSrc(URL.createObjectURL(b))})
      .catch(()=>{if(active)setError('无法读取本机照片')}).finally(()=>{if(active)setBusy(false)})
    return ()=>{active=false;mounted.current=false}
  },[m.id])
  useEffect(()=>()=>{if(src)URL.revokeObjectURL(src)},[src])
  async function change(file:File|null){
    setBusy(true)
    setError('')
    try{
      let blob:Blob|null=null
      if(file){
        const image=new Image()
        const url=URL.createObjectURL(file)
        const canvas=document.createElement('canvas')
        try{
          image.src=url
          await image.decode()
          const scale=Math.min(1,1200/Math.max(image.naturalWidth,image.naturalHeight))
          canvas.width=Math.round(image.naturalWidth*scale)
          canvas.height=Math.round(image.naturalHeight*scale)
          canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height)
        }finally{URL.revokeObjectURL(url)}
        blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(),'image/jpeg',.82))
      }
      await photo(m.id,blob)
      mark(!!blob)
      if(mounted.current)setSrc(blob?URL.createObjectURL(blob):'')
    }catch{setError('照片未更新，请检查本机空间或改用 JPG 图片。')}
    finally{setBusy(false)}
  }
  return <>
    {src?<img className="g-photo" src={src} alt={m.name+'实拍'}/>:null}
    <div className="g-row">
      <label className="g-file"><Icon name="camera"/>{busy?'处理中…':src?'更换照片':'拍照或选图'}
        <input type="file" accept="image/*" disabled={busy} onChange={ev=>{
          const file=ev.target.files?.[0]
          ev.target.value=''
          if(file)void change(file)
        }}/>
      </label>
      {src?<button disabled={busy} onClick={()=>{if(confirm('移除本机保存的这张器械照片？'))void change(null)}}>移除照片</button>:<small>只拍器械，避开他人</small>}
    </div>
    {error&&<p role="alert">{error}</p>}
  </>
}

function Rest({until,skip}:{until:number;skip:()=>void}){
  const [now,setNow]=useState(Date.now)
  const remaining=Math.ceil((until-now)/1000)
  useEffect(()=>{
    if(remaining<=0)return
    const refresh=()=>setNow(Date.now())
    const t=setTimeout(refresh,500)
    document.addEventListener('visibilitychange',refresh)
    return ()=>{clearTimeout(t);document.removeEventListener('visibilitychange',refresh)}
  },[now,remaining])
  return <div className="g-row g-rest"><b>{remaining>0?'休息 '+remaining+' 秒':'休息结束'}</b><button onClick={skip}>{remaining>0?'跳过':'知道了'}</button></div>
}

export default function Gym(){
  const [book,setBook]=useState<Book|null>(()=>{try{return readBook()}catch{return null}})
  const [id,select]=useState(routeId),[filter,filterBy]=useState('全部'),[query,search]=useState('')
  const [error,warn]=useState(''),[locked,lock]=useState(false)
  const [today,setToday]=useState(()=>day(Date.now()))
  const listScroll=useRef(0)
  useEffect(()=>{
    const refresh=(event:StorageEvent)=>{if(!event.key||event.key===key)try{setBook(readBook())}catch{setBook(null)}}
    const tick=()=>setToday(day(Date.now()))
    const interval=setInterval(tick,15000)
    document.addEventListener('visibilitychange',tick)
    window.addEventListener('storage',refresh)
    return ()=>{
      window.removeEventListener('storage',refresh)
      document.removeEventListener('visibilitychange',tick)
      clearInterval(interval)
    }
  },[])
  useEffect(()=>{
    const navigate=()=>{select(routeId());warn('')}
    window.addEventListener('hashchange',navigate)
    return ()=>window.removeEventListener('hashchange',navigate)
  },[])
  useEffect(()=>{
    window.scrollTo(0,id?0:listScroll.current)
  },[id])
  useEffect(()=>{
    if(!locked)return
    const timer=setTimeout(()=>lock(false),1000)
    return ()=>clearTimeout(timer)
  },[locked])
  if(!book)return <p role="alert">器械档案读取失败，已停止写入。请用原来的浏览器重新打开。</p>
  const m=machines.find(item=>item.id===id)
  const e=book[id]??blank
  function open(next:string){
    if(next){
      listScroll.current=window.scrollY
      window.history.pushState({fromGym:true},'','#gym/'+next)
    }else if(window.history.state?.fromGym){
      window.history.back()
      return
    }else window.history.replaceState(null,'','#gym')
    select(next)
    warn('')
  }
  function update(patch:Partial<Entry>|((entry:Entry)=>Entry)){
    try{
      const current=readBook()
      const before=current[id]??blank
      const entry=typeof patch==='function'?patch(before):{...before,...patch}
      const next={...current,[id]:entry}
      localStorage.setItem(key,JSON.stringify(next))
      setBook(next)
      warn('')
      return true
    }catch(err){
      warn(err instanceof RangeError?err.message:'本机保存失败，请检查浏览器的存储空间。')
      return false
    }
  }
  if(!m){
    const known=machines.filter(item=>book[item.id]?.level>=2).length
    const counts=Object.fromEntries(machines.map(({id})=>[id,book[id]?.logs.filter(log=>day(log.at)===today).length??0]))
    const count=Object.values(counts).reduce((sum,n)=>sum+n,0)
    const trained=machines.filter(item=>counts[item.id]>0)
    const shown=machines.filter(item=>
      (filter==='全部'||filter===item.area||(filter==='已记录'&&book[item.id])||(filter==='今天'&&trained.includes(item)))&&
      matches(item,query,book[item.id]?.code))
    return <section className="gym">
      <div className="g-title"><div><small>GYM LOG</small><h2>健身房</h2></div><div>今日 <b>{count}</b> 组</div></div>
      <div className="g-progress">
        <div className="g-row"><b>可以独立操作</b><strong>{known} / {machines.length}</strong></div>
        <div>{machines.map((item,i)=><i key={item.id} className={i<known?'done':''}/>)}</div>
        <p>{count?'今天已练 '+trained.length+' 台器械 · 点「今天」回看每一组':'上私教课时，选器械记下挡位和教练提醒。'}</p>
      </div>
      <input type="search" aria-label="搜索器械" placeholder="搜中文名、英文铭牌、肌群或编号" value={query} onChange={ev=>search(ev.target.value)}/>
      <div className="g-chips">{['全部','已记录','今天',...new Set(machines.map(item=>item.area))].map(x=>
        <button key={x} aria-pressed={filter===x} onClick={()=>filterBy(x)}>{x}</button>)}</div>
      <small>仅存此浏览器，照片和记录不参与云同步或导出。</small>
      <div className="g-list">{shown.map(item=>{
        const saved=book[item.id]
        const n=counts[item.id]
        return <button key={item.id} onClick={()=>open(item.id)}>
          <MachinePreview m={item} hasPhoto={saved?.hasPhoto}/><span><b>{item.name}</b><small>{saved?.code||item.plate}</small></span>
          <small>{n?'今日 '+n+' 组':saved?levels[saved.level]:item.area}</small><Icon name="arrow"/>
        </button>
      })}</div>
      {!shown.length&&<p>{!query&&filter==='今天'?'今天还没记组。':!query&&filter==='已记录'?'拍张照片或记下挡位后，器械会出现在这里。':'没有匹配的器械。'}<button onClick={()=>{filterBy('全部');search('')}}>查看全部</button></p>}
    </section>
  }
  const {groups,current,previous,last,weight,reps}=workout(e,Date.now())
  const field=(k:'code'|'seat'|'start'|'weight'|'sets'|'reps'|'rest',label:string,hint:string,numeric=false)=>
    <label>{label}<input value={k==='weight'?weight:k==='reps'?reps:e[k]} inputMode={numeric?k==='weight'?'decimal':'numeric':'text'} placeholder={hint}
      enterKeyHint="done" onKeyDown={ev=>{if(ev.key==='Enter'&&!ev.nativeEvent.isComposing)ev.currentTarget.blur()}}
      onFocus={ev=>{if(numeric)ev.target.select()}}
      maxLength={numeric?8:50} onChange={ev=>{
        const value=numeric?ev.target.value.trim():ev.target.value
        update(k==='weight'||k==='reps'?{weight,reps,editing:true,[k]:value}:{[k]:value})
      }}/></label>
  return <section className="gym">
    <div className="g-row"><button onClick={()=>open('')}>‹ 器械图鉴</button><small>自动保存 · 仅本机</small></div>
    <div className="g-intro"><Sketch m={m}/><div><small>{m.plate}</small><h2>{m.name}</h2><p>{m.area} · {m.muscle}</p></div></div>
    {(e.code||e.seat||e.start)&&<div className="g-recall">
      {e.code&&<b>{e.code}</b>}
      {e.seat&&<p>座椅 / 靠背　{e.seat}</p>}
      {e.start&&<p>起始位 / 限位　{e.start}</p>}
    </div>}
    <div className="g-row g-jump"><button onClick={()=>document.getElementById('gym-profile')?.scrollIntoView()}>私教笔记</button>
      <button className="g-main" onClick={()=>document.getElementById('gym-log')?.scrollIntoView()}>记录训练 ↓</button></div>
    {error&&<div role="alert">{error}</div>}
    <article><h3>怎么练</h3><p>{m.look}</p><p><b>01　调节</b>{m.setup}</p><p><b>02　动作</b>{m.cue}</p>
      <small>机型有差异，首次请教练示范。出现疼痛请停止。</small></article>
    <article id="gym-profile"><h3>我的器械档案</h3>
      <MachinePhoto key={m.id} m={m} mark={hasPhoto=>update({hasPhoto})}/>
      {field('code','编号 / 品牌型号','例 A03 · 靠窗第二台')}
      <div className="g-grid">{field('seat','座椅 / 靠背','例 第 4 档')}{field('start','起始位 / 限位','例 第 2 档')}</div>
      <label>私教笔记<textarea value={e.notes} rows={3} maxLength={1500} placeholder="教练怎么调整？下次注意什么？" onChange={ev=>update({notes:ev.target.value})}/></label>
      <label>掌握程度<select value={e.level} onChange={ev=>update({level:+ev.target.value})}>{levels.map((l,i)=><option key={l} value={i}>{l}</option>)}</select></label>
    </article>
    <article id="gym-log"><h3>今天已完成 {current.length} 组{validPlan(e.sets)&&e.sets?' / 计划 '+Number(e.sets)+' 组':''}</h3>
      <p>{last?'上次第 '+(current.length+1)+' 组 · '+last.kg+' kg × '+last.reps+' 次':previous.length?'上次共 '+previous.length+' 组':'按教练建议填写，每组可修改。'}</p>
      <div className="g-grid">{field('weight',id==='assist'?'辅助重量 kg':'训练重量 kg','例 12.5',true)}{field('reps','本组次数','例 12',true)}
      {field('sets','计划组数','可选',true)}{field('rest','休息秒数','0 不计时',true)}</div>
      {e.until>0&&current.length>0&&<Rest key={e.until} until={e.until} skip={()=>update({until:0})}/>}
      <button className="g-main" disabled={locked} onClick={()=>{
        if(update(entry=>logSet(entry,Date.now())))lock(true)
      }}>完成第 {current.length+1} 组 ✓</button>
      {current.length>0&&<button onClick={()=>{if(confirm('撤销今天刚记下的这一组？'))update(entry=>undoSet(entry,Date.now()))}}>撤销上一组</button>}
    </article>
    <article><h3>训练记录{m.id==='assist'?' · 辅助重量':''}</h3>
      {!e.logs.length&&<p>完成第一组后，会在这里按日期记录。</p>}
      {[...groups].map(([date,logs])=><details key={date} open={date===today}>
        <summary>{date} · {logs.length} 组</summary>
        {logs.map((log,i)=><p key={log.at} className="g-row"><span>第 {i+1} 组</span><strong>{log.kg} kg × {log.reps} 次</strong></p>)}
      </details>)}
    </article>
  </section>
}
