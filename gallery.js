(()=>{
 const motion=matchMedia('(prefers-reduced-motion:no-preference)');
 const cards=document.querySelectorAll('#selected a');
 const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
   e.target.classList.add('seen');observer.unobserve(e.target);
  }
 },{threshold:.08});
 for(const card of cards){
  observer.observe(card);
  card.onpointermove=e=>{
   if(e.pointerType!=='mouse'||!motion.matches)return;
   const b=card.getBoundingClientRect();
   card.style.setProperty('--x',((e.clientX-b.left)/b.width-.5)*24+'deg');
   card.style.setProperty('--y',(.5-(e.clientY-b.top)/b.height)*22+'deg');
  };
  card.onpointerleave=()=>{card.style.removeProperty('--x');card.style.removeProperty('--y')};
 }
})();
