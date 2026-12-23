(()=>{
 const video=document.querySelector('.movie video'),cover=document.querySelector('.screen .poster'),play=document.querySelector('#play-overview'),status=document.querySelector('#movie-status'),choices=document.querySelectorAll('[data-quality]');
 const native=video.canPlayType('application/vnd.apple.mpegurl');
 const supported=native||window.Hls?.isSupported();
 let mode=supported&&!navigator.connection?.saveData&&innerWidth>=1000?'uhd':'hd',stream,started=false,revision=0;
 if(!supported)choices[1].hidden=true;
 function reflect(){choices.forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.quality)))}
 function fail(){
   if(mode==='uhd'){mode='hd';reflect();load(video.currentTime||0,visible && !manualPause);status.textContent='Switched to 1080p for playback.'}
   else{manualPause=true;status.textContent='Playback unavailable. Try again.';started=false;cover.hidden=false;play.textContent='Retry video'}
 }
 function load(time,resume){
   const current=++revision;switching=true;
   video.onerror=null;
   if(stream){stream.destroy();stream=null}
   video.pause();
   video.onloadedmetadata=()=>{switching=false;if(time>0)video.currentTime=Math.min(time,video.duration)};
   video.onerror=()=>{if(current===revision)fail()};
   if(mode==='uhd'&&!native){
     stream=new Hls({maxBufferLength:15,maxMaxBufferLength:30,startPosition:time});
     stream.on(Hls.Events.ERROR,(_,e)=>{if(current===revision&&e.fatal)fail()});
     stream.loadSource('video/uhd.m3u8');stream.attachMedia(video)
   }else video.src=mode==='uhd'?'video/uhd.m3u8':'video/hd.mp4';
   if(resume)attempt()
 }
 function attempt(){video.play().catch(e=>{if(e.name==='NotAllowedError')status.textContent='Press play in the video controls.'})}
 function toggle(){
   if(!started){started=true;cover.hidden=true;video.controls=true;load(0,true)}
   else if(video.paused)attempt();else video.pause()
 }
 cover.onclick=play.onclick=toggle;
 video.onplaying=()=>{manualPause=false;play.textContent='Pause video';updateStatus()};
 video.onpause=()=>{if(visible && !switching && !video.ended)manualPause=true;status.textContent='English captions available';play.textContent='Resume video'};
 video.onended=()=>{manualPause=true;play.textContent='Replay video'};
 choices.forEach(b=>b.onclick=()=>{if(mode===b.dataset.quality)return;mode=b.dataset.quality;reflect();if(started)load(video.currentTime,!video.paused)});
 document.querySelectorAll('[data-tour]').forEach(b=>b.addEventListener('click',()=>video.pause()));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let manualPause=false,switching=false,visible=false,inView=false,timer;
 function updateStatus(){
   status.textContent=video.muted?'Playing muted · Use the speaker to unmute':'English captions available'
 }
 video.onvolumechange=()=>{if(!video.paused)updateStatus()};
 function sync(){
   clearTimeout(timer);
   visible=(inView || !!document.fullscreenElement || document.pictureInPictureElement===video) && !document.hidden;
   if(!visible){video.pause();return}
   if(manualPause || video.ended || !video.paused || reduced.matches)return;
   // Let a quick scroll past the player finish before requesting the stream.
   timer=setTimeout(()=>{
     if(!visible || manualPause || !video.paused || video.ended)return;
     if(!started){video.muted=true;toggle()}else attempt()
   },180)
 }
 const observer=new IntersectionObserver(entries=>{
   const ratio=entries.at(-1).intersectionRatio;
   const next=ratio>=(inView ? .45 : .7);
   if(next!==inView){inView=next;sync()}
 },{threshold:[0,.45,.7,1]});
 observer.observe(video);
 document.addEventListener('visibilitychange',sync);
 document.addEventListener('fullscreenchange',sync);
 video.addEventListener('leavepictureinpicture',sync);
 reduced.addEventListener('change',sync);
 reflect()
})();