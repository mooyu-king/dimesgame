import {player,ball} from './sprites.mjs'
import {aim,before,position,defenders,clamp} from './play.mjs'
const bg=new Image()
bg.src='/dimesgame-harbor-field.webp'
export function field(canvas){
 const g=canvas.getContext('2d')
 g.scale(2,2);g.imageSmoothingEnabled=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function oval(x,y,a,b,col,stroke=0){
  g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2)
  if(stroke){g.strokeStyle=col;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=col;g.fill()}
 }
 function line(a,b,col,w,dash=[]){
   g.beginPath();g.setLineDash(dash);g.lineWidth=w;g.strokeStyle=col
   g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.setLineDash([])
 }
 function route(p,q,color){
   line(p,q,'#07243999',3.5,[6,4]);line(p,q,color,2,[6,4])
   g.save();g.translate(q.x,q.y);g.rotate(Math.atan2(q.y-p.y,q.x-p.x))
   g.beginPath();g.moveTo(-2,0);g.lineTo(-12,-5);g.lineTo(-10,0);g.lineTo(-12,5);g.fillStyle=color;g.fill();g.restore()
 }
 function tag(x,y,n,t){
   oval(x,y,16+Math.sin(t)*1.6,7,'#ffde753b')
   oval(x,y,14,5,'#ffe07c',1.8)
   const h=y-14-Math.sin(t)*1.2
   oval(x,h,11,11,'#101c32');oval(x,h,10,10,'#ffe17b',1.5)
   g.fillStyle='#ffe490';g.font='bold 14px Arial';g.textAlign='center';g.fillText(String(n),x,h+5)
 }
 function man(x,y,n,team,pose,t,size=1,flip=1,user=false){
   oval(x,y,12*size,3.5*size,'#03213583')
   if(user){oval(x,y,17*size,5*size,'#092e37',3);oval(x,y,17*size,5*size,'#64ffdf',1.8)}
   player(g,x,y,size,n,team,pose,t+n*1.7,flip)
 }
 return (state,clock)=>{
   if(!bg.naturalWidth)return
   g.drawImage(bg,0,0,512,288)
   const {s,p,stage,elapsed,cut,result,rescue}=state
   const t=reduced.matches||state.low?0:clock*.003,run=elapsed*.018
   const ready=stage==='ready',live=stage==='live',done=stage==='result'
   const u=p?(done?1:stage==='invite'||stage==='count'?0:clamp(elapsed/(rescue?1500:900))):0
   const won=done&&result==='td'
   const snap=before(s,live?elapsed*.06:0)
   const wr=p?position(p,u,cut):snap.wr,def=p?defenders(p,u):snap.defense
   const qb={x:256,y:263}
   if(ready||live){
     for(const side of [-1,1]){
       const dest=aim(s,side)
       route(wr,{x:dest.x-side*13,y:dest.y+10},'#ffe692')
       tag(dest.x,dest.y,side<0?1:2,t)
     }
   }
   if(p){
     const target=p.target
     oval(target.x,target.y,14,5,'#ffdc79',1.8)
     if(rescue){
       let last=p.wr
       for(let i=1;i<=30;i++){const pt=position(p,i/30);if(i%2)line(last,pt,'#f7feffab',2);last=pt}
       const pt=position(p,clamp(p.cutAt/90))
       if(cut<0&&!done){oval(pt.x,pt.y,12,6,'#fbe26b44');oval(pt.x,pt.y,12,6,'#ffe47a',2.4)}
     }
     let last=p.wr
     for(let i=1;i<=30;i++){const pt=position(p,u*i/30,cut);line(last,pt,'#77ffe6',2);last=pt}
   }
   const posing=done?'idle':ready?'idle':'run'
   def.forEach((d,i)=>man(d.x,d.y,i?29:24,1,won?'sad':done&&result==='pick'&&p.guard===p.defense[i]?'catch':posing,live||p&&!done?run:t,.94,i?-1:1))
   if(!state.low&&!reduced.matches&&p&&!done&&u>.1&&u<.94){
     for(let j=0;j<4;j++){
       const v=(run*.13+j*.25)%1
       g.fillStyle='rgba(220,255,199,'+(.52*(1-v))+')';g.fillRect(wr.x-p.side*(9+v*13),wr.y+v*6-j%2*4,3-v*2,1.7)
     }
   }
   man(wr.x,wr.y,11,0,won?'catch':done?'sad':posing,live||p?run:t,1.12,p?.side||1,rescue)
   // 进攻线与冲传手互相推挡，留出中央的传球视线。
   for(let d of [-1,1]){
     const motion=ready||done||state.low||reduced.matches?0:Math.sin(run*.68)*1.6
     const x=256+d*125
     man(x+d*19,204+motion,d<0?52:90,1,posing,ready?t:run,1.13,-d)
     man(x,226+motion,d<0?65:72,0,won?'cheer':posing,ready?t:run,1.23,d)
   }
   const pos=won?'cheer':done?'sad':p?(u<.13?'throw':'released'):live?'throw':'idle'
   man(qb.x,qb.y,7,0,pos,t,1.47,p?.side||1,!p)
   if(!p){
     let y=qb.y-53+Math.sin(t)*1.65
     g.fillStyle='#66ffe0';g.beginPath();g.moveTo(250,y-4);g.lineTo(262,y-4);g.lineTo(256,y+2);g.fill()
   }else{
     const path=v=>({x:qb.x+p.side*12+(p.target.x-qb.x-p.side*12)*v,y:qb.y-30+(p.target.y-qb.y+12)*v-67*4*v*(1-v)})
     if(!done||won){
       let last=path(0)
       for(let i=1;i<=40;i++){let pt=path(i*u/40);line(last,pt,'#ffdc73'+(75+i*4).toString(16),1+i/35);last=pt}
       if(!done){oval(last.x,qb.y+(p.target.y-qb.y)*u,5,2,'#1222387a');ball(g,last.x,last.y,13,-u*12)}
     }else if(result!=='pick')ball(g,p.target.x,p.target.y,11,.55)
   }
   if(done){
     if(won&&elapsed<2000&&!reduced.matches&&!state.low)for(let i=1;i<56;i++){
       const v=(elapsed*.00065+i*.005)
       if(v>1.2)continue
       g.fillStyle=['#46ffe3','#ffe374','#ff7676','#f4eeff'][i%4]
       g.fillRect(256+Math.cos(i*9)*v*250,156+v*v*140-Math.sin(v*3.14)*(110+(i*13%155)),2+(i%3),3)
     }
     const tag=won?(rescue?'SAVED!':'TOUCHDOWN!'):result==='time'?'TIME UP':result==='pick'?'INTERCEPTED':result==='out'?'OUT OF BOUNDS':result==='short'?'SHORT':'INCOMPLETE'
     g.save();g.translate(256,178);g.transform(1,0,-.12,1,0,0)
     g.font='26px Impact, Arial Black, sans-serif';g.textAlign='center';g.lineWidth=5
     g.strokeStyle='#06172a';g.strokeText(tag,0,0);g.fillStyle=won?'#ffdc78':'#ffefdd';g.fillText(tag,0,0);g.restore()
   }
 }
}
