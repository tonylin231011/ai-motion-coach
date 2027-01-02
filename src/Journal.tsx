import {useEffect,useState} from 'react'
import {issues,links,topics,readLights} from './journalData'
import './journal.css'

const storage='motion-coach.journal.v1'
const number=(i:number)=>String(i+1).padStart(2,'0')
const href=(id:string)=>'#journal/'+id
const media=import.meta.env.BASE_URL+'gym-motion/machine-lat-pulldown-wide'
const load=()=>{try{return readLights(localStorage.getItem(storage))}catch{return null}}

export default function Journal(){
 const [route,go]=useState(location.hash)
 const [lights,set]=useState(load)
 const [error,warn]=useState(false)
 const [focus,choose]=useState('lat')
 useEffect(()=>{
  const change=()=>{go(location.hash);window.scrollTo(0,0)}
  const refresh=()=>set(load())
  window.addEventListener('hashchange',change)
  window.addEventListener('storage',refresh)
  return ()=>{window.removeEventListener('hashchange',change);window.removeEventListener('storage',refresh)}
 },[])
 const lit=(id:string)=>!!lights?.includes(id)
 const count=topics.filter(t=>lit(t.id)).length
 const chapter=topics.find(t=>href(t.id)===route)
 const map=route==='#journal/map'
 const selected=topics.find(t=>t.id===focus)!
 const toggle=(id:string)=>{
  const before=load()
  if(!before)return warn(true)
  const after=before.includes(id)?before.filter(x=>x!==id):[...before,id]
  try{localStorage.setItem(storage,JSON.stringify(after));set(after);choose(id);warn(false)}catch{warn(true)}
 }
 const next=chapter&&topics[topics.indexOf(chapter)+1]
 const height=Math.ceil(topics.length/2)*84-14
 const pts=topics.map((_,i)=>[i%4===1||i%4===2?246:82,35+84*Math.floor(i/2)])
 return <section className="jr">
 <div className="jr-bar"><a href="#journal" aria-current={!map}>动作志</a><a href="#journal/map" onClick={()=>{if(chapter)choose(chapter.id)}} aria-current={map}>知识图谱　{count}/{topics.length}</a></div>
 {(error||!lights)&&<p role="alert">无法保存阅读进度，请检查浏览器存储权限。</p>}
 {map?<div className="jr-atlas">
 <small>FIELD ATLAS　/　01—{number(issues.length-1)}</small><h2>我的知识图谱</h2>
 <p>已点亮 {count} 个知识点 · 点选节点查看关联</p>
 <div className="jr-network" style={{height}}>
 <svg preserveAspectRatio="none" viewBox={'0 0 328 '+height} aria-hidden="true">{links.map(([a,b])=>{
 const [x,y]=pts[topics.findIndex(t=>t.id===a)], [u,v]=pts[topics.findIndex(t=>t.id===b)]
 return <line key={a+b} x1={x} y1={y} x2={u} y2={v} stroke={lit(a)&&lit(b)?'#dcff59':'#737c84'} strokeWidth="2" strokeDasharray={lit(a)&&lit(b)?undefined:'4 4'}/>
 })}</svg>
 {topics.map((t,i)=><button key={t.id} style={{left:pts[i][0]/3.28+'%',top:pts[i][1]*100/height+'%'}} data-lit={lit(t.id)} aria-pressed={focus===t.id} onClick={()=>choose(t.id)}><span>{lit(t.id)?'✦ ':''}{t.area}</span>{t.node}</button>)}
 </div>
 <div className="jr-note"><b>第 {number(selected.i)} 期　{selected.heading}</b>
 {links.filter(([a,b])=>[a,b].includes(focus)).map(([a,b,note])=><p key={a+b}>{note}</p>)}
 <a className="jr-action" href={href(focus)}>{lit(focus)?'重读这一节':'阅读这一节'} ↗</a></div>
 </div>:chapter?<article key={chapter.id}>
 <a className="jr-meta" href="#journal">← 第 {number(chapter.i)} 期　/　{chapter.area}　·　{number(chapter.j)} </a>
 <h2>{chapter.heading}</h2>
 <p>{chapter.body}</p>
 {chapter.i===0?<figure><video muted controls playsInline loop preload="metadata" src={media+'.mp4'} poster={media+'.jpg'}/><figcaption>图 {number(chapter.j)}　高位下拉 · <a href="#gym/pulldown">打开器械演示 ↗</a><br/><a href="https://sportsreflector.com/animations/machine-lat-pulldown-wide">SportsReflector</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></figcaption></figure>:chapter.j===1?<div className="jr-chart">{[10,10,10,10,10,25,25].map((n,i)=><div key={i}><b>{i<5?2*n:n}</b><i style={{height:i<5?64:80}}/>{'一二三四五六日'[i]}</div>)}<small>一周示例　/　每天快走分钟数</small></div>:<blockquote>{chapter.j===0?'能聊电影，还能唱主题曲吗？':'找找盘子里的植物蛋白。'}</blockquote>}
 <p>{chapter.detail}</p>
 <aside><b>带到生活里　/　{chapter.node}</b><p>{chapter.tryIt}</p></aside>
 <a className="jr-source" href={chapter.source} target="_blank" rel="noreferrer">参考资料　{new URL(chapter.source).hostname} ↗</a>
 <button className="jr-action" aria-pressed={lit(chapter.id)} onClick={()=>toggle(chapter.id)}>{lit(chapter.id)?'✦ 已点亮 · 点击撤销':'读完了，点亮「'+chapter.node+'」'}</button>
 <div className="jr-end"><a href="#journal/map" onClick={()=>choose(chapter.id)}>查看图谱</a><a href={next?href(next.id):'#journal'}>{next?(next.i===chapter.i?'下一节 · ':'下一期 · ')+next.node:'返回书架'} →</a></div>
 </article>:<>
 {issues.map((issue,i)=>{
 const done=issue.sections.filter(t=>lit(t.id)).length
 const start=issue.sections.find(t=>!lit(t.id))??issue.sections[0]
 return <div key={issue.id} className="jr-issue">
 <a className={'jr-cover jr-'+issue.id} href={href(start.id)} aria-label={'阅读第'+number(i)+'期 '+issue.title}>
 {i===0&&<img src={media+'.jpg'} alt=""/>}
 <small>MOTION　/　{issue.tag}</small>
 <strong>{i===0?<>一根横杆，<br/>怎么练<br/>到背？</>:<>一周的<br/><em>150</em> 分钟</>}</strong>
 <span>VOL. {number(i)}　　{done===issue.sections.length?'重读':done?'继续阅读':'开始阅读'} ↗</span>
 </a>
 <p>{issue.lead}</p>
 {issue.sections.map((t,j)=><a className="jr-index" key={t.id} href={href(t.id)}><b>{lit(t.id)?'✦':number(j)}</b><span>{t.area}</span>{t.heading}</a>)}
 </div>})}
 </>}
 <footer>点亮代表已读，进度只保存在此浏览器。<br/>内容用于健身科普，不能代替个体医疗建议。</footer>
 </section>
}
