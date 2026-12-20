import type { RepRecord } from './coachDetector'
import type { SquatSnapshot } from './types'
import type { VisualFeedback } from './poseFeedback'

export type CoachLine = { text:string; clip:string; at:number; priority:boolean }
const framing = new Set(['dark','near','no-person','legs-cropped','keypoints'])
export function squatFocus(records:RepRecord[] = []) {
  const quick=records.filter(r=>r.issue==='fast').length
  const short=records.filter(r=>!r.valid).length
  if(short && short>=quick) return `有 ${short} 次幅度偏小，下一组先在舒适范围内蹲稳。`
  if(quick) return `有 ${quick} 次节奏偏快，下一组下蹲时试着数一、二。`
  return records.length?'这组幅度和节奏都达标了，下一组保持这个节奏。':'先侧身站稳，让髋、膝和脚踝都入镜。'
}

// Per active segment. Never infer descent time from the full repetition duration.
export class SquatCoach {
  private seen=0
  private last=-Infinity
  private correction=''
  private lastBeat=0
  private unclearSince:number|null=null
  private uncertain=false
  private partial=false
  private form=''
  private formSince=0
  private warning=''
  private line?:CoachLine
  private said=new Map<string,number>()

  update(s:SquatSnapshot, f:VisualFeedback, t:number, target:number) {
    const newEvent=(s.feedbackId??0)>this.seen
    this.seen=s.feedbackId??0
    // depth exists only with an independently visible hip, knee and ankle.
    const legVisible=Number.isFinite(f.depth) && f.bodyVisible && !framing.has(f.key)
    const blocked=framing.has(f.key)||!f.bodyVisible||(s.confidence<.65&&!legVisible)
    const lost=newEvent && s.cue==='unclear'
    const moving=['DESCENDING','BOTTOM','ASCENDING'].includes(s.phase)
    if(legVisible && (moving||newEvent) && (s.confidence<.65||f.torsoVisible===false))this.partial=true
    if(blocked||lost){
      this.partial=false
      this.unclearSince??=t
      if(moving||newEvent)this.uncertain=true
      this.line=undefined

      this.form=this.warning=''
      if(lost||newEvent||t-this.unclearSince>=900){
        this.correction=''
        this.say('unclear',framing.has(f.key)?f.text:'这下没看清，先站稳再来。',t,true)
      }

      return this.line
    }
    this.unclearSince=null
    if(this.line?.clip==='unclear' && moving)this.line=undefined
    if(f.key!==this.form){this.form=f.key;this.formSince=t}
    if(moving && (f.key==='lean'||f.key==='knees-in') && t-this.formSince>=350)this.warning=f.key
    if(newEvent){
      const n=s.repCount
      const progress=n>0 && target-n===2 && target>=5?'还剩两次':n>1 && n===Math.ceil(target/2)?'过半了':''
      const limited=this.partial
      this.partial=false
      const cue=this.uncertain?'unclear':(!limited && this.warning)||s.cue
      this.uncertain=false
      this.warning=''
      this.line=undefined
      const correction:Record<string,[string,string]>={
        shallow:['short','刚才浅了点。下一次，在舒服的范围里再往下坐一点。'],
        fast:['fast','刚才有点赶。下去时数一、二，再起。'],
        fading:['fading','这两次比开头浅了点。累了就先歇一会儿。'],
        rushing:['rushing','这两次快起来了。找回开头的节奏。'],
        incomplete:['incomplete','先站稳，再开始下一次。'],
        'knees-in':['knees', '刚才膝盖往里靠了。下一次，膝盖顺着脚尖。'],
        lean:['lean','刚才上身往前倾得多。下一次先把幅度放小。'],
      }
      if(cue==='unclear'){
        this.correction=''
        this.say('unclear','刚才没看清，这次先不评价。',t,true)
      }else if(limited && cue && cue!=='incomplete'){
        const shallow=cue==='shallow'
        this.correction=shallow?'shallow':''
        this.say(shallow?'short':'depth',(shallow?'这次偏浅。':'这次深度到了。')+
          (f.torsoVisible===false?'肩部没看清，先不评前倾。':'上身姿态没看清，只看深度。'),t,true)
      }else if(cue && correction[cue]){
        const repeated=this.correction===cue
        this.correction=cue
        const [clip,text]=repeated && cue==='shallow'?['again','还是浅了点，量力而行。']:
          repeated && cue==='fast'?['slower','还是有点快，慢一点。']:correction[cue]
        this.say(clip,text,t,true)
      }else if(cue){

        const last=this.correction
        this.correction=''
        if(last==='fast'||last==='shallow'){
          this.say(last==='fast'?'steady':'back',last==='fast'?'对，慢下来了！':'对，这次蹲到位了！',t,true)
        }else if(n===1)this.say('first','第一下，稳住！',t,true)
        else if(progress)this.say(progress==='过半了'?'half':'two',progress+'，稳住节奏！',t,true)
        else if(n===3||n-this.lastBeat>=3)this.say('beat','慢慢下，稳稳起。',t,true)
      }
      const current=this.currentLine()
      if(current && current.at===t){
        this.lastBeat=n
        if(progress && !current.text.includes(progress) && cue!=='shallow' && cue!=='incomplete' && cue!=='unclear')
          current.text=progress+'，'+current.text
      }
    }
    if(!moving&&!newEvent)this.uncertain=false

    return this.line && t-this.line.at<6000?this.line:undefined
  }
  private currentLine(){return this.line}
  private say(clip:string,text:string,t:number,priority=false){
    const key=clip||text
    if(clip==='unclear' && t-(this.said.get(key)??-Infinity)<5000)return
    if(clip==='unclear' && t-this.last<1000)return
    this.said.set(key,t)
    this.last=t
    this.line={clip,text,at:t,priority}
  }
}

