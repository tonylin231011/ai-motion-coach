export const levels = ['没用过','教练教过','可以独立操作','熟练掌握']
// Plate names vary by manufacturer. Only the first name is displayed on the card.
const plateNames:Record<string,string[]> = {
  press:['Chest Press','推胸器','胸推','坐姿卧推'],
  fly:['Pec Deck','Pectoral Fly','Chest Fly','蝴蝶夹胸','飞鸟'],
  pulldown:['Lat Pulldown','Lat Pull-Down','背阔肌下拉','下拉机'],
  row:['Seated Row','Low Row','划船器','低位划船'],
  assist:['Assisted Pull-Up','Chin Dip','Gravitron','助力引体','引体辅助'],
  shoulder:['Shoulder Press','Overhead Press','推举机','肩推'],
  lateral:['Lateral Raise','飞肩','侧举'],
  legpress:['Leg Press','蹬腿','腿推','倒蹬','腿举'],
  extension:['Leg Extension','踢腿机','腿伸展','伸腿'],
  curl:['Seated Leg Curl','Leg Curl','屈腿','勾腿','弯腿'],
  out:['Hip Abduction','Abductor','大腿外展','开腿'],
  in:['Hip Adduction','Adductor','大腿内收','夹腿'],
  thrust:['Hip Thrust','Glute Drive','臀桥'],
  abs:['Abdominal Crunch','Ab Crunch','腹肌机','练腹'],
  cable:['Cable Crossover','Functional Trainer','绳索','拉力器','双滑轮','钢线'],
}
export const machines = [
 ['press','坐姿推胸机','胸','胸大肌','两支推臂在胸前，背后有靠垫','调座高，让把手对着胸中部，双脚踩稳。','背贴靠垫，向前推，缓慢收回。别耸肩或弹回。'],
 ['fly','蝴蝶机夹胸','胸','胸大肌','左右各有一根可向内合拢的长臂','调好座高和开臂挡位，让手柄与胸同高，起点不拉扯肩。','背靠稳，肘微弯，双臂向胸前合拢，慢慢打开。'],
 ['pulldown','高位下拉','背','背阔肌','头顶宽横杆，座位前有压腿垫','把压腿垫调到贴合大腿，双脚落地，握距略宽于肩。','肘向下拉，横杆移向上胸，再慢慢还原。不要拉到颈后。'],
 ['row','坐姿划船机','背','背阔肌 · 菱形肌','胸前有拉柄，部分机型有胸垫','调座位或胸垫，伸手能握住把手，胸口有支撑。','肘沿身体向后拉，再缓慢伸臂。别靠后仰甩动配重。'],
 ['assist','辅助引体向上机','背','背阔肌 · 肱二头肌','上方有握把，下方有可升降跪垫','让教练演示上下机，确认辅助配重。通常辅助越大，越省力。','按示范站稳或跪稳，肘向下拉起身体，控制下降。离开前稳住踏板。'],
 ['shoulder','坐姿推肩机','肩','三角肌','握把在肩两侧，推臂朝上','调座高使起始把手靠近肩部，背部贴稳。','沿轨迹向上推，慢慢回到起点，避免挺腰借力。'],
 ['lateral','侧平举机','肩','三角肌中束','座椅两侧有托住上臂的软垫','对齐肩部与转轴，按器械图示放好上臂。','两侧同步向外抬，舒适范围内缓慢回落，避免耸肩。'],
 ['legpress','倒蹬机','腿','股四头肌 · 臀大肌','腿举机有大脚踏板和带靠背的座椅','先让教练演示安全挡和解锁。调整靠背，双脚贴稳踏板。','背臀贴垫，双脚推开踏板，膝盖顺脚尖方向。回落到骨盆仍贴稳的位置。'],
 ['extension','腿屈伸机','腿','股四头肌','小腿前侧有横向滚垫','膝关节对准转轴，滚垫放在脚踝上方的小腿前侧。','坐稳，伸膝抬起滚垫，再慢慢放下。不要猛踢。'],
 ['curl','腿弯举机','腿','大腿后侧','坐姿款有大腿压垫和踝后滚垫','坐姿款对齐膝关节和转轴，滚垫贴小腿下端后侧，固定大腿。','臀部贴稳，屈膝把滚垫往后带，慢慢还原。避免抬臀。'],
 ['out','髋外展机','臀','臀中肌','腿垫抵住大腿外侧，双腿向外打开','让腿垫贴住大腿外侧，调到舒适的起始宽度。','稳住骨盆，双腿向外推，慢慢合回。避免晃动上身。'],
 ['in','髋内收机','腿','大腿内收肌群','腿垫抵住大腿内侧，双腿向内合拢','让腿垫贴大腿内侧，从舒适的开度开始。','缓慢合拢双腿，控制打开，别借配重拉大开度。'],
 ['thrust','臀推机','臀','臀大肌','低靠垫、脚踏板和髋部固定带','请教练确认固定带位置和安全扣，肩背靠稳，脚掌踩实。','双脚蹬稳，伸髋抬起，缓慢还原。避免靠腰部后仰顶起。'],
 ['abs','卷腹机','核心','腹直肌','坐姿带胸垫或肩部把手','调座位，按机身图示定位胸垫或肩垫，固定双脚。','呼气时让胸廓靠近骨盆，慢慢展开。避免用手拉脖子。'],
 ['cable','龙门架','综合','绳索下压 · 肱三头肌','两侧配重塔，滑轮高度可调','以绳索下压为例。请教练确认高位滑轮锁定、绳头扣好。','上臂贴近身体，伸肘下压，再缓慢回到起点。别用身体压绳。']
].map(([id,name,area,muscle,look,setup,cue])=>({
  id,name,area,muscle,look,setup,cue,plate:plateNames[id][0]
}))

export type Machine = typeof machines[number]
export function matches(m:Machine,query:string,code=''){
  const normalize=(value:string)=>value.normalize('NFKC').toLowerCase().replace(/[\s-]/g,'')
  const term=normalize(query)
  return [m.name,m.area,m.muscle,m.look,code,...plateNames[m.id]].some(t=>normalize(t).includes(term))
}

export type SetLog = {kg:number; reps:number; at:number}
export type Entry = {
  code:string; seat:string; start:string; notes:string; level:number
  weight:string; reps:string; sets:string; rest:string; logs:SetLog[]; until:number
  editing?:boolean; hasPhoto?:boolean
}
export type Book = Record<string, Entry>
export const blank:Entry={code:'',seat:'',start:'',notes:'',level:0,weight:'',reps:'',sets:'',rest:'60',logs:[],until:0}
export function parseBook(raw:string|null):Book {
  const book:Book=JSON.parse(raw??'{}')
  if(!book||typeof book!=='object'||Array.isArray(book))throw Error('无效档案')
  for(const e of Object.values(book)){
    if(!e||!Array.isArray(e.logs)||!Number.isFinite(e.until)||
      !Number.isInteger(e.level)||!levels[e.level]||
      ![e.code,e.seat,e.start,e.notes,e.weight,e.reps,e.sets,e.rest].every(v=>typeof v==='string')||
      !e.logs.every(s=>s&&Number.isFinite(s.at)&&Number.isFinite(s.kg)&&Number.isInteger(s.reps)))
      throw Error('档案不完整')
  }
  return book
}
export function day(at:number){
  const d=new Date(at)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('/')
}

// Stored newest first. Display each day in the order the sets were performed.
export function workout(e:Entry,at:number){
  const groups=new Map<string,SetLog[]>()
  for(const log of e.logs){
    const date=day(log.at)
    if(!groups.has(date))groups.set(date,[])
    groups.get(date)!.push(log)
  }
  for(const logs of groups.values())logs.reverse()
  const today=day(at)
  const current=groups.get(today)??[]
  const previous=[...groups].find(([date])=>date!==today)?.[1]??[]
  const last=previous[current.length]
  const weight=last&&!e.editing?String(last.kg):e.weight
  const reps=last&&!e.editing?String(last.reps):e.reps
  return {today,groups,current,previous,last,weight,reps}
}

export function validPlan(value:string){
  return value===''||(/^\d+$/.test(value)&&Number(value)>=1&&Number(value)<=99)
}

export function logSet(e:Entry,at:number):Entry {
  const input=workout(e,at)
  const weight=input.weight.replace(/[,，。]/,'.')
  const kg=Number(weight), reps=Number(input.reps), rest=Number(e.rest)
  if(!/^\d+(\.\d{1,2})?$/.test(weight)||kg>2000)throw new RangeError('请填 0–2000 kg 的重量，最多两位小数')
  if(!/^\d+$/.test(input.reps)||reps<1||reps>999)throw new RangeError('本组次数请填 1–999 的整数')
  if(!validPlan(e.sets))throw new RangeError('计划组数可留空，或填 1–99 的整数')
  if(!/^\d+$/.test(e.rest)||rest>3600)throw new RangeError('休息请填 0–3600 秒，填 0 不计时')
  return {...e,weight:String(kg),reps:String(reps),editing:false,
    logs:[{kg,reps,at},...e.logs],until:rest?at+rest*1000:0}
}

export function undoSet(e:Entry,at:number):Entry{
  const [latest,...logs]=e.logs
  if(!latest||day(latest.at)!==day(at))return e
  return {...e,logs,until:0,weight:String(latest.kg),reps:String(latest.reps),editing:true}
}
