(()=>{
 const canvas=document.querySelector('#flight');
 if(!canvas)return;
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const hero=canvas.parentNode,toggle=document.querySelector('#pause-flight');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let w,h,visible=true,paused=false,frame,last=0,time=0,mx=0,my=0,dx=0,dy=0;
 const {sin,cos}=Math;
 function resize(){
  w=hero.clientWidth;h=hero.clientHeight;
  const d=Math.min(devicePixelRatio,w<=760?1.25:1.65);
  canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);
  draw();
 }
 // A folded paper crane. Rotate the two creased wings around the spine.
 function crane(x,y,size,yaw,pitch,bank,beat){
  const faces=[];
  function vertex([a,b,c]){
   const u=b*cos(bank)-c*sin(bank),v=b*sin(bank)+c*cos(bank);
   const X=a*cos(yaw)+v*sin(yaw),Z=v*cos(yaw)-a*sin(yaw);
   const scale=size*6/(6-Z);
   return [x+scale*(X*cos(pitch)-u*sin(pitch)),y+scale*(u*cos(pitch)+X*sin(pitch)),Z];
  }
  function face(color,...points){
   const pts=points.map(vertex);
   faces.push({color,pts,z:pts.reduce((s,p)=>s+p[2],0)/pts.length});
  }
  const head=[1,-.73,0],tip=[1.39,-.42,0],chin=[1.06,-.48,0],tail=[-1.55,-.85,0],belly=[-.05,.33,0],chest=[.47,.02,0],back=[-.53,-.04,0],peak=[0,-.3,0];
  face('#9b2718',head,chin,tip);
  face('#ff7141',chest,head,chin);
  face('#c63920',head,chest,belly);
  face('#e44623',tail,back,belly);
  for(const side of [-1,1]){
   const joint=[-.08,.04,.25*side],wing=[-.62,-1.93*sin(beat),1.93*cos(beat)*side],fold=[-.52,-.29*sin(beat),.57*cos(beat)*side];
   face('#ff9254',peak,chest,joint);
   face('#ac2c17',back,peak,joint);
   face('#b92e19',joint,belly,chest);
   face('#ee5029',back,joint,belly);
   face(side>0?'#ff6638':'#bc321b',wing,chest,joint);
   face(side>0?'#e23d1d':'#f55730',wing,joint,fold);
   face('#a72717',fold,joint,back);
   face('#ff8550',wing,fold,[-.87,-.13,.17*side]);
  }
  faces.sort((a,b)=>a.z-b.z);
  for(const {pts,color} of faces){
   ctx.beginPath();for(const [x,y] of pts)ctx.lineTo(x,y);ctx.closePath();
   ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=.55;ctx.fill();ctx.stroke();
  }
 }
 function draw(){
  ctx.clearRect(0,0,w,h);
  if(reduce.matches)return;
  const mobile=w<=760,portrait=w/h<=1.3,t=time;
  const start=Math.pow(Math.max(0,1-t/2.1),3);
  const s=mobile?w*.047:Math.min(w*.036,h*.068);
  const base=mobile?h-w*.52:portrait?h-w*.245:h*.54;
  const x=w*((mobile?.39:.635)+.047*sin(.68*t)+.033*dx-.38*start);
  const y=base+s*(.51*sin(1.34*t)+.44*dy-4*start)-scrollY*.21;
  crane(x,y,s*(1+start*1.9+.09*cos(t)),.56+.22*sin(t*.83)+dx*.46,-.12+.12*cos(t),.22+.15*cos(t*.88)+dy*.2,.52+.39*sin(t*2.65));
 }
 function tick(now){
  if(now-last>=1000/(w<=760?30:50)-1){
   time+=Math.min(.05,(now-last)/1000);last=now;
   dx+=(mx-dx)*.08;dy+=(my-dy)*.08;draw();
  }
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);last=performance.now();toggle.hidden=reduce.matches;
  if(visible&&!document.hidden&&!paused&&!reduce.matches)frame=requestAnimationFrame(tick);
  else draw();
 }
 hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/w-.5;my=e.clientY/h-.5}},{passive:true});
 hero.addEventListener('pointerleave',()=>{mx=my=0});
 toggle.onclick=()=>{paused=!paused;toggle.setAttribute('aria-label',paused?'Play animation':'Pause animation');toggle.innerHTML=paused?'&#9654;':'Ⅱ';sync()};
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(hero);else addEventListener('resize',resize,{passive:true});
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero);
 document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
 resize();sync();
})();
