// 每名球员的支撑脚为局部原点。头、肩、握球手和双腿独立运动。
const home=['#0b172b','#096278','#04afa4','#16eac7','#9effe8','#f7f6e6','#7e97a9']
const away=['#1b1830','#892337','#da2d43','#ff584b','#ffac79','#fff3db','#94a5b8']
const digits=['75557','26227','71747','71717','55711','74717','74757','71222','75757','75717']
export function shirt(g,n,x,y,s,col){
  const text=String(n)
  g.fillStyle=col
  for(let k=0;k<text.length;k++)for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    if(Number(digits[Number(text[k])][j])&(4>>i))g.fillRect(x+k*4*s+i*s,y+s*j,s,s)
  }
}
export function ball(g,x,y,size,angle){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size/14,size/14)
 for(const [x,y,w,h,c] of [[-5,-4,10,8,'#291834'],[-7,-2,14,4,'#291834'],[-5,-3,10,6,'#9a4629'],[-6,-1,12,2,'#de7840'],[-4,-3,8,2,'#f2a057'],[-4,-2,1,4,'#fff7d8'],[3,-2,1,4,'#fff7d8'],[-2,-1,4,1,'#ffebcf'],[-1,-2,1,3,'#fff'],[1,-2,1,3,'#fff']]){g.fillStyle=c;g.fillRect(x,y,w,h)}
 g.restore()
}
export function player(g,x,y,scale,num,side=0,pose='idle',phase=0,flip=1){
 const p=side?away:home
 const C=(i)=>typeof i==='string'?i:p[i]
 const box=(x,y,w,h,c)=>{g.fillStyle=C(c);g.fillRect(Math.round(x),Math.round(y),w,h)}
 const boots=(d,z)=>{
   const k=pose==='run'?Math.round(Math.sin(phase)*d*4):pose==='leap'||pose==='stretch'?d*4:pose==='cheer'?d*2:0
   z+=Math.round(k*.56)
   const high=Math.max(0,k)
   box(z-2,-10-high,5,10,0);box(z-1,-10-high,3,6,6);box(z-1,-9-high,2,4,5)
   box(z-1,-5-high,3,3,1);box(z-1,-5-high,2,2,3)
   box(z-2+(d<0?-1:0),-3-high,6,3,0);box(z-1,-3-high,3,1,6)
 }
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale*flip,scale)
 const reach=['leap','stretch','catch','cheer'].includes(pose),qb=num===7
 const rise=pose==='run'?Math.abs(Math.round(1.4*Math.cos(phase))):pose==='idle'?Number(Math.sin(phase)>.3):0
 if(pose==='stretch')g.rotate(.48)
 if(pose==='leap')g.rotate(.16)
 if(pose==='sad')g.rotate(-.10)
 if(pose==='released')g.transform(1,0,-.10,1,0,0)
 boots(-1,-4);boots(1,3)
 g.translate(0,-rise+(pose==='sad'?2:0))
 box(-7,-19,14,10,0);box(-6,-18,12,7,1);box(-5,-17,9,6,2)
 box(-8,-19,16,3,0);box(-8,-18,16,2,2)
 box(-6,-11,12,2,0);box(-4,-11,5,1,6)
 for(const d of [-1,1]){
   let h=pose==='stretch'||pose==='leap'?(d===1?11:1):pose==='cheer'?7+Math.round(2*Math.cos(phase*3+d)):reach?6:pose==='throw'&&d===1?8:qb?1:pose==='run'?Math.round(Math.sin(phase)*d*4):0
   const x=(d<0?-10:6)+(pose==='released'&&d===1?4:0)
   if(h>4){box(x+d,-20-h,5,h+7,0);box(x+1+d,-19-h,3,h+5,side?'#bd7248':'#935737')}
   box(x,-18,5,5,0);box(x+1,-18,3,4,3);box(x+1,-16,3,1,5)
   box(x+d,-15-h,5,6,0);box(x+1+d,-15-h,3,5,side?'#c37952':'#a2593a')
   box(x+d,-12-h,5,4,0);box(x+1+d,-12-h,3,3,6);box(x+1+d,-12-h,2,2,5)
   if(reach||h>4){box(x+d,-19-h,5,5,0);box(x+1+d,-18-h,3,3,5)}
 }
 g.save();g.scale(flip,1);shirt(g,num,num>9?-3:-1,-17,1,5);g.restore()
 // 头盔、面罩、反光、双条纹
 const glance=pose==='idle'?Math.round(Math.sin(phase*(qb?.54:.76))*(qb?1.4:1)):0
 g.translate(pose==='run'?1:glance,pose==='sad'?3:0)
 box(-6,-29,12,11,0);box(-8,-27,16,8,0);box(-4,-30,8,1,0)
 box(-7,-26,14,6,1);box(-5,-28,10,8,2);box(-6,-26,11,4,3)
 box(-4,-29,8,3,3);box(-5,-27,4,1,4);box(-6,-26,3,1,5)
 box(-1,-29,2,side?5:10,5)
 box(-6,-21,1,1,4);box(5,-21,2,2,2)
 if(side){
   box(-6,-24,12,5,0);box(-4,-23,8,3,'#8c4831')
   box(-4,-23,3,1,5);box(2,-23,2,1,5);box(-2,-23,1,1,0);box(2,-23,1,1,0)
   box(-6,-21,12,1,6);box(-5,-20,1,2,6);box(4,-20,1,2,6);box(-4,-19,8,1,6)
 }else{
   box(-6,-21,11,2,1);box(-3,-21,6,1,5);box(-7,-24,2,3,4);box(6,-24,1,4,1)
 }
 if(qb&&pose!=='released'&&pose!=='cheer'&&pose!=='sad')ball(g,9,pose==='throw'?-23:-13,10,-.9)
 if(pose==='catch')ball(g,8,-26,11,.5)
 if(pose==='hold')ball(g,8,-14,11,-.8)
 g.restore()
}
