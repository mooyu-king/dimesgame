import {icon} from './icons.mjs'
import {button as b,modal,dialog,log,toast,copy,$} from './ui.mjs'
import {dayOf,dayIndex,dayOffset,nextMidnight,recordedScene,nextPractice,scenes,label,clamp,throwPass,opportunity,windowFor,judge,unpack,codeFor} from './play.mjs'
import {field} from './field.mjs'
const draw=field($('canvas')),key='harbor.v1.'
let memory={},durable=true
function fallback(){
 if(durable){durable=false;toast('This session only. Scores may not be saved.');log('storage_unavailable')}
}

function share(invite){
 pause()
 const p=state.p
 shareUrl=location.origin+'/'+(invite?'#catch-'+codeFor(p):mode==='daily'?'#daily':'')
 shareText=invite?'Can you save my pass in Dimes Game?':mode==='daily'&&dailyRecord()?('Dimes Game · '+recordDay+' · '+(dailyRecord().win?'First throw touchdown!':dailyRecord().saved?'Saved!':'Played')+' · Your turn!'):'Dimes Game · One last play. Can you score?'
 log(invite?'relay_share_intent':'result_share_intent')
 modal(invite?'Send this pass':'Share Dimes Game','<p>'+shareText+'</p>'+(invite?'<p>Your friend can try this exact throw. Their result stays on their device.</p>':'')+'<div class="stack">'+(navigator.share?b('native','share','Share','primary'):'')+b('copy','copy',invite?'Copy challenge':'Copy link')+'</div>')
}
function command(cmd){
 if(cmd==='resume'){paused=false;lastTime=performance.now();log('recovered');refresh();return}
 if(cmd==='pause'){pause();return}
 if(cmd==='stats'){stats();return}
 if(cmd==='clearAsk'){modal('Clear scores?','<p>This removes the daily history and totals in this browser. This cannot be undone.</p><div class="stack">'+b('clear','trash','Clear scores')+b('cancel','prev','Keep scores')+'</div>');return}
 if(cmd==='cancel'){dialog.close();return}
 if(cmd==='clear'){
   if(location.hash)history.replaceState(null,'','/')
   try{for(const k of Object.keys(localStorage))if(k.startsWith(key+'day.')||k===key+'progress'||k===key+'recent')localStorage.removeItem(k)}catch{fallback()}
   progress={plays:0,scores:0,saves:0};memory={};dialog.close();start('warm');return
 }
 if(cmd==='report'){
   pause()
   const summary=['Dimes Game',state.s.name,mode==='daily'?'Daily '+recordDay:mode,state.p?(state.p.side<0?'Left':'Right')+' @ '+state.p.step:'No throw',state.result||state.stage,state.rescue?'Cut '+(state.cut<0?'not made':state.cut):''].filter(Boolean).join(' / ')
   const body=summary+'\nWhat happened?\n\nWhat did you expect?\n'
   modal('Report a play','<p>'+summary+'</p><p>Include the device and what you expected. Review your email before sending it. If your mail app does not open, copy these details to marlonqiu2027@gmail.com.</p><div class="stack"><a class="link" href="mailto:marlonqiu2027@gmail.com?subject=Dimes%20Game%20play&body='+encodeURIComponent(body)+'">'+icon('mail')+'Open email</a>'+b('reportCopy','copy','Copy details')+'</div>')
   $('[data-cmd=reportCopy]').onclick=()=>copy(body,'Play details copied')
   return
 }
 if(cmd==='settings'){
  pause()
  modal('Game settings','<div class="prefs"><label>Slow practice<input id="slow" type="checkbox" '+(pref.slow?'checked':'')+'></label><p>More time to throw and cut. Only affects Practice. Start a new play to switch speed.</p><label>Reduce motion<input id="low" type="checkbox" '+(pref.low?'checked':'')+'></label></div><p>Space to snap or cut. Throw with 1 / 2 or the arrow keys. Press P to pause.</p>'+(!isMatch()?'<h3>Practice difficulty</h3><p>Next play keeps your selection.</p><div class="stack levels">'+[...label,'Mix'].map((l,n)=>b('difficulty-'+n,'target',l)).join('')+'</div>'+b('demo','bolt','Try a rescue'):'<p>Finish the current play to select a difficulty or try a rescue.</p>')+b('report','mail','Report a play'))
  for(const k of ['slow','low'])$('#'+k).onchange=e=>{
    if(k==='slow'&&mode==='practice'&&isMatch()){e.target.checked=pref.slow;toast('Finish this snap first.');return}
    pref[k]=e.target.checked;set('pref',pref);state.low=pref.low;document.body.classList.toggle('still',pref.low);refresh()
  }
  return
 }
 if(cmd.startsWith('difficulty-')){
   const level=Number(cmd.slice(11));practiceLevel=level===3?null:level
   dialog.close();start('practice',pickPractice())
   $('#play').scrollIntoView({block:'start'});return
 }
 if(cmd==='expand'){
   viewExpanded=!viewExpanded;document.body.classList.toggle('expanded',viewExpanded)
   for(const item of document.querySelectorAll('header,footer,aside,#guide,#faq'))item.toggleAttribute('inert',viewExpanded)
   const el=$('[data-cmd=expand]');el.innerHTML=icon(viewExpanded?'shrink':'expand')
   el.title=viewExpanded?'Exit expanded view':'Expand game';el.setAttribute('aria-label',el.title)
   if(!viewExpanded)$('#play').scrollIntoView({block:'start'})
   $('#hands [data-cmd]')?.focus({preventScroll:true})
   return
 }
 if(cmd==='demo'){if(isMatch()){pause();modal('Leave this play?','<p>Start a separate catch challenge or finish this play.</p><div class="stack">'+b('tryCatch','bolt','Try a rescue')+b('cancel','prev','Stay here')+'</div>');return}cmd='tryCatch'}
 if(cmd==='tryCatch'){dialog.close();openPass(codeFor(throwPass(scenes[0],-1,2)));return}
 if(cmd==='copy'){copy(shareText+' '+shareUrl,'Copied to clipboard');return}
 if(cmd==='native'){
   navigator.share({text:shareText,url:shareUrl}).then(()=>dialog.close()).catch(e=>{if(e.name!=='AbortError')toast('Use Copy link instead.')})
   return
 }
 if(cmd==='share'||cmd==='send'){share(cmd==='send');return}
 if(['warm','practice','daily'].includes(cmd)){
   if(isMatch()){
    pause();modal('Leave this play?','<p>Finish your current play or switch modes. A daily pass already thrown stays recorded.</p><div class="stack">'+b('switch-'+cmd,'next','Switch mode')+b('cancel','prev','Stay here')+'</div>');return
   }
   if(cmd===mode&&state.stage==='ready'&&!state.retry)return
   if(location.hash)history.replaceState(null,'','/')
   start(cmd);return
 }
 if(cmd.startsWith('switch-')){dialog.close();start(cmd.slice(7));if(!viewExpanded)$('#play').scrollIntoView({block:'start'});return}
 if(paused||cmd!=='snap'&&performance.now()<lockedUntil)return
 if(cmd==='snap')snap()
 if(cmd==='left'||cmd==='right')pass(cmd==='left'?-1:1)
 if(cmd==='save'||cmd==='again'&&state.rescue){log(state.rescue&&state.stage==='result'?'retry_same_pass':'first_rescue',{mode});save()}
 if(cmd==='cut'&&state.stage==='saving'&&state.cut<0){
   advance(performance.now());if(state.stage!=='saving')return
   state.cut=Math.floor(state.elapsed*.06);log('cut_committed',{mode});refresh()
 }
 if(cmd==='againThrow'||cmd==='again'&&!state.rescue){log('rethrow');start(mode,state.s.id,true)}
 if(cmd==='next'){
   if(location.hash)history.replaceState(null,'','/')
   log('next_distinct_play',{mode});start('practice',pickPractice())
 }
}
function pickPractice(){
 const history=get('recent')
 const recent=Array.isArray(history)?history.filter(Number.isInteger).slice(-30):[]
 const next=nextPractice(state?.s.id,practiceLevel,recent)
 set('recent',[...recent,next.id].slice(-30))
 return next.id
}
function openPass(code){
 const p=unpack(code)
 if(!p){start('practice');log('relay_invalid');modal('Challenge unavailable','<p>This pass is invalid or no longer supported. You can start a practice play instead.</p>'+b('cancel','play','Go to practice'));return}
 mode='relay';paused=false;lockedUntil=0
 state={s:p.s,p,stage:'invite',rescue:true,cut:-1,result:'',elapsed:0,low:pref.low}
 log('relay_ready');refresh();$('#play').scrollIntoView({block:'start'})
}
function jump(){
 const hash=location.hash.slice(1)
 const current=['guide','faq'].includes(hash)?hash:'play'
 for(const link of document.querySelectorAll('header nav a')){
   if(link.getAttribute('href')==='/#'+current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')
 }
 if(hash.startsWith('catch-')){openPass(hash.slice(6));return}
 if(hash==='rescue'){command('demo');return}
 if(['daily','practice','warm'].includes(hash)){command(hash);$('#play').scrollIntoView({block:'start'});return}
 if(hash==='stats'){stats();return}
 if(hash==='faq'||hash==='guide')pause()
}
document.addEventListener('click',e=>{
 if(!(e.target instanceof Element))return
 const btn=e.target.closest('[data-cmd]')
 if(btn){
   command(btn.getAttribute('data-cmd'))
   if(btn.id==='dailyGo'&&!dialog.open)$('#play').scrollIntoView({block:'start'})
   if(!dialog.open&&state.stage==='ready'&&btn.matches('.modes button,#dailyGo,[data-cmd^="difficulty-"],[data-cmd^="switch-"]')){
     $('#hands [data-cmd=snap]')?.focus({preventScroll:true})
   }
   return
 }
 const anchor=e.target.closest('a')
 if(anchor&&anchor.pathname==='/'&&anchor.hash==='#stats'){e.preventDefault();stats()}
 else if(anchor&&anchor.hash===location.hash&&location.hash)jump()
})
$('canvas').addEventListener('click',e=>{
 if(state.stage==='saving'&&state.cut<0){command('cut');return}
 if(state.stage!=='live')return
 const r=$('canvas').getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 const dx=Math.abs(Math.abs(x-.5)-state.s.spread/512)
 if(dx<=Math.max(.087,23/r.width)&&Math.abs(y-.36)<=Math.max(.13,23/r.height))command(x<.5?'left':'right')
})
document.addEventListener('keydown',e=>{
 if(!(e.target instanceof Element)||e.repeat||dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'&&viewExpanded){command('expand');return}
 if((e.code==='KeyP'||e.key==='Escape')&&isMatch()){command(paused?'resume':'pause');return}
 if(paused){if(e.code==='Space'){e.preventDefault();command('resume')}return}
 if(state.stage==='live'&&['1','2','ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();command(e.key==='1'||e.key==='ArrowLeft'?'left':'right');return
 }
 if(e.code==='Space'&&isMatch()&&!e.target.closest('button:not(#hands *),a,input,summary'))e.preventDefault()
 if(e.code==='Space'&&!e.target.closest('summary, input, textarea, a, button:not(#hands *)')&&$('#play').getBoundingClientRect().bottom>100){
   const action=$('#hands [data-cmd=snap], #hands [data-cmd=cut], #hands [data-cmd=save]')
   if(action){e.preventDefault();command(action.dataset.cmd)}
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else tick()})
window.addEventListener('blur',pause)
window.addEventListener('orientationchange',pause)
window.addEventListener('hashchange',jump)
window.addEventListener('storage',()=>{progress=readProgress();stamp()})

function get(k){
 try{const raw=durable?localStorage.getItem(key+k):null;return raw?JSON.parse(raw):memory[k]}catch{fallback();return memory[k]}
}
function set(k,v){
 memory[k]=v
 try{if(durable)localStorage.setItem(key+k,JSON.stringify(v))}catch{fallback()}
}
const pref={slow:false,low:false,...get('pref')}
let progress=readProgress()
function readProgress(){
 const item=get('progress'),num=n=>Number.isSafeInteger(n)&&n>=0?n:0
 const plays=num(item?.plays),scores=Math.min(plays,num(item?.scores))
 return {plays,scores,saves:Math.min(scores,num(item?.saves))}
}
let mode='warm',state,paused=false,lastTime=0,lastFrame=0,lockedUntil=0
let day=dayOf(),midnight=nextMidnight(Date.now()),recordDay=day,practiceLevel=null
let shareText='',shareUrl='',viewExpanded=false
const action=(id,x,title,hot='')=>b(id,x,title+(hot?'<kbd>'+hot+'</kbd>':''),'primary')
function dailyRecord(d=recordDay){
 const score=get('day.'+d)
 if(!score||!Number.isInteger(score.frame)||score.frame<0||score.frame>=150||![-1,1].includes(score.side))return null
 if(score.scene!==undefined&&(!Number.isInteger(score.scene)||!scenes[score.scene]))return null
 return score
}
const canSave=()=>state.p&&opportunity(state.p)
const isMatch=()=>['live','flight','saving','count'].includes(state.stage)
const explain={pick:'The defender reached the ball first.',time:'Release before the clock runs out.',late:'The runner went past the ball.',early:'You cut inside too early.',short:'Caught it just short of the goal line.',out:'The first foot landed out of bounds.',td:'Six points. You won the game!'}
const names={td:'Touchdown!',time:'Out of time',pick:'Intercepted',early:'Cut too soon',late:'Incomplete',out:'Out of bounds',short:'Just short'}
function stamp(){
 const weekDay=(dayIndex(day)+6)%7
 let n=0,html=''
 for(let k=0;k<7;k++){
  const date=dayOffset(day,k-weekDay),p=dailyRecord(date)
  const status=p?.win?'First throw TD':p?.saved?'Saved':p?'Played':'Not played'
  if(p)n++
  html+='<div class="'+(k===weekDay?'today ':'')+(p?'checked':'')+'" title="'+date+' · '+status+'" aria-label="'+date+' '+status+'"><span>'+'MTWTFSS'[k]+'</span><i>'+(p?icon(p.win?'star':p.saved?'save':'check'):'')+'</i></div>'
 }
 $('#week').innerHTML=html;$('#weekly').textContent=n>=4?n+'/7 · All-star':n+'/7 days'
 $('#totals').innerHTML=[['ball','Plays',progress.plays],['trophy','Touchdowns',progress.scores],['save','Passes saved',progress.saves]].map(([ic,txt,num])=>'<div>'+icon(ic)+txt+'<strong>'+num+'</strong></div>').join('')
 $('#dailyGo').innerHTML=(dailyRecord(day)?'Review':'Play daily')+icon('next')
 const [,month,date]=day.split('-').map(Number)
 $('#today').textContent=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dayIndex(day)]+', '+'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[month-1]+' '+date
}
function tick(){
 const now=Date.now()
 if(now>=midnight||now<midnight-93600000){
   day=dayOf(now);midnight=nextMidnight(now);stamp()
   if(!isMatch()&&mode==='daily')start('daily')
 }
 const secs=Math.max(0,Math.floor((midnight-now)/1000))
 $('#remaining').textContent=String(Math.floor(secs/3600)).padStart(2,'0')+':'+String(Math.floor(secs%3600/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0')
 $('#remaining').title='Next daily play at midnight Eastern time'
}
function stats(){
 pause()
 let rows=''
 for(let j=0;j<7;j++){
  const d=dayOffset(day,-j),r=dailyRecord(d)
  rows+='<div><span>'+d+'</span><b>'+(r?.win?'First throw TD':r?.saved?'Saved':r?'Played':'—')+'</b></div>'
 }
 modal('My stats','<p>Daily results · Last seven days</p><div class="history">'+rows+'</div><p>'+progress.plays+' plays · '+progress.scores+' touchdowns · '+progress.saves+' saves. A rescue counts once, even after multiple attempts.</p><p>'+(durable?'Saved in this browser only.':'Session only. Saving is unavailable.')+'</p>'+b('clearAsk','trash','Clear my scores'))
}
function controls(title,note,buttons,more='',badge=''){
 $('#call').textContent=title;$('#note').textContent=note
 $('#level').textContent=badge;$('#level').hidden=!badge
 $('#hands').innerHTML=buttons||'<button disabled class="secondary">'+icon('ball')+(state.stage==='count'?'Get ready':state.cut>=0?'Cut made':'In flight')+'</button>'
 $('#aux').innerHTML=more
 $('#pausePlay').hidden=paused||!isMatch()
 $('#play').dataset.stage=state.stage
 $('#float').innerHTML=paused?'<span>Paused</span>':state.stage==='count'?'<span>Get ready…</span>':''
 $('#score').textContent=state.result==='td'?'26':'20'
 $('#progress').hidden=paused||state.stage!=='live'
 const showMeter=!paused&&state.rescue&&state.range&&['count','saving','result'].includes(state.stage)
 $('#cutMeter').hidden=!showMeter
 if(showMeter){
   const [from,to]=state.range
   $('#cutMeter span').style.left=(from/90)*100+'%'
   $('#cutMeter span').style.width=(to+1-from)/90*100+'%'
   if(state.stage!=='saving')$('#cutMeter i').style.left=(state.stage==='count'?0:state.cut<0?100:100*state.cut/90)+'%'
 }
 $('canvas').style.cursor=state.stage==='live'?'crosshair':state.stage==='saving'?'pointer':'default'
 document.querySelectorAll('.modes button').forEach(x=>x.setAttribute('aria-pressed',String(x.getAttribute('data-cmd')===mode)))
 if(mode==='relay')$('.modes').setAttribute('data-invite','yes');else $('.modes').removeAttribute('data-invite')
}
function refresh(){
 const {s,stage,result,rescue}=state
 if(paused)return controls('Play paused','Resume when you’re ready.',action('resume','play','Resume','Space'))
 const badge=mode==='relay'?'Challenge':label[s.level]+(pref.slow&&mode==='practice'?' · Slow':'')
 if(stage==='ready')controls(s.name,mode==='daily'?state.retry?'Practice only. Daily score stays.':'Your first throw counts today.':mode==='warm'?'Snap, then throw to the open side.':'Read the red defenders. Score six.',action('snap','play','Snap ball','Space'),'',badge)
 if(stage==='live')controls('Pick a target','Throw away from the red jerseys.',action('left','left','Left','1')+action('right','right','Right','2'))
 if(stage==='flight')controls('Pass in the air','Watch the receiver.','')
 if(stage==='count')controls('Save this pass','Cut when the runner reaches the gold ring.','')
 if(stage==='saving')controls( 'Change direction',state.cut<0?'Tap when the marker hits gold.':'Watch the landing.',state.cut<0?action('cut','bolt','Cut now','Space'):'')
 if(stage==='invite')controls('Catch this pass','Cut at the gold ring to rescue this throw.',action('save','play','Start catch','Space'),'',badge)
 if(stage==='result'){
  const win=result==='td',savable=canSave()&&!win
  const title=win&&rescue?'Pass saved!':savable&&!rescue?'One step away':names[result]
  let text=explain[result]
  if(rescue&&!win&&state.cut===-1)text='No cut. Tap when you reach gold.'
  else if(rescue&&!win)text=state.cut<(state.range?.[0]??state.p.cutAt)?'Too early. Wait for gold.':'Too late. Cut sooner.'
  else if(savable)text=(result==='short'?'Caught short. ':result==='out'?'Landed wide. ':'Ran past it. ')+'Change the run to save it.'
  if(result==='pick'&&!rescue){
    const opposite=throwPass(s,-state.p.side,state.p.step)
    text=judge(opposite)==='td'?(state.p.side<0?'Right was open. Try that side.':'Left was open. Try that side.'):'Covered. Change your timing.'
  }
  if(result==='time')text=mode==='daily'&&!state.retry?'No throw. Daily still open.':'Throw before time runs out.'
  const status=mode==='daily'&&result!=='time'?(state.retry?'Practice':win&&rescue?'Daily saved':win?'Daily TD':'Daily played'):''
  const again=b('again','replay',rescue?'Retry cut':'Rethrow')
  const next=mode==='warm'?action('daily','calendar','Play daily'):action('next','next','Next play')
  const extra=(mode==='practice'&&canSave()&&!pref.slow?b('send','share','Send pass'):b('share','share','Share'))+(mode==='relay'||!win&&!savable?'':b('againThrow','replay','New throw'))
  controls(title,text,savable?action('save','bolt',rescue?'Retry cut':'Save pass')+next:result==='time'?action('snap','replay','Try again','Space'):win?next:again+next,result==='time'?'':extra,status)
 }
}
function start(which,idx,practice=false){
 paused=false;lockedUntil=0;lastTime=performance.now();mode=which;recordDay=dayOf()
 const score=which==='daily'?dailyRecord():null
 const s=which==='warm'?scenes[0]:which==='daily'?recordedScene(recordDay,score):scenes[idx??pickPractice()]
 state={s,low:pref.low,p:null,stage:'ready',result:'',elapsed:0,cut:-1,retry:practice,rescue:false,counted:false}
 if(which==='daily'&&!practice){
   if(score){
    state.p=throwPass(s,score.side,score.frame)
    state.cut=score.saved&&Number.isInteger(score.cut)&&score.cut>=0&&score.cut<90?score.cut:-1;state.rescue=state.cut>=0
    state.counted=!!(score.saved||score.win)
    state.stage='result';state.result=judge(state.p,state.cut)
   }
 }
 refresh();stamp()
}
function snap(){
 if(state.stage==='result'&&state.result==='time'){if(performance.now()<lockedUntil)return;start(mode,state.s.id,state.retry)}
 if(state.stage!=='ready')return
 const area=$('.machine').getBoundingClientRect()
 if((area.bottom>innerHeight||area.top<0)&&!viewExpanded)$('.machine').scrollIntoView({block:'center'})
 if(mode==='daily'&&!state.retry&&(dayOf()!==recordDay||dailyRecord())){start('daily');return}
 state.stage='live';state.elapsed=0;lastTime=performance.now()
 lockedUntil=lastTime+135;log('snap_started',{mode});refresh()
}
function commit(p,save=false){
 const current=dailyRecord()
 if(save){
  if(!current||current.side!==p.side||current.frame!==p.step||current.saved||current.win||recordedScene(recordDay,current).id!==p.s.id)return false
  set('day.'+recordDay,{...current,scene:p.s.id,saved:true,cut:state.cut})
 }else if(current){state.retry=true}
 else set('day.'+recordDay,{scene:p.s.id,side:p.side,frame:p.step,win:judge(p)==='td',saved:false})
 return true
}
function pass(side){
 if(state.stage!=='live'||paused)return
 advance(performance.now())
 if(state.stage!=='live')return
 const p=throwPass(state.s,side,Math.floor(state.elapsed*.06))
 state.p=p;state.stage='flight';state.elapsed=0
 if(mode==='daily'&&!state.retry)commit(p)
 // 出手即计入统计，飞行期间关闭页面也不会丢失首传。
 progress=readProgress();progress.plays++
 if(judge(p)==='td'){progress.scores++;state.counted=true}
 set('progress',progress)
 log('pass_committed',{mode});refresh()
}
function finish(code){
 state.result=code;state.stage='result';state.elapsed=0;lockedUntil=performance.now()+225
 if(code!=='time'){
   progress=readProgress()
   if(mode==='relay'&&!state.attempted)progress.plays++
   state.attempted=true
   if(!state.counted&&code==='td'&&(!state.rescue||mode!=='daily'||state.retry||commit(state.p,true))){
    state.counted=true;progress.scores++
    if(state.rescue){
      progress.saves++
    }
   }
   set('progress',progress)
 }
 log(state.rescue?'save_resolved':'play_resolved',{mode,result:code})
 if(mode==='relay')log('relay_result',{result:code})
 if(canSave()&&!state.rescue)log('save_offered',{mode})
 stamp();refresh()
}
function save(){
 if(!canSave()||!['invite','result'].includes(state.stage)||state.result==='td')return
 state.range=windowFor(state.p);state.rescue=true;state.stage='count';state.cut=-1;state.result='';state.elapsed=0;lastTime=performance.now();refresh()
}
function pause(){
 if(!isMatch()||paused)return
 paused=true;log('play_interrupted');refresh()
}
function advance(now){
 const diff=Math.max(0,now-lastTime);lastTime=Math.max(now,lastTime)
 if(paused)return
 let st=state.stage
 const pace=mode==='practice'&&pref.slow?.55:1
 if(st==='live'){
   state.elapsed+=diff*pace*(mode==='warm'?.56:state.s.pace)
   if(state.elapsed>=2500)finish('time')
 }else if(st==='count'){
   state.elapsed+=diff
   if(state.elapsed>=750){state.stage='saving';state.elapsed=(state.elapsed-750)*pace;refresh()}
 }else if(st==='flight'||st==='saving'){
   state.elapsed+=diff*pace
   if(state.elapsed>=(state.rescue?1500:900))finish(judge(state.p,state.cut))
 }else state.elapsed+=diff
}
function animate(now){
 advance(now)
 if(!paused||lastFrame===0){
   if(!visible&&!isMatch()){requestAnimationFrame(animate);return}
   const moving=isMatch()||state.stage==='result'&&state.result==='td'&&state.elapsed<1900
   if(moving||now-lastFrame>48){
    draw(state,now);lastFrame=now
    const t=state.stage==='live'?2500-state.elapsed:state.stage==='saving'?1500-state.elapsed:state.stage==='ready'?2500:0
    const clock='0:0'+Math.max(0,Math.ceil(t/1000))
    if($('#time').textContent!==clock)$('#time').textContent=clock
    if(state.stage==='live')$('#progress').style.transform='scaleX('+clamp(t/2500)+')'
    if(state.stage==='saving')$('#cutMeter i').style.left=100*(state.cut<0?clamp(state.elapsed/1500):state.cut/90)+'%'
   }
 }
 requestAnimationFrame(animate)
}
document.body.classList.toggle('still',pref.low)
let visible=true
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe($('canvas'))
start(dailyRecord()||progress.plays?'daily':'warm');tick();setInterval(tick,1000);jump()
requestAnimationFrame(animate);log('field_ready',{mode})
