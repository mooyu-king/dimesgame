// 判定与回放共用同一组整数输入，不依赖屏幕帧率。
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
const smooth=n=>clamp(n)**2*(3-2*clamp(n))
const names=['Corner Light','Traffic','Last Inch','Blue Moon','Twin Peaks','Switchback','Rush Hour','Night Shift','Double Cross','Deep Water','Quick Step','Fade Away','No Huddle','Harbor Run','High Tide','Split Second','Snap Back','Blind Side','Last Ferry','North Star','Goal Rush','Late Train','First Light','Red Shift']
export const scenes=names.map((name,id)=>({
 id,name,level:id%3, flip:[1,-1,1,-1,-1,1,1,-1][id%8],
 turn:[.83,.50,.69,.56,.44,.73,.63,.51][id%8]-(id%5)*.017,
 delay:[0,.14,.05,.02,.19,.09][id%6],
 spread:id%3===2?151:id%3===1?107:123,
 pace:[.76,1,1][id%3]
}))
export const label=['Rookie','Pro','All-Pro']
export const aim=(s,side)=>({x:256+side*s.spread,y:side*s.flip>0?104:112})
export function before(s,step){
 const t=clamp(step/150),drive=smooth((t-s.delay)/.21)
 const lunge=smooth((t-s.turn)/.19)
 const double=s.level===2?smooth((t-.84)/.13):0
 const lean=(drive-2*lunge)*s.flip
 const wr={x:256+Math.sin(t*4.1)*14*s.flip,y:194-t*29}
 const defense=[-1,1].map(side=>{
   const tx=aim(s,side).x
   const gap=54-s.level*2+side*lean*38-31*double
   return {x:tx-side*gap,y:152-24*(1-clamp(gap/100)),gap}
 })
 return {wr,defense}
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
export const daily=day=>scenes[((Math.floor(Date.parse(day)/864e5)*7+13)%scenes.length+scenes.length)%scenes.length]
