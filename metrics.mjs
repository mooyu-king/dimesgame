// 只记录动作的固定分类，不存玩家 ID、不采集键位、分享正文或邮件。
const allowed=new Set(['mode','level','input','result','entry','speed','route','attempt','kind','source','choice','timing','after','outcome','award','step','visit','channel','action','stage'])
export function properties(props){
 const clean={release:'1.3'}
 for(const [k,v] of Object.entries(props)){
  if(allowed.has(k)&&typeof v==='string'&&/^[a-z0-9_-]{1,32}$/i.test(v))clean[k]=v
 }
 return clean
}
export function log(event,props={}){
 try{
  const data=properties(props)
  if(location.hostname!=='dimesgame.online'){
   if(['127.0.0.1','localhost'].includes(location.hostname))window.dispatchEvent(new CustomEvent('dimes:qa',{detail:{event,props:data}}))
   return
  }
  const w=window
  if(!w['plausible']){
   const pending=(...args)=>{if(pending.q.length<64)pending.q.push(args)}
   pending.q=[]
   w['plausible']=pending
  }
  w['plausible'](event,{props:data,callback:reply=>{
    window.dispatchEvent(new CustomEvent('dimes:response',{detail:{event,status:reply?.status||0}}))
  }})
 }catch{/* 分析故障不能影响手感或计分 */}
}
// 用同一个页面中实际发生的下一次动作判断复玩，切换模式或开弹窗本身都不算。
export function session(send=log){
 let introAt=null,loss=false,throws=0,firstSnap=false
 return {
  ready(props,novice,now){
   send('field_ready',props)
   if(novice){introAt=now;send('intro_ready',props)}
  },
  snap(props){
   send('snap_started',{...props,after:loss?'loss':firstSnap?'another':'start'})
   firstSnap=true;loss=false
  },
  pass(props,now){
   throws++
   send('pass_committed',{...props,step:throws===1?'first':throws===2?'second':'more'})
   if(introAt!==null){
    const delta=now-introAt
    send('intro_throw',{...props,speed:delta<=10000?'within10':delta<=30000?'within30':'over30'})
    introAt=null
   }
  },
  rescue(props,retry){
   send(retry?'retry_same_pass':'first_rescue',{...props,after:loss?'loss':'open'})
   loss=false
  },
  end(props,rescue){
   loss=props.result!=='td'
   send(rescue?'save_resolved':'play_resolved',props)
  }
 }
}
