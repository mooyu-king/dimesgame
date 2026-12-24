import {icon} from './icons.mjs'
/** @param {string} q @returns {any} */
export const $=q=>document.querySelector(q)
export const dialog=$('dialog')
let toastTimer,installEvent
export const log=(event,props={})=>{try{window['plausible']?.(event,{props})}catch{/* 统计不可阻断体验 */}}
export function toast(text){
 const el=$('#notice');(dialog.open?dialog:document.body).appendChild(el)
 $('#notice').textContent=text;$('#notice').classList.add('up');clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('#notice').classList.remove('up'),2600)
}
export const button=(cmd,sym,text,cls='secondary')=>'<button type="button" class="'+cls+'" data-cmd="'+cmd+'">'+icon(sym)+text+'</button>'
export function modal(title,body){
 $('#sheet').innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('#close').focus()
}
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('click',e=>{if(e.target===dialog){const a=dialog.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)dialog.close()}})
const site='https://dimesgame.online/'
export async function copy(text,msg){
 try{await navigator.clipboard.writeText(text);toast(msg);return true}
 catch{
  modal('Copy manually','<p>Select this text and copy it from your browser.</p><textarea readonly></textarea>')
  const box=$('textarea');box.value=text;box.focus();box.select();return false
 }
}
let installed=()=>matchMedia('(display-mode: standalone)').matches||navigator['standalone']
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;log('PWA Install Available')})
window.addEventListener('appinstalled',()=>{log('PWA Installed');installEvent=null;dialog.close();toast('App installed')})
function install(){
 log('PWA Install Click');const native=!!installEvent&&!installed()
 const help=installed()?'You’re already in the app. Copy the site link to open it in another browser.':native?'Add Dimes Game to this device for quick access to the field.':/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'Open in Safari, tap Share, then choose Add to Home Screen.':'Use the install icon in the address bar or choose Install app or Add to Home Screen from your browser menu. If unavailable, bookmark this page.'
 if(!native)log('PWA Install Help')
 modal('Install Dimes Game','<p>'+help+'</p><div class="stack">'+(native?button('prompt','install','Install on this device','primary'):'')+button('siteCopy','copy','Copy site link')+'</div>')
}
document.addEventListener('click',async e=>{
 if(!(e.target instanceof Element))return
 const cmd=e.target.closest('[data-cmd]')?.getAttribute('data-cmd')
 if(cmd==='install')install()
 if(cmd==='siteCopy'&&await copy(site,'Site link copied'))log('PWA Link Copied')
 if(cmd==='prompt'&&installEvent){
  const ev=installEvent;installEvent=null
  try{await ev.prompt();log('PWA Install Result',{choice:(await ev.userChoice).outcome});dialog.close()}catch{install()}
 }
})
if(installed()){log('PWA Page View');try{if(!sessionStorage.dimesApp){log('PWA Session');sessionStorage.dimesApp='1'}}catch{/* 非持久会话 */}}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>log('PWA Service Worker Error')))
