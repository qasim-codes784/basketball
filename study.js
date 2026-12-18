// The bundled clip is indexed from frame zero at 60 fps.
(()=>{
const el=id=>document.getElementById(id),video=el('sample'),stage=el('picture').getContext('2d'),graph=el('plot').getContext('2d')
let frame=0,loop=false,mediaFrame=0,requestId
function page(show){
 if(show)pause()
 else video.pause()
 el('studyView').hidden=!show;el('labView').hidden=show
 el('studyTab').classList.toggle('on',show)
 el('labTab').classList.toggle('on',!show)
 window.scrollTo(0,0)
}
el('labTab').onclick=()=>page(false)
el('studyTab').onclick=()=>page(true)
el('file').addEventListener('change',e=>{if(e.target.files.length)page(false)},true)
function chart(){
 let g=graph,x=f=>8+f/656*944
 g.clearRect(0,0,960,170)
 g.lineWidth=1.4;g.strokeStyle='#354149'
 for(let y of [16,85,154]){g.beginPath();g.moveTo(8,y);g.lineTo(952,y);g.stroke()}
 g.fillStyle='#c4ff5910';g.fillRect(x(358),10,x(490)-x(358),150)
 g.strokeStyle='#a5b7a8';g.setLineDash([6,5])
 for(let f of [64,358,490]){g.beginPath();g.moveTo(x(f),10);g.lineTo(x(f),160);g.stroke()}
 g.setLineDash([]);g.lineCap='round';g.lineWidth=4
 let prev
 for(let f=0;f<=656;f++){
  let b=study.ballAt(f)
  if(!b){prev=null;continue}
  let y=16+b[1]*.283
  if(prev){g.strokeStyle=f<=frame?study.green:'#85929b';g.beginPath();g.moveTo(...prev);g.lineTo(x(f),y);g.stroke()}
  prev=[x(f),y]
 }
 if(frame<=656){
 let b=study.ballAt(frame);g.strokeStyle=study.green;g.lineWidth=2;g.beginPath();g.moveTo(x(frame),5);g.lineTo(x(frame),165);g.stroke()
 if(b){g.fillStyle=study.green;g.beginPath();g.arc(x(frame),16+b[1]*.283,8,0,Math.PI*2);g.fill()}
 }
}
function paint(f){
 if(video.readyState<2)return
 frame=Math.max(0,Math.min(1372,f))
 stage.drawImage(video,0,0,720,1280)
 study.overlay(stage,frame,el('seeBall').checked,el('seePlayer').checked,el('seeHoop').checked)
 el('event').textContent=study.phase(frame)
 el('pos').value=frame
 el('stamp').innerHTML='<b>'+(frame/60).toFixed(2)+'</b> / 22.88'
 for(let b of document.querySelectorAll('[data-f]'))b.classList.toggle('active',Math.abs(frame-Number(b.dataset.f))<=1)
 chart()
}
function seek(f){
 frame=Math.max(0,Math.min(1372,Math.round(f)))
 video.currentTime=(frame+.05)/60
}
function setLoop(on){
 loop=on
 el('loopShot').setAttribute('aria-pressed',String(on))
 el('loopShot').classList.toggle('active',on)
}
function jump(f){video.pause();setLoop(false);seek(f)}
function play(){
 if(frame===1372)seek(0)
 video.play().catch(()=>{if(video.error)el('feedback').textContent='Video playback is unavailable. Try Edge or Chrome.'})
}
function toggle(){if(video.paused)play();else video.pause()}
function update(_,meta){
 if(video.paused)return
 mediaFrame=meta?Math.round(meta.mediaTime*60):Math.floor(video.currentTime*60)
 if(loop&&mediaFrame>=570)seek(300)
 else if(!video.seeking)paint(mediaFrame)
 schedule()
}
function schedule(){
 if(video.requestVideoFrameCallback)requestId=video.requestVideoFrameCallback(update)
 else requestId=requestAnimationFrame(update)
}
video.onplay=()=>{el('run').classList.add('playing');schedule()}
video.onpause=()=>{
 el('run').classList.remove('playing')
 if(video.cancelVideoFrameCallback)video.cancelVideoFrameCallback(requestId)
 else cancelAnimationFrame(requestId)
}
video.onseeked=()=>paint(Math.floor(video.currentTime*60+.001))
video.onloadeddata=()=>paint(0)
video.onended=()=>paint(1372)
video.onerror=()=>el('feedback').textContent='Video decoding failed. Open the downloaded project in Microsoft Edge or Chrome.'
el('run').onclick=el('picture').onclick=toggle
el('prevFrame').onclick=()=>jump(frame-1)
el('nextFrame').onclick=()=>jump(frame+1)
el('pos').oninput=e=>jump(+e.target.value)
el('rate').onchange=e=>video.playbackRate=+e.target.value
el('loopShot').onclick=()=>{setLoop(!loop);if(loop){seek(300);play()}}
for(let id of ['seeBall','seePlayer','seeHoop'])el(id).onchange=()=>paint(frame)
for(let b of document.querySelectorAll('[data-f]'))b.onclick=()=>jump(+b.dataset.f)
el('plot').onclick=e=>jump((e.offsetX*960/el('plot').clientWidth-8)/944*656)
el('csvStudy').onclick=()=>{
 let rows=['frame,time_s,phase,player_x_px,player_y_px,ball_x_px,ball_y_px,event']
 for(let f=0;f<=1372;f++){
  let p=study.playerAt(f),b=study.ballAt(f)
  rows.push([f,(f/60).toFixed(4),study.phase(f),...p.map(x=>Math.round(x*2)),...(b?b.slice(0,2).map(x=>Math.round(x*2)):['','']),({64:'bounce',358:'release',490:'rim_entry'})[f]||''].join(','))
 }
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/csv'}));a.download='CourtScope-Shot.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
el('copyPost').onclick=async()=>{
 let target=el('captionText')
 try{
  await navigator.clipboard.writeText(target.value)
  el('feedback').textContent='Post copied. Attach the downloaded MP4 to your LinkedIn post.'
 }catch{
  target.hidden=false;target.focus();target.select()
  el('feedback').textContent='The post is selected. Press Ctrl+C to copy it.'
 }
}
function fileURL(s){
 if(!s.startsWith('base64:'))return s
 let binary=atob(s.slice(7)),bytes=new Uint8Array(binary.length)
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
 return URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}))
}
const src=fileURL('Jumper.mp4')
// Some static hosts do not implement byte-range requests. Buffer the short clip once.
if(src==='Jumper.mp4'&&/^https?:$/.test(location.protocol)){
 fetch(src).then(r=>r.blob()).then(blob=>video.src=URL.createObjectURL(blob)).catch(()=>video.src=src)
}else video.src=src
el('reel').href=fileURL('CourtScope-LinkedIn.mp4')
})()
