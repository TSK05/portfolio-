(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const pages={'/home.html':'Home','/':'Home','/index.html':'Home','/work.html':'Work','/about.html':'About','/contact.html':'Contact','/motion/':'Redline','/projects/focusflow/index.html':'FocusFlow'};
 const key='ink-passage';
 let busy=false,curtain;
 const clear=()=>{curtain?.remove();busy=false};
 function screen(title,enter){
  curtain=document.createElement('div');
  curtain.className='passage '+(enter?'open':'close');
  curtain.setAttribute('aria-hidden','true');
  for(let i=0;i<6;i++){
   const panel=document.createElement('i');
   panel.style.setProperty('--delay',i*28+'ms');
   curtain.append(panel);
  }
  const caption=document.createElement('b');
  caption.textContent=title;
  curtain.append(caption);
  document.body.append(curtain);
 }
 try{
  const saved=JSON.parse(sessionStorage.getItem(key));
  sessionStorage.removeItem(key);
  if(saved&&saved.path===location.pathname&&Date.now()-saved.at<8000&&!reduce.matches){
   screen(pages[saved.path],true);
   const entry=curtain;setTimeout(()=>entry.remove(),740);
  }
 }catch{}
 addEventListener('pageshow',e=>{if(e.persisted)clear()});
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');
  if(!a||a.target||a.hasAttribute('download')||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||reduce.matches)return;
  const url=new URL(a.href);
  if(url.origin!==location.origin||url.pathname===location.pathname||!Object.hasOwn(pages,url.pathname))return;
  if(busy){e.preventDefault();return}
  try{sessionStorage.setItem(key,JSON.stringify({path:url.pathname,at:Date.now()}))}catch{return}
  e.preventDefault();
  curtain?.remove();busy=true;
  screen(pages[url.pathname],false);
  setTimeout(()=>{location.assign(url.href);setTimeout(clear,2500)},530);
 });
})();
