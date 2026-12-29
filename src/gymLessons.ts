// The key is the persistent machine ID from gymBook. Paths refer to gymAnatomy.
export type Lesson = {
  clip:string
  target:string
  location:string
  primary:string[]
  assist:string
  secondary:string[]
  steps:[string,string,string]
  mistake:string
}

export const lessons:Record<string,Lesson>={
  press:{
    clip:'machine-chest-press',target:'胸大肌',location:'胸部正面',primary:['chest'],
    assist:'肱三头肌、三角肌前束',secondary:['triceps','shoulder-front'],
    steps:['脚掌踩稳，背贴靠垫，握把对准胸中部。','呼气向前推，手腕与前臂保持一线。','吸气慢慢收回，手肘回到舒适的起点。'],
    mistake:'推到一半肩膀往耳朵靠？先减轻重量，让肩膀放松下沉。'
  },
  fly:{
    clip:'machine-pec-deck',target:'胸大肌',location:'胸部正面',primary:['chest'],
    assist:'三角肌前束',secondary:['shoulder-front'],
    steps:['背贴紧靠垫，握住两侧把手，肘微弯。','像抱住一棵树一样，把双臂向胸前合拢。','沿弧线缓慢打开，回到肩部舒适的位置。'],
    mistake:'手臂反复伸直又弯曲，会变成推的动作。保持肘部弯曲角度。'
  },
  pulldown:{
    clip:'machine-lat-pulldown-wide',target:'背阔肌',location:'腋下到背部两侧',primary:['lats'],
    assist:'肱二头肌、中下斜方肌',secondary:['biceps','traps-mid','traps-lower'],
    steps:['坐稳并固定大腿，双手握在肩宽以外。','肘向下靠近身体，横杆经过脸前拉向上胸。','控制伸肘，让横杆缓慢升回头顶。'],
    mistake:'不要把横杆拉到颈后，也不要靠身体大幅后仰把杆甩下来。'
  },
  row:{
    clip:'machine-row-chest-supported',target:'背阔肌、菱形肌',location:'背部两侧和肩胛之间',primary:['lats','traps-mid'],
    assist:'肱二头肌、三角肌后束',secondary:['biceps','deltoid-rear'],
    steps:['胸贴支撑垫，双脚踩稳，双手握住把手。','肘向后带，把手靠近躯干，肩胛向中间收。','慢慢伸臂，胸口不要离开支撑垫。'],
    mistake:'如果每次都要后仰才拉得动，减轻一挡，保持胸口贴垫。'
  },
  assist:{
    clip:'machine-assisted-pullup',target:'背阔肌',location:'腋下到背部两侧',primary:['lats'],
    assist:'肱二头肌、中下斜方肌',secondary:['biceps','traps-mid','traps-lower'],
    steps:['按教练示范上机，握稳上方把手，膝盖放稳。','肘朝肋骨两侧拉，把身体向上带。','慢慢伸臂下降，保持膝盖与托垫接触。'],
    mistake:'这是辅助重量，通常数值越大越省力。先确认托垫和踏板的上下机顺序。'
  },
  shoulder:{
    clip:'machine-shoulder-press',target:'三角肌前束、中束',location:'肩膀前侧和外侧',primary:['shoulder-front','shoulder-side'],
    assist:'肱三头肌',secondary:['triceps'],
    steps:['背贴靠垫，手柄在肩部附近，手腕摆正。','呼气沿轨迹向上推，腰背保持稳定。','慢慢屈肘，让把手回到肩部附近。'],
    mistake:'腰背拱起时，先检查座椅位置，再减轻重量。'
  },
  lateral:{
    clip:'lateral',target:'三角肌中束',location:'肩膀外侧',primary:['shoulder-side'],
    assist:'斜方肌上部',secondary:['traps-upper'],
    steps:['双脚踩稳，上臂外侧贴住两边软垫。','用肘带着软垫向两侧抬，接近肩高即可。','保持上臂贴垫，慢慢放回身体两侧。'],
    mistake:'如果脖子紧、双肩上提，先缩小幅度，别靠耸肩抬起软垫。'
  },
  legpress:{
    clip:'machine-leg-press',target:'股四头肌、臀大肌',location:'大腿前侧和臀部',primary:['quads','gluteus-maximus'],
    assist:'腘绳肌、内收肌群',secondary:['hamstrings','adductors'],
    steps:['背臀贴垫，脚掌踩实踏板，膝盖保留微屈。','缓慢屈膝，膝盖朝向脚尖，臀部保持贴垫。','脚掌均匀蹬出，腿接近伸直时停，不要锁膝。'],
    mistake:'如果回落时臀部卷离座垫，就减小回落幅度。先请教练示范安全挡。'
  },
  extension:{
    clip:'machine-leg-extension',target:'股四头肌',location:'大腿前侧',primary:['quads'],
    assist:'',secondary:[],
    steps:['坐稳抓好扶手，滚垫贴小腿前侧、脚踝上方。','大腿贴稳座垫，缓慢伸膝抬起滚垫。','慢慢屈膝，脚踝随滚垫回到起点。'],
    mistake:'如果臀部被带离座垫，检查转轴是否与膝盖对齐，不要猛踢。'
  },
  curl:{
    clip:'machine-seated-leg-curl',target:'腘绳肌',location:'大腿后侧',primary:['hamstrings'],
    assist:'腓肠肌',secondary:['calves-gastroc'],
    steps:['大腿固定，滚垫贴住脚踝上方的小腿后侧。','脚跟向后下方勾，臀部贴稳座垫。','缓慢伸膝，控制滚垫回到起点。'],
    mistake:'别把膝盖抬起来借力。上方压垫应贴合大腿，避免直接压在膝盖上。'
  },
  out:{
    clip:'machine-hip-abduction',target:'臀中肌、臀小肌',location:'臀部外上侧',primary:['gluteus-medius'],
    assist:'臀大肌上部',secondary:['gluteus-maximus'],
    steps:['双脚放好，腿垫贴在大腿外侧。','骨盆保持稳定，双腿同时把垫子向外推开。','抵住回拉力，慢慢让双腿靠近。'],
    mistake:'和内收机的区别在腿垫。练外展时垫子在腿外侧，向外推。'
  },
  in:{
    clip:'machine-hip-adduction',target:'大腿内收肌群',location:'大腿内侧',primary:['adductors'],
    assist:'',secondary:[],
    steps:['腿垫贴大腿内侧，从舒服的开度开始。','双腿向中间夹，保持背部贴垫。','控制双腿慢慢打开，回到起始开度。'],
    mistake:'不要让配重把腿突然拉开。先缩小起始开度，再试一次。'
  },
  thrust:{
    clip:'machine-glute-bridge',target:'臀大肌',location:'臀部后侧',primary:['gluteus-maximus'],
    assist:'腘绳肌',secondary:['hamstrings'],
    steps:['肩背放稳，双脚踩实，确认髋部固定带扣好。','脚掌向下蹬，收紧臀部把髋抬起。','控制髋部落下，脚掌位置保持不变。'],
    mistake:'到顶时不用再挺腰。抬到肩、髋、膝接近一条直线就可以。'
  },
  abs:{
    clip:'machine-crunch',target:'腹直肌',location:'腹部正面',primary:['abs'],
    assist:'腹斜肌',secondary:['obliques'],
    steps:['坐稳，放好双脚，轻握肩上方的把手。','呼气收腹，让下方肋骨向骨盆靠近。','慢慢打开躯干，控制配重回落。'],
    mistake:'手只扶稳把手，别用手臂下拉或用力低头。'
  },
  cable:{
    clip:'cable-pushdown-rope',target:'肱三头肌',location:'上臂后侧',primary:['triceps'],
    assist:'',secondary:[],
    steps:['面对高位滑轮，握住绳头，两肘留在身体两侧。','固定上臂，伸肘把绳子压向大腿两侧。','慢慢屈肘，让绳头升回起点。'],
    mistake:'如果肘一直向前跑，减轻重量，试着只让前臂绕肘转动。'
  }
}

export function phaseAt(id:string,seconds:number) {
  const progress=(seconds%8)*(id==='legpress'?3:2)%8/8
  return progress<.12?0:progress<.55?1:2
}

// Start, end of the first movement, halfway through the return.
export function phaseTime(id:string,index:number){
  return [0,.5,.8][index]*8/(id==='legpress'?3:2)
}

export function lateralFrame(seconds:number){
  return [3,2,1,2][Math.floor(seconds%4)]
}
