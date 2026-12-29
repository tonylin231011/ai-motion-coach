import { GymDemo, posterFor } from './GymDemo'
import { lessons } from './gymLessons'
import { useEffect, useRef, useState } from 'react'
import { blank, day, levels, logSet, machines, matches, parseBook, undoSet, validPlan, workout,
  type Machine, type Book, type Entry } from './gymBook'
import { Icon } from './CoachIcons'

const key='motion-coach.gym.v1'
const routeId=()=>machines.find(m=>location.hash==='#gym/'+m.id)?.id??''
function readBook():Book {
  return parseBook(localStorage.getItem(key))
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
    }).catch(()=>{ /* Fall back to the licensed poster. */ })
    return ()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl)}
  },[m.id,hasPhoto])
  return <img className={hasPhoto&&url?"g-thumb custom":"g-thumb"} src={hasPhoto&&url?url:posterFor(m.id)} loading="lazy" alt=""/>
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
  const [tab,setTab]=useState<'demo'|'notes'|'sets'>('demo')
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
    const navigate=()=>{select(routeId());setTab('demo');warn('')}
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
    setTab('demo')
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
      (matches(item,query,book[item.id]?.code)||[lessons[item.id].target,lessons[item.id].location,lessons[item.id].assist].some(label=>label.includes(query.trim()))))
    return <section className="gym">
      <div className="g-title"><div><small>GYM LIBRARY</small><h2>器械图鉴</h2></div>
        <div><b>{known}</b> / {machines.length}<small>可独立操作</small></div>
      </div>
      <input type="search" aria-label="搜索器械" placeholder="搜中文名、英文铭牌、肌群或编号" value={query} onChange={ev=>search(ev.target.value)}/>
      <div className="g-chips">{['全部','已记录','今天',...new Set(machines.map(item=>item.area))].map(x=>
        <button key={x} aria-pressed={filter===x} onClick={()=>filterBy(x)}>{x}</button>)}</div>
      <div className="g-count"><b>{filter==='全部'?'全部器械':filter} · {shown.length}</b><small>{count?'今日 '+count+' 组':'点开看动作和肌群'}</small></div>
      <div className="g-list">{shown.map(item=>{
        const saved=book[item.id]
        const n=counts[item.id]
        return <button key={item.id} onClick={()=>open(item.id)}>
          <div className="g-cover">
            <MachinePreview m={item} hasPhoto={saved?.hasPhoto}/>
            <span className="g-area">{n?'今日 '+n+' 组':item.area}</span>
            <span className="g-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg></span>
          </div>
          <div className="g-name"><b>{item.name}</b><small>{saved?.code||item.plate}</small>
            <span>{item.id==='cable'?'绳索下压 · ':''}{lessons[item.id].target}</span>
            {saved&&saved.level>0&&<small className="g-known">{levels[saved.level]}</small>}
          </div>
        </button>
      })}</div>
      <p className="g-privacy">照片、笔记和组记录仅存此浏览器，不参与云同步或导出。</p>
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
  const switchTab=(value:typeof tab)=>{
    setTab(value)
    warn('')
    window.scrollTo(0,0)
  }
  const stepper=(k:'weight'|'reps',label:string,delta:number)=>{
    const adjust=(sign:number)=>{
      const n=Number((k==='weight'?weight:reps).replace(/[,，。]/,'.'))||0
      const value=Math.max(k==='weight'?0:1,Math.min(k==='weight'?2000:999,n+delta*sign))
      update({weight,reps,editing:true,[k]:String(Number(value.toFixed(2)))})
    }
    return <div className="g-stepper">
      <button type="button" aria-label={'减少'+label} onClick={()=>adjust(-1)}>−</button>
      {field(k,label,'—',true)}
      <button type="button" aria-label={'增加'+label} onClick={()=>adjust(1)}>＋</button>
    </div>
  }
  return <section className="gym gym-detail">
    <div className="g-detail-title">
      <button className="g-back" onClick={()=>open('')} aria-label="返回器械图鉴"><Icon name="arrow"/></button>
      <div><h2>{m.name}</h2><small>{m.plate}</small></div>
      <span>{m.area}</span>
    </div>
    <div className="g-tabs" aria-label="器械功能">
      <button aria-pressed={tab==='demo'} onClick={()=>switchTab('demo')}>动作演示</button>
      <button aria-pressed={tab==='notes'} onClick={()=>switchTab('notes')}>私教笔记</button>
      <button aria-pressed={tab==='sets'} onClick={()=>switchTab('sets')}>记录训练{current.length?' · '+current.length:''}</button>
    </div>
    {error&&<div role="alert">{error}</div>}
    {tab==='demo'&&<GymDemo key={m.id} m={m}/>}
    {tab==='notes'&&<>
    <article id="gym-profile"><h3>我的器械档案</h3>
      <MachinePhoto key={m.id} m={m} mark={hasPhoto=>update({hasPhoto})}/>
      {field('code','编号 / 品牌型号','例 A03 · 靠窗第二台')}
      <div className="g-grid">{field('seat','座椅 / 靠背','例 第 4 档')}{field('start','起始位 / 限位','例 第 2 档')}</div>
      <label>私教笔记<textarea value={e.notes} rows={3} maxLength={1500} placeholder="教练怎么调整？下次注意什么？" onChange={ev=>update({notes:ev.target.value})}/></label>
      <label>掌握程度<select value={e.level} onChange={ev=>update({level:+ev.target.value})}>{levels.map((l,i)=><option key={l} value={i}>{l}</option>)}</select></label>
    </article>
      <p className="g-privacy">自动保存到此浏览器，照片和笔记不上传。</p>
      <button className="g-main g-wide" onClick={()=>switchTab('sets')}>去记录训练</button>
    </>}
    {tab==='sets'&&<>
    {(e.code||e.seat||e.start)&&<div className="g-recall">
      {e.code&&<b>{e.code}</b>}
      {e.seat&&<p>座椅 / 靠背　{e.seat}</p>}
      {e.start&&<p>起始位 / 限位　{e.start}</p>}
    </div>}
    {e.notes&&<details className="g-note-summary"><summary>查看私教笔记</summary><p>{e.notes}</p></details>}
    <article id="gym-log"><h3>今天已完成 {current.length} 组{validPlan(e.sets)&&e.sets?' / 计划 '+Number(e.sets)+' 组':''}</h3>
      <p>{last?'上次第 '+(current.length+1)+' 组 · '+last.kg+' kg × '+last.reps+' 次':previous.length?'上次共 '+previous.length+' 组':'按教练建议填写，每组可修改。'}</p>
      {stepper('weight',id==='assist'?'辅助重量 kg':'训练重量 kg',2.5)}
      {stepper('reps','本组次数',1)}
      <div className="g-quick">{[6,8,10,12,15].map(n=><button key={n} aria-pressed={Number(reps)===n} onClick={()=>update({weight,reps:String(n),editing:true})}>{n} 次</button>)}</div>
      <details className="g-plan">
        <summary>调整计划 · {validPlan(e.sets)&&e.sets?e.sets+' 组':'不限组数'} · 休息 {e.rest||'—'} 秒</summary>
        <div className="g-grid">{field('sets','计划组数','可选',true)}{field('rest','休息秒数','0 不计时',true)}</div>
      </details>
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
    <p className="g-privacy">按本机日期记录，组记录不参与云同步或导出。</p>
    </>}
  </section>
}
