(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 if(reduced.matches || !('IntersectionObserver' in window) || !Element.prototype.animate)return;
 const groups=[
   '.opening header > *, .copy > small, h1, .copy p, .actions > *, .copy aside, .assets > *',
   '.wrap > small, .intro > *, .split > div:not(.movie,.folder) > *, .cta .wrap > *, footer > *',
   '.movie, .quality, .cube, .three h3, .three article > p, .compare, .compare + .legend',
   '.report, .photos button, .note, .lens, .sim, .volume, .values > *, .metrics label, #height',
   '.folder, .preview, .snippet, .snippet > *'
 ];
 const cards=document.querySelectorAll('.cubes article');
 const reveal=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){
     reveal.unobserve(entry.target);
     if(!reduced.matches)entry.target.animate([{opacity:0},{opacity:1}],{
       delay:matchMedia('(max-width:830px)').matches?0:Array.from(cards).indexOf(entry.target)*350,
       duration:650,fill:'backwards',easing:'ease-out'
     });
   }
 },{threshold:0.08});
 cards.forEach(card=>reveal.observe(card));
 const targets=document.querySelectorAll(groups.join(','));
 const observer=new IntersectionObserver(entries=>{
   let step=0;
   for(const entry of entries){
     if(!entry.isIntersecting)continue;
     const e=entry.target;observer.unobserve(e);
     if(reduced.matches)continue;
     const delay=Math.min(step++*48,320);
     const keyframes=e.matches('.movie,.compare,.sim,.report,.folder,.snippet,.preview,.cube')
       ?[{opacity:0,translate:'0 22px',scale:'.982'},{opacity:1,translate:'0 0',scale:'1'}]
       :[{opacity:0,translate:'0 13px'},{opacity:1,translate:'0 0'}];
     e.animate(keyframes,{duration:560,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'})
   }
 },{rootMargin:'0px 0px -3% 0px',threshold:0});
 targets.forEach(e=>{if(!e.closest('.cubes,.report')||e.matches('.report'))observer.observe(e)});
})();
// A short wheel notch can otherwise snap straight back to its starting point.
// Allow ordinary scrolling until the end of any taller panel.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const panels=Array.from(document.querySelectorAll('.opening,main>section,.closing'));
 let gesture;
 window.addEventListener('touchstart',event=>{
   gesture=null;
   if(document.querySelector("dialog[open]")||event.touches.length!==1||reduced.matches||event.target.closest('input,video')||document.fullscreenElement)return;
   const {clientX:x,clientY:y}=event.touches[0];
   const i=panels.findIndex(n=>n.contains(event.target));
   if(i<0)return;
   const rect=panels[i].getBoundingClientRect();
   gesture={x,y,i,top:rect.top>=-16,bottom:rect.bottom<=document.documentElement.clientHeight+16};
 },{passive:true});
 window.addEventListener('touchmove',event=>{
   if(!gesture||event.touches.length!==1)return;
   const g=gesture,dy=g.y-event.touches[0].clientY;
   if(Math.abs(dy)<7)return;
   if(Math.abs(dy)<Math.abs(g.x-event.touches[0].clientX)){gesture=null;return}
   const dir=dy>0?1:-1;
   if(!panels[g.i+dir] || !(dir===1?g.bottom:g.top)){gesture=null;return}
   if(event.cancelable)event.preventDefault();
   g.dir=Math.abs(dy)>42?dir:0
 },{passive:false});
 window.addEventListener('touchend',()=>{
   if(gesture?.dir)panels[gesture.i+gesture.dir].scrollIntoView({behavior:'smooth',block:gesture.dir===1?'start':'end'});
   gesture=null
 },{passive:true});
 window.addEventListener('touchcancel',()=>gesture=null,{passive:true});
 let last=0,lockedUntil=0,total=0,direction=0;
 window.addEventListener('wheel',event=>{
   if(document.querySelector("dialog[open]")||reduced.matches||event.ctrlKey||event.metaKey||event.shiftKey||event.defaultPrevented||document.fullscreenElement||Math.abs(event.deltaY)<=Math.abs(event.deltaX))return;
   const now=performance.now(),sign=Math.sign(event.deltaY),gap=now-last;
   last=now;
   if(now<lockedUntil || (lockedUntil && gap<100 && sign===direction && Math.abs(event.deltaY)<36)){
     event.preventDefault();return
   }
   lockedUntil=0;
   const height=document.documentElement.clientHeight;
   const index=panels.findIndex(panel=>{
     const box=panel.getBoundingClientRect();
     return box.top<=height/2 && box.bottom>height/2
   });
   if(index<0||!panels[index+sign])return;
   const box=panels[index].getBoundingClientRect();
   if(sign>0?box.bottom>height+16:box.top< -16){total=0;return}
   event.preventDefault();
   if(gap>180||direction!==sign)total=0;
   direction=sign;
   total+=Math.abs(event.deltaY)*(event.deltaMode===1?16:event.deltaMode===2?height:1);
   if(total<12)return;
   total=0;lockedUntil=now+540;
   panels[index+sign].scrollIntoView({behavior:'smooth',block:sign===1?'start':'end'})
 },{passive:false})
})();