import { memo, useEffect, useRef, useState } from 'react'
import type { Machine } from './gymBook'
import { anatomy } from './gymAnatomy'
import { lateralFrame, lessons, phaseAt, phaseTime, type Lesson } from './gymLessons'

const assets=import.meta.env.BASE_URL+'gym-motion/'
export const posterFor=(id:string)=>assets+(id==='lateral'?'lateral-2.svg':lessons[id].clip+'.jpg')

function AnatomyView({lesson,focus='both'}:{lesson:Lesson;focus?:'both'|'primary'|'secondary'}){
  const matches=(id:string,names:string[])=>names.some(name=>id.startsWith(name+'-'))
  return <div className="gm-body">
    <svg viewBox="-1 0 73 93" role="img" aria-label={'正背面肌群示意，主练'+lesson.target+(lesson.assist?'，辅助'+lesson.assist:'')}>
      {anatomy.map(([id,path])=><path key={id} d={path}
        fill={focus!=='secondary'&&matches(id,lesson.primary)?'#ff513e':focus!=='primary'&&matches(id,lesson.secondary)?'#ffc566':'#798193'}/>)}
    </svg>
    <div><span>正面</span><span>背面</span></div>
  </div>
}

const MuscleMap=memo(function MuscleMap({lesson,name}:{lesson:Lesson;name:string}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [focus,setFocus]=useState<'both'|'primary'|'secondary'>('both')
  function enlarge(){
    setFocus('both')
    const el=dialog.current
    if(!el)return
    if(typeof el.showModal==='function')el.showModal()
    else el.setAttribute('open','')
  }
  function close(){
    const el=dialog.current
    if(el?.close)el.close()
    else el?.removeAttribute('open')
  }
  const groups=<>
    <div className="gm-group"><small>主练</small><b>{lesson.target}</b><span>{lesson.location}</span></div>
    {lesson.assist&&<div className="gm-group gm-secondary"><small>辅助</small><b>{lesson.assist}</b></div>}
  </>
  return <aside className="gm-map" aria-label="训练肌群">
    <button className="gm-open-map" type="button" onClick={enlarge} aria-label="放大肌群图" aria-haspopup="dialog">
      <AnatomyView lesson={lesson}/>
      <span>放大肌群图</span>
    </button>
    {groups}
    <dialog className="gm-muscles" ref={dialog} aria-label={name+'训练肌群'} onClick={ev=>{if(ev.target===ev.currentTarget)close()}}>
      <div>
        <div className="g-row"><h3>{name} · 肌群</h3><button onClick={close} type="button" aria-label="关闭肌群图">关闭</button></div>
        <AnatomyView lesson={lesson} focus={focus}/>
        {lesson.assist&&<div className="gm-focus" role="group" aria-label="肌群高亮">
          {(['both','primary','secondary'] as const).map((key,i)=>
            <button key={key} type="button" onClick={()=>setFocus(key)} aria-pressed={focus===key}>{['全部','只看主练','只看辅助'][i]}</button>)}
        </div>}
        <div className="gm-legend">{groups}</div>
        <p>颜色标出大致发力区域，深层肌肉用所在部位表示。</p>
      </div>
    </dialog>
  </aside>
})

function Credits({lesson}:{lesson:Lesson}){
  const slug=lesson.clip
  return <details className="gm-credit">
    <summary>动作示意与来源</summary>
    <p>肌群图示意主要发力区域，不代表个人实测。具体结构、活动范围和安全挡请以现场器械及教练示范为准。</p>
    {slug==='lateral'?<p>分步图来自 <a href="https://bryllim.github.io/workout-guide/exercises/machine-lateral-raise/">Workout Guide</a>，Bryl Lim 与 Everkinetic，按动作顺序循环展示原图。<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p>
      :<p>原版动画与封面由 <a href={'https://sportsreflector.com/animations/'+slug}>SportsReflector</a> 提供，按 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 授权。中文说明由本应用编写。</p>}
    <p>肌群图基于 <a href="https://github.com/vulovix/body-muscles">Body Muscles</a>，调整了分组及颜色。<a href={assets+'NOTICE.txt'}>署名</a> · <a href={assets+'Apache-2.0.txt'}>Apache 2.0</a></p>
    <p><a href={assets+'CREDITS.txt'}>查看全部素材与授权</a></p>
  </details>
}

export function GymDemo({m}:{m:Machine}){
  const demo=lessons[m.id], sequence=m.id==='lateral'
  const player=useRef<HTMLVideoElement>(null)
  const [running,setRunning]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [slow,setSlow]=useState(false)
  const [step,setStep]=useState(0)
  const [clock,setClock]=useState(0)
  const [failed,setFailed]=useState(false)
  const [zoom,setZoom]=useState(false)
  const [loading,setLoading]=useState(!sequence)
  const rate=slow ? 0.5 : 1
  const titles=m.id==='legpress'?['就位','屈膝','蹬出']:['就位','发力','还原']

  useEffect(()=>{
    if(!sequence||!running)return
    const timer=window.setInterval(()=>setClock(t=>(Math.floor(t)+1)%4),1000/rate)
    return ()=>clearInterval(timer)
  },[running,rate,sequence])
  useEffect(()=>{
    if(running&&sequence)setStep(clock===0?0:clock<3?1:2)
  },[sequence,clock,running])
  useEffect(()=>{
    if(!zoom)return
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')setZoom(false)}
    window.addEventListener('keydown',escape)
    return ()=>{window.removeEventListener('keydown',escape);document.body.style.overflow=previous}
  },[zoom])
  useEffect(()=>{
    const v=player.current
    if(!v)return
    v.defaultMuted=true
    v.muted=true
    v.setAttribute('webkit-playsinline','true')
    v.setAttribute('x5-playsinline','true')
    if(!running)return
    let live=true
    v.play().catch(()=>{if(live){setLoading(false);setRunning(false)}})
    return ()=>{live=false}
  },[])
  function toggle(){
    if(sequence){setRunning(!running);return}
    const v=player.current
    if(!v)return
    if(failed){setFailed(false);setLoading(true);v.load()}
    if(v.paused){
      v.playbackRate=rate
      v.play().catch(()=>{setRunning(false);setLoading(false)})
    }else v.pause()
  }
  function freeze(index:number){
    setRunning(false)
    setStep(index)
    if(sequence){setClock([0,2,3][index]);return}
    const v=player.current
    if(!v)return
    v.pause()
    v.currentTime=phaseTime(m.id,index)
  }
  function changeSpeed(){
    if(player.current)player.current.playbackRate=slow?1:.5
    setSlow(!slow)
  }
  return <div className="gm-demo">
    <div className={'gm-stage'+(zoom?' gm-zoom':'')}>
      <div className="gm-screen">
        <div className="gm-media" onClick={toggle}>
          {sequence?<div className="gm-frames">{[3,2,1].map(frame=>
            <img key={frame} src={assets+'lateral-'+frame+'.svg'} alt="侧平举机分步示范" hidden={frame!==lateralFrame(clock)}/>
          )}</div>:<video ref={player} muted loop playsInline preload="auto" poster={posterFor(m.id)}
              aria-label={m.name+'动作循环示范'} src={assets+demo.clip+'.mp4'}
              onLoadedMetadata={e=>{e.currentTarget.playbackRate=rate}}
              onLoadedData={()=>setLoading(false)} onCanPlay={()=>setLoading(false)}
              onPlaying={()=>{setRunning(true);setLoading(false)}}
              onPause={()=>setRunning(false)} onError={()=>{setRunning(false);setFailed(true);setLoading(false)}}
              onTimeUpdate={ev=>{const v=ev.currentTarget;if(!v.paused)setStep(phaseAt(m.id,v.currentTime))}}/>}
          {(!running||failed||loading)&&<span className="gm-paused">{failed?'重新加载':!running?'▶ 播放':'加载中…'}</span>}
        </div>
        {!zoom&&<MuscleMap lesson={demo} name={m.name}/>}
      </div>
      {zoom&&<div className="gm-zoom-caption">{demo.steps[step]}</div>}
      <div className="gm-controls">
        <button type="button" onClick={toggle} aria-label={failed?'重试动画':running?'暂停演示':'播放演示'}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={running?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4l14 8-14 8z'}/></svg>
          {failed?'重试':running?'暂停':'播放'}
        </button>
        <button type="button" aria-pressed={slow} onClick={changeSpeed}>{slow?'0.5× 慢放':'慢放 0.5×'}</button>
        <button type="button" aria-label={zoom?'退出放大':'放大演示'} onClick={()=>setZoom(!zoom)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d={zoom?'M4 4l16 16M20 4L4 20':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'}/>
          </svg>{zoom?'关闭':'放大'}
        </button>
      </div>
    </div>
    {failed&&<p role="status">动画暂时无法播放，可点「重试」或先看下面的动作步骤。</p>}
    <div className="gm-subtitle"><h3>{m.id==='cable'?'绳索下压':'动作分解'}</h3><small>{failed?'动作要点':'点任一步定格查看'}</small></div>
    <div className={'gm-steps'+(failed?' gm-text-only':'')}>
      {demo.steps.map((cue,i)=><button type="button" key={i} onClick={()=>freeze(i)} aria-pressed={step===i} disabled={failed}>
        <b>{titles[i]}</b><span>{cue}</span>
      </button>)}
    </div>
    <article className="gm-setup">
      <h3>上机前怎么调</h3>
      <p>{m.look}。{m.setup}</p>
      <h3>容易做错的地方</h3>
      <p>{demo.mistake}</p>
      <small>第一次使用请教练示范，感到疼痛请停止。</small>
    </article>
    <Credits lesson={demo}/>
  </div>
}
