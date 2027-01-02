const mayo='https://www.mayoclinic.org/healthy-lifestyle/fitness/'
const cdc='https://www.cdc.gov/physical-activity-basics/'
const pull=mayo+'multimedia/lat-pull-down/vid-20084683'
const weights=mayo+'in-depth/weight-training/art-20045842'
export const issues=[
 {id:'pull',title:'一根横杆，怎么练到背？',tag:'力量入门',lead:'坐上高位下拉机，最先酸的却是手臂。把视线从横杆移到手肘，看看一次下拉里，谁在做什么。',sections:[
 {id:'lat',area:'人体',node:'背阔肌',heading:'手臂也累，背就没练到吗？',body:'先看图里腋下向腰部展开的红色区域。背阔肌像两把扇子，连着躯干和上臂。做高位下拉时，上臂从头顶两侧移向身体，背阔肌就参与了这段路程。',detail:'再看手肘。下拉时肘关节也在弯曲，肱二头肌等屈肘肌会一起工作。所以手臂有用力感很正常。单靠哪里先酸，很难判断哪块肌肉承担了多少负荷。',tryIt:'暂停动画，用手指沿着示范者的上臂画一遍轨迹。只盯着横杆时，你可能漏掉了这段移动。',source:pull},
 {id:'seat',area:'器械',node:'压腿垫',heading:'先把自己固定好',body:'把高位下拉机想成一场拔河。你向下拉杆，绳索也在向上拉你。座位前方的横垫能帮助大腿稳住，让身体留在座椅上。',detail:'坐下时让双脚有支撑，把压垫调到贴合大腿的位置。不同品牌的插销和刻度各不相同，换了机器，先重新试坐。第一次使用请教练示范如何锁定。',tryIt:'在器械图鉴的「私教笔记」里记下机器编号和垫子挡位。下次先按这个位置试坐，再决定是否微调。',source:'https://legionathletics.com/lat-pulldown/'},
 {id:'range',area:'训练',node:'动作幅度',heading:'横杆离胸口还有几厘米',body:'想象最后一次下拉。肘已经很难再往后走，杆还差一点才碰到胸口。你会为了这点距离把身体猛地往后倒吗？',detail:'横杆朝胸前移动，但未必需要碰到胸口。当手肘已无法自然地继续向后，停下来，控制横杆往上走。路径保持在脸前，避免绕到颈后。',tryIt:'请教练从侧面看一遍。最后那几厘米，是上臂还在移动，还是整个身体在往后挪？',source:pull},
 {id:'pain',area:'运动医学',node:'疼痛信号',heading:'什么时候该放下横杆？',body:'一组还剩两次，肩膀突然疼了。训练计划上的数字很具体，身体传来的信号却容易被忽略。这时候，先安全放回配重，停止引起疼痛的动作。',detail:'疼痛出现的位置和时机是有用的线索，却不足以判断受伤原因。如果疼痛持续或反复出现，请咨询医疗专业人员。',tryIt:'记下是哪一侧、下拉还是回程、从第几次开始。描述你实际感受到的情况，别急着给它起一个病名。',source:weights}
 ]},
 {id:'week',title:'一周的 150 分钟',tag:'日常体能',lead:'从地铁口到家，快走十分钟。这一小段路，和周末的一小时运动能放进同一本账吗？',sections:[
 {id:'talk',area:'体能',node:'谈话测试',heading:'快到什么程度，才算快走？',body:'和朋友走同一段坡路，你还在谈昨晚的电影，对方却要每说几个字就换一口气。速度相同，两个人感受到的强度可以很不一样。',detail:'给有氧活动做个粗略判断。能说话、唱歌却有些吃力，通常接近中等强度。如果每说几个字就得停下来换气，往往已是较高强度。这个方法用来估计有氧运动强度，不用于决定器械重量。',tryIt:'下次走平路和缓坡时，各试着说一句完整的话，留意哪一段呼吸变得明显。',source:cdc+'measuring/index.html'},
 {id:'minutes',area:'健康',node:'活动总量',heading:'把一段路拆成十次走',body:'一般成年人每周可把至少 150 分钟中等强度有氧活动作为目标，也可以做 75 分钟高强度活动，或将两者等效组合。另安排每周至少两天覆盖主要肌群的力量训练。',detail:'试着算一算。工作日每天两趟快走，每趟 10 分钟，五天就是 100 分钟。周末再走两次，每次 25 分钟，合计正好 150 分钟。这里假设快走都达到了中等强度。',tryIt:'翻开日历，圈出一段原本就要走的路。如果你刚开始活动，可以先从短时间做起，逐渐增加。',source:cdc+'guidelines/adults.html'},
 {id:'food',area:'营养',node:'蛋白质来源',heading:'晚餐里，哪一口提供蛋白质？',body:'结束快走，桌上有一碗饭、一盘青菜和一份家常豆腐。很多人找蛋白质时先找肉，其实豆腐也提供蛋白质。',detail:'把两份家常饭摆在一起看。一份是米饭、青菜和鱼，另一份是杂粮饭、西兰花和豆腐。鱼来自动物，大豆来自植物。两份都能提供蛋白质，实际含量还要看食材和分量。',tryIt:'下一顿饭，先找出主要蛋白质来源，再看看有没有蔬果和主食。把视线从单一营养素移回整顿饭。',source:'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'}
 ]}
]
export const topics=issues.flatMap((issue,i)=>issue.sections.map((s,j)=>({...s,i,j})))
export const links=[
 ['lat','seat','肌肉如何发力，和器械怎样稳定身体有关。'],
 ['seat','range','先坐稳，再观察手肘能自然走多远。'],
 ['range','pain','出现疼痛时，先停止动作，不追求更大幅度。'],
 ['range','minutes','一次动作看幅度，一周计划还要看总量。'],
 ['minutes','talk','统计中等强度分钟数前，先判断强度。'],
 ['minutes','food','把一周的活动安排，放回每天的饮食和生活。']
]
export function readLights(raw:string|null):string[]{
 const ids=JSON.parse(raw??'[]')
 if(!Array.isArray(ids)||!ids.every(x=>typeof x==='string'))throw Error()
 return [...new Set<string>(ids)]
}
