// 判定与回放共用同一组整数输入，不依赖屏幕帧率。
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
const smooth=n=>clamp(n)**2*(3-2*clamp(n))
const names=['Corner Light','Traffic','Last Inch','Blue Moon','Twin Peaks','Switchback','Rush Hour','Night Shift','Double Cross','Deep Water','Quick Step','Fade Away','No Huddle','Harbor Run','High Tide','Split Second','Snap Back','Blind Side','Last Ferry','North Star','Goal Rush','Late Train','First Light','Red Shift']
const legacy=names.map((name,id)=>({
 id,name,level:id%3, flip:[1,-1,1,-1,-1,1,1,-1][id%8],
 turn:[.83,.50,.69,.56,.44,.73,.63,.51][id%8]-(id%5)*.017,
 delay:[0,.14,.05,.02,.19,.09][id%6],
 spread:id%3===2?151:id%3===1?107:123,
 pace:[.76,1,1][id%3]
}))
// 保留旧场景编号和动作参数，让历史首传与 h1 接力仍可还原。
const reads=[
 ['Beacon',.77,.02,1,118],['Anchor',.64,.08,-1,131],['Gull',.56,.10,1,109],
 ['Fog',.61,.14,-1,119],['Bridge',.52,.04,-1,141],['Wave',.74,.18,1,127],
 ['Pier',.68,.07,1,135],['Jetty',.59,.15,-1,113],['Delta',.79,.11,-1,124],
 ['Ferry',.55,.06,1,136],['Storm',.70,.12,-1,106],['Tide',.65,.01,1,143]
]
const routes=['Drift','Curl','Cross','Slide','Sail','Hook']
const schedule=Array.from({length:72},(_,i)=>{
 const row=Math.floor(i/6),route=i%6,level=i%3
 const [title,breakAt,delay,side,width]=/** @type {[string,number,number,number,number]} */(reads[row])
 return {name:title+' '+routes[route],id:legacy.length+i,level,route,
   flip:side*(route<3?1:-1),turn:breakAt+[.065,-.022,-.086,.031,.016,-.044][route],
   delay:delay+route*.006,spread:width+[0,4,10,-3,-6,7][route],
   depth:108+(row*5+route*3)%9,tilt:((row+route)%2?1:-1)*3,
   pace:[.76,.93,1][level],returnAt:.74+(row%4)*.038,
   bias:((row*7+route*3)%11)-5}
})
export const scenes=[...legacy,...schedule]
export const label=['Rookie','Pro','All-Pro']
export const aim=(s,side)=>({x:256+side*s.spread,y:s.depth?s.depth+s.tilt*side:side*s.flip>0?104:112})
export function before(s,step){
 const t=clamp(step/150),drive=smooth((t-s.delay)/.21)
 const lunge=smooth((t-s.turn)/.19)
 const modern=s.route!==undefined
 const double=s.level===2?smooth((t-(s.returnAt??.84))/.13):0
 const fake=modern&&s.route>=3?smooth(t/.13)*(1-smooth((t-.13)/.16))*.58:0
 const lean=(drive-2*lunge-fake)*s.flip
 const dx=modern?[Math.sin(t*4)*23,Math.sin(t*6)*17,48*t-24,24-44*t,16*Math.sin(t*5),17*Math.sin(t*7)][s.route]:Math.sin(t*4.1)*14
 const wr={x:256+dx*s.flip,y:194-t*29+(modern&&s.route%3===1?10*smooth((t-.54)/.28):0)}
 const defense=[-1,1].map(side=>{
   const tx=aim(s,side).x
   const gap=modern
     ?clamp([59,49,43][s.level]+side*(lean*36+s.bias)-[0,6,12][s.level]*t-32*double,3,99)
     :54-s.level*2+side*lean*38-31*double
   return {x:tx-side*gap,y:152-24*(1-clamp(gap/100)),gap}
 })
 return {wr,defense}
}

// 练习引导只在右侧确实能直接得分的时段进行，回放仍用原有帧号。
export const releaseStep=(s,elapsed,guided=false)=>guided?12+Math.floor(clamp(elapsed/2500)*117):Math.min(149,Math.floor(elapsed*.06))
const goals=[
 ['Quick strike','Beat the first break.',18,54],
 ['Late read','Wait for the turn.',110,148],
 ['Split second','Throw before both corners close.',47,72],
 ['Double move','Let the first fake go.',36,79],
 ['Hang time','Hold through the fake.',74,108],
 ['Needle pass','Look for the second opening.',53,79]
]
export function mission(s){
 if(s.route===undefined)return null
 const [name,hint,from,to]=/** @type {[string,string,number,number]} */(goals[s.route])
 return {name,hint,from,to}
}
export function medal(p){
 const m=mission(p.s)
 return !!m&&p.step>=m.from&&p.step<=m.to&&judge(p)==='td'
}
export const highlight=(p,cut=-1)=>judge(p,cut)==='td'&&(p.room<=35||Math.abs(position(p,1,cut).x-p.target.x)>=5)
export function timing(range,cut){
 if(cut<0)return 'missed'
 if(cut<range[0])return 'early'
 if(cut>range[1])return 'late'
 return 'gold'
}
export function dailyLinkDay(hash,today){
 const match=/^daily-(\d{4}-\d\d-\d\d)$/.exec(hash)
 if(!match||match[1]>today||match[1]<'2026-12-24'||!Number.isFinite(Date.parse(match[1])))return null
 return dayOffset(match[1],0)===match[1]?match[1]:null
}
export function resultCard(day,scene,record){
 const gold=record.win&&medal(throwPass(scene,record.side,record.frame))
 const result=record.win?gold?'Gold throw':'First throw TD':record.saved?'Pass saved':'So close'
 const mark=gold?'🏅':record.win?'🏈':record.saved?'🧤':'⏳'
 const score=record.win||record.saved?'26–24':'20–24'
 const text='Dimes Game · '+day+'\n'+mark+' '+scene.name+' · '+score+' · '+result+'\nCan you beat the defense on your first throw?'
 return {gold,result,score,text}
}
export function throwPass(s,side,step){
 const {wr,defense}=before(s,step),target=aim(s,side)
 const guard=defense[side===1?1:0]
 // 角卫追踪球；防守贴近时，接球手只能绕行，默认路线可能越过落点。
 const closing=31+s.level*2,room=guard.gap-closing
 const extra=clamp((32-room)/13)* (23+Math.round(14*clamp((room-6)/20))+s.level*2)
 const cutAt=90-extra/.68
 return {s,side,step,wr,defense,guard,target,room,extra,cutAt,closing}
}
export function position(p,u,cut=-1){
 const {wr,side,target,extra}=p
 const correction=cut>=0?Math.max(0,u*90-cut)*.68:0
 let x=wr.x+(target.x+side*extra-wr.x)*u-side*correction
 if(p.s.level===1&&extra>0)x-=side*clamp((extra-correction)/13)*extra*.91*u*u
 let y=wr.y+(target.y-wr.y)*u+Math.sin(Math.PI*u)*extra*.42
 if(p.s.level===1&&extra>0)y+=clamp((extra-correction)/13)*18*u*u
 return {x,y}
}
export function defenders(p,u){
 return p.defense.map(d=>d===p.guard?{
    x:d.x+p.side*Math.min(p.closing*u*u,d.gap),
    y:d.y+(p.target.y-d.y)*smooth(u)
 }:{x:d.x+p.side*u*22,y:d.y+u*6})
}
export function judge(p,cut=-1){
 const a=position(p,1,cut),d=defenders(p,1)[p.side===1?1:0]
 const ballDistance=Math.abs(p.target.x-a.x),defDistance=Math.abs(p.target.x-d.x)
 if(p.room<0 || (defDistance<=7 && defDistance<ballDistance))return 'pick'
 if(a.x<=87-(a.y-91)*.54||a.x>=425+(a.y-91)*.54||a.y<=91)return 'out'
 if(ballDistance>8)return cut>=0&&cut<p.cutAt?'early':'late'
 return a.y<=124?'td':'short'
}
export function windowFor(p){
 let from=-1
 for(let t=0;t<=90;t++){
   if(t<90&&judge(p,t)==='td'){if(from<0)from=t}
   else if(from>=0){if(t-from>=18)return [from,t-1];from=-1}
 }
 return null
}
export function opportunity(p){
 return judge(p)!=='td'&&p.room>7&&windowFor(p)!==null
}
export const codeFor=p=>['h1',p.s.id,p.side===1?'r':'l',p.step].join('-')
export function unpack(code){
 const m=/^h1-(0|[1-9]\d?)-([lr])-(0|[1-9]\d{0,2})$/.exec(code)
 if(!m||!scenes[+m[1]]||+m[3]>=150)return null
 const p=throwPass(scenes[+m[1]],m[2]==='r'?1:-1,+m[3])
 return opportunity(p)?p:null
}
// 一些隐私扩展会重写 Intl，失败时仍可按美东现行夏令时规则开局。
let et
try{et=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'})}catch{et=null}
const dayMs=86400000
const weekday=time=>(Math.floor(time/dayMs)+4)%7
export const dayIndex=day=>weekday(Date.parse(day))
// 在 Date 构造器不可用时，保留纯时间戳与 ISO 日期之间的转换。
function utcParts(ms){
 let year=1970+Math.floor(ms/(365.2425*dayMs))
 if(ms<Date.UTC(year,0,1))year--
 else if(ms>=Date.UTC(year+1,0,1))year++
 let month=0
 while(month<11&&ms>=Date.UTC(year,month+1,1))month++
 return [year,month+1,Math.floor((ms-Date.UTC(year,month,1))/dayMs)+1]
}
const isoDay=ms=>utcParts(ms).map(n=>String(n).padStart(2,'0')).join('-')
export function easternFallback(time){
 const [year]=utcParts(time)
 const sunday=(month,n,hour)=>Date.UTC(year,month,n+((7-weekday(Date.UTC(year,month,n)))%7),hour)
 const dst=time>=sunday(2,8,7)&&time<sunday(10,1,6)
 return isoDay(time-(dst?4:5)*3600000)
}
export function dayOf(time=Date.now()){
 try{
   if(!et||et.resolvedOptions().timeZone!=='America/New_York')return easternFallback(time)
   const parts=Object.fromEntries(et.formatToParts(time).map(p=>[p.type,p.value]))
   return [parts.year,parts.month,parts.day].join('-')
 }catch{return easternFallback(time)}
}
export const dayOffset=(day,n)=>isoDay(Date.parse(day)+n*dayMs)
export function nextMidnight(time){
 const day=dayOf(time)
 let a=time,b=a+26*3600000
 while(b-a>400){const t=Math.floor((a+b)/2);if(dayOf(t)===day)a=t;else b=t}
 return b
}
// 相邻两副牌完全不相交；同题最快在相隔一整副牌后出现。
const decks=[schedule.slice(0,36),schedule.slice(36)]
function deckFor(block){
 let seed=(Math.imul(block,2654435761)^0x376d5a91)>>>0
 const shuffle=items=>{
   for(let i=items.length-1;i>0;i--){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0
     const j=Math.floor((seed/4294967296)*(i+1))
     ;[items[i],items[j]]=[items[j],items[i]]
   }
   return items
 }
 const deck=decks[block&1]
 const pools=label.map((_,l)=>shuffle(deck.filter(s=>s.level===l)))
 return Array.from({length:12},(_,i)=>shuffle(pools.map(p=>p[i]))).flat()
}
export function daily(day){
 const serial=Math.floor(Date.parse(day)/dayMs),block=Math.floor(serial/36)
 return deckFor(block)[serial-block*36]
}
export function recordedScene(day,record){
 if(!record)return daily(day)
 if(Number.isInteger(record.scene)&&scenes[record.scene])return scenes[record.scene]
 const n=Math.floor(Date.parse(day)/dayMs)*7+13
 return legacy[(n%24+24)%24]
}
export function nextPractice(last,level,recent,rng=Math.random){
 const pool=scenes.filter(s=>(level===null||s.level===level)&&s.id!==last&&!recent.slice(-30).includes(s.id))
 return pool[Math.floor(rng()*pool.length)]
}
