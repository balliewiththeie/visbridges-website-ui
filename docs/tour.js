const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q));
const compare=$('#compare');
const viewer=compare.parentElement, views=all('.compare button[data-view]');
function setView(animated){
 viewer.classList.toggle('switching',animated);
 viewer.style.setProperty('--pos',compare.value+'%');
 views.forEach(button=>button.setAttribute('aria-pressed',String(compare.value===button.dataset.view)));
}
compare.oninput=()=>setView(false);
views.forEach(button=>button.onclick=()=>{
 compare.value=button.dataset.view;
 setView(true);
});
setView(false);
const lens=$('.lens'),photos=all('.photos button'),details=$('.details');
let point;
function positionLens(){
 const {b,x,y}=point;
 const rect=details.getBoundingClientRect(),sx=details.offsetWidth/rect.width,sy=details.offsetHeight/rect.height;
 const box=b.getBoundingClientRect(),circle=lens.getBoundingClientRect();
 const px=(box.left+box.width*x-rect.left)*sx,py=(box.top+box.height*y-rect.top)*sy;
 const cx=(circle.left+circle.width/2-rect.left)*sx,cy=(circle.top+circle.height/2-rect.top)*sy;
 const elbow=($('.photos').getBoundingClientRect().right-rect.left)*sx+10;
 const row=(box.bottom-rect.top)*sy+5;
 $('.wire path').setAttribute('d',circle.left>box.right?
   'M'+px+' '+py+' H'+elbow+' V'+cy+' H'+cx:
   'M'+px+' '+py+' V'+row+' H'+(details.clientWidth+8)+' V'+cy+' H'+cx);
 const zoom=Math.max(2.7,lens.clientWidth/b.clientHeight);
 const w=b.clientWidth*zoom,h=b.clientHeight*zoom;
 lens.style.backgroundSize=w+'px '+h+'px';
 const offset=(n,size)=>Math.min(0,Math.max(lens.clientWidth-size,lens.clientWidth/2-n*size));
 lens.style.backgroundPosition=offset(x,w)+'px '+offset(y,h)+'px';
}
function magnify(b,x=.5,y=.5){
 if(point?.b!==b){
   photos.forEach(n=>n.setAttribute('aria-pressed',String(b===n)));
   lens.style.backgroundImage='url('+b.firstElementChild.src+')';
 }
 point={b,x,y};
 b.style.setProperty('--x',x*100+'%');b.style.setProperty('--y',y*100+'%');
 positionLens();
}
photos.forEach(b=>{
 const track=e=>{const r=b.getBoundingClientRect(),limit=v=>Math.max(.02,Math.min(.98,v));magnify(b,limit((e.clientX-r.left)/r.width),limit((e.clientY-r.top)/r.height))};
 b.onpointermove=track;b.onpointerup=track;b.onfocus=()=>magnify(b);b.onpointerenter=track;
});
magnify(photos[1],.5,.58);
new ResizeObserver(positionLens).observe(details);
window.addEventListener('resize',positionLens);
const range=$('#height'),canvas=$('canvas'),ctx=canvas.getContext('2d'),tank=new Image();
const fmt=n=>n.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1});
const cap=12396;
function update(volume){
 const h=+range.value,vol=volume??(h<=7200?h*6158.6/7200:6158.6+(h-7200)*6237.4/7259);
 $('.scale span').hidden=h>13000;$('.scale span+span').hidden=h<1400;
 const y=762-h/14459*454;
 $('#level').textContent=$('#reading').textContent=h.toLocaleString('en-US')+' mm';
 $('#net').textContent=fmt(vol);$('#fill').textContent=(vol/cap*100).toFixed(2)+'%';
 $('#space').textContent=fmt(cap-vol)+' m³';
 range.style.setProperty('touch-action','pan-y');
 $('.level').style.bottom=h/14459*100+'%';$('.bar').style.setProperty('--v',vol/cap*100+'%');
 range.style.setProperty('--v',h/14459*100+'%');range.setAttribute('aria-valuetext',h+' millimetres');
 if(!tank.naturalWidth)return;
 ctx.drawImage(base,0,0);
 // Keep the original LiDAR texture. Tint only the occupied part of the cylindrical shell.
 ctx.save();ctx.beginPath();ctx.rect(301,y,920,762-y);ctx.clip();
 ctx.globalCompositeOperation='color';ctx.fillStyle='#ffab13';ctx.fillRect(301,y,920,762-y);
 ctx.globalCompositeOperation='screen';ctx.fillStyle='#402000';ctx.fillRect(301,y,920,762-y);
 ctx.restore();
}
const base=document.createElement('canvas');base.width=1536;base.height=1024;
tank.onload=()=>{
 const g=base.getContext('2d');g.drawImage(tank,0,0);
 const pixels=g.getImageData(0,0,1536,1024),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
  if(d[i]>d[i+2]+12){const l=Math.min(255,d[i+2]+.15*(d[i]-d[i+2])+11);d[i]=d[i+1]=d[i+2]=l}
 }
 g.putImageData(pixels,0,0);update();startFill();
};
// Draw each set of radial ticks as a single vector path.
const dial=$('.dial'),motion=matchMedia('(prefers-reduced-motion: reduce)');
function ticks(selector,count,inner,outer,skip=()=>false){
 let path='';
 for(let i=0;i<count;i++){
  if(skip(i))continue;
  const angle=2*Math.PI*i/count;
  const at=r=>(r*Math.cos(angle)).toFixed(3)+' '+(r*Math.sin(angle)).toFixed(3);
  path+='M'+at(inner)+'L'+at(outer);
 }
 dial.querySelector(selector).setAttribute('d',path);
}
ticks('.fine',300,676,707);
ticks('.minor',60,505,554,i=>i%5===0);
ticks('.major',12,495,565);
let readyToFill=false,visible=false,started=false,frame=0;
function syncDial(){
 if(visible&&!motion.matches&&!document.hidden)dial.unpauseAnimations();
 else dial.pauseAnimations();
}
function cancelIntro(){
 started=true;
 cancelAnimationFrame(frame);
 frame=0;
}
// Invert the demo calibration curve, keeping full volume precision between mm steps.
function showVolume(volume){
 range.value=Math.round(volume<=6158.6?volume*7200/6158.6:7200+(volume-6158.6)*7259/6237.4);
 update(volume);
}
function startFill(){
 if(started||!readyToFill||!tank.naturalWidth)return;
 started=true;
 if(motion.matches)return showVolume(cap/2);
 let start;
 function fill(now){
  start??=now;
  const t=Math.min(1,(now-start)/1650);
  showVolume(cap/2*t*t*(3-2*t));
  frame=t<1?requestAnimationFrame(fill):0;
 }
 frame=requestAnimationFrame(fill);
}
range.value=0;
range.onpointerdown=cancelIntro;
range.oninput=()=>{cancelIntro();update()};
$('#reset').onclick=()=>{cancelIntro();range.value=7200;update()};
motion.addEventListener('change',()=>{
 syncDial();
 if(motion.matches&&frame){cancelIntro();showVolume(cap/2)}
});
document.addEventListener('visibilitychange',syncDial);
syncDial();
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting;
 syncDial();
},{threshold:0}).observe($('.tank'));
const firstView=new IntersectionObserver(([entry])=>{
 if(entry.intersectionRatio<.35)return;
 firstView.disconnect();
 readyToFill=true;
 startFill();
},{threshold:.35});
firstView.observe($('.sim'));
tank.src='vessel.png';
update();
const files=[['Foundation',2,'Shared'],['Base gap',1,'Private'],['Tank wall',0,'Shared']];
function list(selected=0){
 const rows=$('#rows');rows.replaceChildren();let first;
 files.forEach(([name,id,access],i)=>{
 const title='TANK-001 · '+name+'.jpg';if(!title.toLowerCase().includes($('#search').value.trim().toLowerCase()))return;
 const b=document.createElement('button');b.innerHTML='<img alt="" src="pic'+id+'.png">'+title+'<em>'+access+'</em>';
 b.onclick=()=>{Array.from(rows.children).forEach(n=>n.setAttribute('aria-pressed',String(n===b)));const card=$('.preview');
 card.style.setProperty('--shift',((i-1)*Math.min(42,b.offsetHeight*.6))+'px');
 $('#filepic').src='pic'+id+'.png';$('#filename').textContent=title;$('#access').textContent='Access · '+access};rows.append(b);first??=b
 });
 $('.preview').hidden=!first;if(first)first.click();else rows.textContent='No matching records.'
}
list();
const folder=$('.folder'),preview=$('.preview');
let timer;
function stopPreview(){clearTimeout(timer);introPreview.disconnect()}
const introPreview=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return;
 introPreview.disconnect();
 let i=0;
 function advance(){
   i=(i+1)%3;
   $('#rows').children[i]?.click();
   if(i)timer=setTimeout(advance,230);
 }
 timer=setTimeout(advance,620);
},{threshold:.45});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)introPreview.observe(folder);
['pointerdown','focusin','input'].forEach(type=>folder.addEventListener(type,stopPreview));
folder.addEventListener('click',e=>{if(e.isTrusted)stopPreview()});
$('#search').oninput=()=>list();

const checks=all('#ticket input'),subject=$('#subject'),send=$('#send');
function review(rename=false){
 const names=checks.filter(n=>n.checked).map(n=>n.value);
 if(rename)subject.value=names.length?'TANK-001 · '+names[0]+(names.length>1?' + '+(names.length-1):''):'';
 $('#selected').textContent=names.join(' · ')||'Choose a finding.';$('#summary').textContent=subject.value.trim()||'Name the ticket';
 $('#total').textContent=names.length+' finding'+(names.length===1?'':'s');
 send.disabled=!names.length||!subject.value.trim();
}
checks.forEach(n=>n.onchange=()=>review(true));subject.oninput=()=>review();review();
const receipt=$('#receipt');
let receiptTimer;
function setSending(pending){
 $('#sending').hidden=!pending;
 $('#sent').hidden=pending;
 receipt.setAttribute('aria-labelledby',pending?'sending-label':'confirmation');
}
receipt.addEventListener('close',()=>clearTimeout(receiptTimer));
send.onclick=()=>{
 if(receipt.open)return;
 $('#ticket-title').textContent=subject.value.trim();
 $('#ticket-items').textContent=$('#selected').textContent;
 setSending(true);
 receipt.showModal();
 receiptTimer=setTimeout(()=>{
   if(receipt.open)setSending(false);
 },motion.matches?400:1800);
};
const stops=['#features','#inspection','.tank','#records','#ticket','#subject','#send'],guide=$('#guide');
let index=0;
function go(i){
 if(i===stops.length||i<0){guide.hidden=true;return}
 index=i;guide.hidden=false;$('#prev').disabled=!i;$('#next').textContent=i===6?'Finish':'Next';$('#count').textContent=(i+1)+' / 7';
 const el=$(stops[i]);(i<4?el:el.closest('article')).scrollIntoView({block:i<4?'start':'center'})
}
all('[data-tour]').forEach(n=>n.onclick=()=>go(0));$('#prev').onclick=()=>go(index-1);$('#next').onclick=()=>go(index+1);$('#close').onclick=()=>go(-1);
document.addEventListener('keydown',e=>{if(receipt.open||guide.hidden)return;if(e.key==='Escape')go(-1);if(e.target.matches('input'))return;if(e.key==='ArrowRight')go(index+1);if(e.key==='ArrowLeft'&&index)go(index-1)});
