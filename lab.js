const $=id=>document.getElementById(id), v=$('clip'), canvas=$('view'),ctx=canvas.getContext('2d'), mc=$('map').getContext('2d')
const blue='#53d3ff',red='#ff7966',lime='#c0fa5c',ids=['A1','A2','A3','A4','A5','D1','D2','D3','D4','D5'], hoop=[25,5.25]
let local=false,t=5.7,end=8,release=5.1,shooter='A3',playing=false,points=[],H=null,manual={},auto={},historyEdits=[],busy=false,model,url,session=0
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]), mix=(a,b,k)=>a.map((x,i)=>x+(b[i]-x)*k)
function demoData(s){
 let q=Math.min(s/5,1), r=Math.sin(s*1.2),p=[[4+4*q,8+r],[21-6*q,30-6*q],[32+12*q,26-5*q],[20+2*r,10+q],[46-q,5+q],[9+3*q,10+r],[20-3*q,26-6*q],[28+11*q+Math.min(3,Math.max(0,s-5)*3),23-5*q],[23+r,8+q],[41,8+r]]
 let d=Object.fromEntries(ids.map((id,i)=>[id,p[i]]))
 d.B=s<1.8?p[0]:s<2.5?mix(p[0],p[1],(s-1.8)/.7):s<3.6?p[1]:s<4.3?mix(p[1],p[2],(s-3.6)/.7):s<5.1?[p[2][0]-1,p[2][1]-1]:mix([43,20],hoop,Math.min(1,(s-5.1)/1.35))
 return d
}
function position(arr,s,limit){
 if(!arr?.length)return
 let i=arr.findIndex(x=>x.t>=s),a=i<0?arr.at(-1):arr[i-1],b=arr[i]
 if(a&&b&&b.t-a.t<=limit)return mix(a.p,b.p,(s-a.t)/(b.t-a.t))
 let near=[a,b].find(x=>x&&Math.abs(x.t-s)<.16)
 return near?.p
}
function data(s,project=true){
 if(!local)return demoData(s)
 let d={}
 if(project&&!H)return d
 for(let id of [...ids,'B']){
 let p=position(manual[id],s,Infinity)||position(auto[id],s,.55)
 if(p)d[id]=project?transform(p):p
 }return d
}
function nearest(d,id){
 if(!d[id])return
 return ids.slice(5).filter(k=>d[k]).map(k=>({k,g:dist(d[k],d[id])})).sort((a,b)=>a.g-b.g)[0]
}
// Solve a planar homography from the four corners of the lane.
function calibrate(){
 let M=[]
 points.forEach(([x,y],i)=>{
 let [u,w]=[[17,0],[33,0],[33,19],[17,19]][i]
 M.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-w*x,-w*y,w])
 })
 for(let i=0;i<8;i++){
 let j=i
 for(let k=i+1;k<8;k++)if(Math.abs(M[k][i])>Math.abs(M[j][i]))j=k
 ;[M[i],M[j]]=[M[j],M[i]]
 let a=M[i][i];if(Math.abs(a)<1e-9)return null
 M[i]=M[i].map(x=>x/a)
 for(let k=0;k<8;k++)if(k!==i)M[k]=M[k].map((x,j)=>x-M[k][i]*M[i][j])
 }return M.map(r=>r[8])
}
function transform([x,y]){
 let z=H[6]*x+H[7]*y+1
 return [(H[0]*x+H[1]*y+H[2])/z,(H[3]*x+H[4]*y+H[5])/z]
}
function path(c,a,color,width=.12,dash=[]){
 c.beginPath();a.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([])
}
function circle(c,[x,y],r,fill,stroke,w=.1){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function txt(c,str,x,y,size,color){
 c.fillStyle=color;c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)
}
const floor=document.createElement('canvas');floor.width=1440;floor.height=900
function court(c){
 c.scale(24,24);c.translate(5,1.8)
 c.fillStyle='#101822';c.fillRect(-5,-2,61,39)
 let seed=42, rand=()=> (seed=seed*16807%2147483647)/2147483647
 c.save();c.beginPath();c.rect(0,0,50,36);c.clip()
 for(let x=0;x<50;x+=.625)for(let y=-rand()*9;y<37;y+=9){
 c.fillStyle='hsl(211 24% '+(21+rand()*4)+'%)';c.fillRect(x,y,.62,8.99)
 for(let i=0;i<20;i++){c.fillStyle='#ffffff05';c.fillRect(x+rand()*.61,y+rand()*6,.02,rand()*3)}
 }
 let ink='#9cabb9';c.strokeStyle=ink;c.lineWidth=.14;c.strokeRect(0,0,50,47)
 c.fillStyle='#152433b8';c.fillRect(17,0,16,19);c.strokeRect(17,0,16,19)
 circle(c,[25,19],6,null,ink,.13)
 let a=Math.acos(22/23.75)
 c.beginPath();c.moveTo(47,0);c.arc(25,5.25,23.75,a,Math.PI-a);c.lineTo(3,0);c.stroke()
 c.beginPath();c.arc(25,5.25,4,0,Math.PI);c.stroke()
 for(let x of [17,33])for(let y of [7,8,11,14])path(c,[[x,y],[x+(x===17?-1:1),y]],ink,.19)
 path(c,[[22,4],[28,4]],'white',.25);circle(c,hoop,.8,null,'#ff9454',.22)
 c.restore()
 for(let x of [-2.5,52.5]){c.save();c.translate(x,17);c.rotate(-Math.PI/2);txt(c,'C O U R T S C O P E',0,0,1.1,'#516073');c.restore()}
}
court(floor.getContext('2d'))
function overlay(c,d,raw){
 if(!raw){c.drawImage(floor,0,0,c.canvas.width,c.canvas.height);c.save();let z=c.canvas.width/60;c.scale(z,z);c.translate(5,1.8)}
 else{c.save();c.scale(24,24)}
 const xy=p=>raw?[p[0]*60,p[1]*canvas.height/24]:p
 if($('space').checked&&(!raw||H)){
 let world=raw?data(t):d
 for(let id of ids.slice(0,5)){
 let n=nearest(world,id)
 if(n)path(c,[xy(d[id]),xy(d[n.k])],id===shooter?lime:'#ffffff88',.12,[.35,.29])
 }}
 if($('trail').checked&&!local||$('trail').checked&&raw){
 let prev
 for(let i=0;i<=60;i++){
 let b=data(Math.max(0,t-2.4+i*.04),!raw).B
 if(b&&prev)path(c,[xy(prev),xy(b)],'rgba(255,178,60,'+i/60+')',.19)
 prev=b
 }}
 for(let id of ids){
 if(!d[id])continue
 let p=xy(d[id]),color=id[0]==='A'?blue:red,r=raw?.78:1.08
 if(id===shooter)circle(c,p,r+.35,null,lime,.1)
 circle(c,p,r,'#0d1824',color,.17)
 if($('labels').checked)txt(c,id,...p,r*.95,color)
 }
 if(d.B&&(!local||raw)){let p=xy(d.B);circle(c,p,1.06,'#ffb33639');circle(c,p,.55,'#ff9e2d','#fff5dc',.1)}
 if(raw)points.forEach((p,i)=>{circle(c,xy(p),.55,lime);txt(c,i+1,...xy(p),.7,'black')})
 c.restore()
}
function metrics(){
 let d=release==null?{}:data(release),n=nearest(d,shooter)
 $('jump').disabled=release==null
 const feet=x=>(x==null?'—':x.toFixed(1))+' <span>ft</span>'
 $('dist').innerHTML=feet(d[shooter]?dist(d[shooter],hoop):null);$('gap').innerHTML=feet(n?.g)
 $('who').textContent=release==null?'No release set':shooter+' at '+release.toFixed(2)+'s'
 $('insight').textContent=n?'Closest at release was '+n.k+', '+n.g.toFixed(1)+' ft from '+shooter+'. The chart follows '+shooter+' throughout the play.':'Calibrate the court and track a shooter and defender to see spacing at release.'
 let c=$('graph').getContext('2d');c.clearRect(0,0,630,174)
 for(let i=0;i<=2;i++){let y=18+i*57;path(c,[[40,y],[620,y]],'#323942',2);txt(c,12-i*6,15,y,20,'#909eac')}
 let last
 for(let i=0;i<=180;i++){
 let g=nearest(data(end*i/180),shooter)?.g,p=g==null?null:[40+i*580/180,132-Math.min(12,g)*9.5]
 if(last&&p)path(c,[last,p],lime,4);last=p
 }
 if(release!=null){let x=40+release/end*580;path(c,[[x,10],[x,138]],'#fff',2,[5,5]);txt(c,'SHOT',Math.min(585,Math.max(50,x)),158,18,'white')}
}
function draw(){
 if(local){if(v.readyState>=2)ctx.drawImage(v,0,0,canvas.width,canvas.height);overlay(ctx,data(t,false),true);overlay(mc,data(t),false)}
 else overlay(ctx,data(t),false)
 $('seek').value=t;$('clock').innerHTML='<b>'+t.toFixed(2)+'</b> / '+end.toFixed(2)+'s'
 let d=data(t),raw=local?data(t,false):d
 $('count').textContent=ids.filter(id=>raw[id]).length+' players'
 $('pairs').innerHTML=ids.slice(0,5).map(id=>{
 let n=nearest(d,id)
 return '<div class=pair><span>'+id+' · '+(n?.k||'—')+'</span><div class=track><div style="width:'+Math.min(100,(n?.g||0)*100/12)+'%;background:'+(id===shooter?lime:blue)+'"></div></div><b>'+(n?n.g.toFixed(1)+' ft':'—')+'</b></div>'
 }).join('')
}
let lastTime
function pause(){playing=false;v.pause();$('play').textContent='▶︎'}
function go(s){pause();t=Math.min(end,Math.max(0,s));if(local)v.currentTime=t;draw()}
function tick(now){
 if(!playing)return
 t=local?v.currentTime:Math.min(end,t+(now-lastTime)*.001*+$('speed').value);lastTime=now;draw()
 if(t>=end||local&&v.ended)pause();else requestAnimationFrame(tick)
}
$('play').onclick=()=>{if(playing)return pause();if(t>=end-.01)go(0);playing=true;lastTime=performance.now();if(local)v.play().catch(pause);$('play').textContent='II';requestAnimationFrame(tick)}
$('speed').onchange=()=>v.playbackRate=+$('speed').value
$('seek').oninput=e=>go(+e.target.value)
$('next').onclick=()=>go(t+.1);$('back').onclick=()=>go(t-.1);$('jump').onclick=()=>go(release)
for(let k of ['labels','trail','space'])$(k).onchange=draw
$('openFile').onclick=()=>$('file').click();$('demo').onclick=()=>{
 pause();local=false;t=5.7;end=8;release=5.1;shooter='A3';points=[];H=null;manual={};auto={};historyEdits=[]
 for(let k of ['demo','mini','tools'])$(k).hidden=true
 $('title').textContent='Right wing three';$('mode').textContent='Simulated play';$('heading').textContent='Court replay';$('seek').max=8;canvas.height=900
 $('foot').textContent='Demo uses simulated positions on an NBA half court. Import a fixed-camera clip to analyze your own play.'
 metrics();draw()
}
let note=s=>$('note').textContent=s
v.onseeked=()=>{if(!busy)draw()}
v.onerror=()=>alert('Cannot decode this video. Try H.264 MP4 or WebM.')
$('file').onchange=e=>{
 let f=e.target.files[0];if(!f)return
 pause();session++;swapping=null;$('swap').textContent="Swap detected IDs";if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f)
 v.onloadeddata=()=>{
 if(!isFinite(v.duration)||!v.duration)return alert('Use a video with a known duration.')
 local=true;end=v.duration;t=0;release=null;H=null;points=[];manual={};auto={};historyEdits=[];calibrating=false
 $('cal').classList.remove('active');$('title').textContent=f.name;$('heading').textContent='Video replay';$('mode').textContent='Local clip';$('seek').max=end
 for(let k of ['demo','mini','tools'])$(k).hidden=false
 canvas.height=Math.round(1440*v.videoHeight/v.videoWidth);v.playbackRate=+$('speed').value
 $('foot').textContent='Estimates use a 16 × 19 ft NBA lane. Keep the camera fixed. The ball path is shown in video pixels because airborne positions cannot be mapped reliably to the floor. Only players on the visible court appear on the map.'
 note('Auto track samples up to 30 seconds from the playhead. Player IDs are provisional. Assign offense and defense manually for reliable matchups.');metrics();draw()
 }
 v.src=url;e.target.value=''
}
let swapping=null
$('swap').onclick=()=>{
 if(calibrating)return
 let id=$('mark').value
 if(id==='B')return note('Select a player ID first.')
 if(!swapping){swapping=id; $('swap').textContent='Swap '+id+' with selected ID';note('Select a second ID from the menu and click swap again. This exchanges all automatic detections for these IDs across the clip. Manual edits stay in place.');return}
 let old=swapping;swapping=null;$('swap').textContent='Swap detected IDs'
 ;[auto[old],auto[id]]=[auto[id]||[],auto[old]||[]]
 note('Swapped automatic tracks for '+old+' and '+id+'. Repeat to reverse.');metrics();draw()
}
let calibrating=false
$('mark').innerHTML=[...ids,'B'].map(k=>'<option value="'+k+'">'+(k==='B'?'Ball':k[0]==='A'?'Offense '+k:'Defense '+k)+'</option>').join('')
function remember(){historyEdits.push(structuredClone({manual,release,shooter,H,points}))}
$('undo').onclick=()=>{if(!historyEdits.length)return;({manual,release,shooter,H,points}=historyEdits.pop());calibrating=false;$('cal').classList.remove('active');note('Last edit undone.');metrics();draw()}
const steps=['Click the left baseline corner of the paint, looking toward the hoop from midcourt.','Click the right baseline corner.','Click the right end of the free throw line at the lane edge.','Click the left end of the free throw line at the lane edge.']
$('cal').onclick=()=>{pause();if(calibrating)return $('undo').click();remember();H=null;points=[];calibrating=true;$('cal').classList.add('active');note(steps[0]);metrics();draw()}
canvas.onclick=e=>{
 if(!local||busy)return
 pause();let rect=canvas.getBoundingClientRect(),p=[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]
 if(calibrating){
 points.push(p)
 if(points.length===4){H=calibrate();calibrating=false;$('cal').classList.remove('active');note(H?'Calibrated. Check player positions on the 2D court.':'Invalid corners. Start calibration again.')}
 else note(steps[points.length])
 }else{
 remember();let id=$('mark').value
 manual[id]=[...(manual[id]||[]).filter(a=>Math.abs(a.t-t)>.01),{t,p}].sort((a,b)=>a.t-b.t);note('Marked '+id+' at '+t.toFixed(2)+'s.')
 }metrics();draw()
}
$('shot').onclick=()=>{if(calibrating)return;pause();let id=$('mark').value;if(!id.startsWith('A'))return note('Choose an offensive player first.');remember();release=t;shooter=id;note('Release saved for '+id+'.');metrics();draw()}
function lock(on){
 busy=on
 for(let el of document.querySelectorAll('#labView button,#labView select,#labView input,nav button'))el.disabled=on
 $('scan').disabled=false;$('scan').textContent=on?'Stop tracking':'Auto track'
}
let stop=false
function seekVideo(s){
 if(Math.abs(v.currentTime-s)<.0001&&v.readyState>=2)return Promise.resolve()
 return new Promise((resolve,reject)=>{
 let timer=setTimeout(()=>{v.onseeked=null;reject(Error('Seek timed out'))},8000)
 v.onseeked=()=>{clearTimeout(timer);resolve()};v.currentTime=s
 })
}
$('scan').onclick=async()=>{
 if(busy){stop=true;return}
 if(calibrating)return
 pause();lock(true);stop=false;let start=t>=end-.05?0:t,finish=Math.min(end,start+30)
 try{
 note('Loading offline detector…')
 if(!model){if(!document.createElement('canvas').getContext('webgl2')||!await tf.setBackend('webgl'))await tf.setBackend('cpu');await tf.ready();model=await cocoSsd.load({modelUrl:offlineModel()})}
 let tracks={}
 for(let s=start;s<finish&&!stop;s+=.2){
 note('Tracking '+(s-start).toFixed(1)+' / '+(finish-start).toFixed(1)+' s')
 await seekVideo(s);t=s
 let boxes=await model.detect(v,30,.28),people=[]
 for(let box of boxes){
 let [x,y,w,h]=box.bbox,person=box.class==='person'
 let p=[(x+w/2)/v.videoWidth,(y+h*(person?1:.5))/v.videoHeight]
 if(person){
 if(H){let [u,z]=transform(p);if(u< -2||u>52||z< -2||z>49)continue}
 people.push(p)
 }else if(box.class==='sports ball'&&!tracks.B?.some(a=>a.t===s))(tracks.B??=[]).push({t:s,p})
 }
 let used=new Set(),taken=new Set(),matches=[]
 for(let id of ids){
 let a=tracks[id]?.at(-1);if(a&&s-a.t<1)people.forEach((p,i)=>matches.push({id,i,d:dist(a.p,p)}))
 }
 function add(id,i){used.add(id);taken.add(i);(tracks[id]??=[]).push({t:s,p:people[i]})}
 for(let {id,i,d} of matches.sort((a,b)=>a.d-b.d))if(d<.14&&!used.has(id)&&!taken.has(i))add(id,i)
 people.forEach((p,i)=>{if(taken.has(i))return;let id=ids.find(k=>!tracks[k]||s-tracks[k].at(-1).t>=1);if(id)add(id,i)})
 for(let id of [...ids,'B'])auto[id]=[...(auto[id]||[]).filter(a=>Math.abs(a.t-s)>.099),...(tracks[id]?.at(-1)?.t===s?[tracks[id].at(-1)]:[])].sort((a,b)=>a.t-b.t)
 draw();await new Promise(r=>setTimeout(r,10))
 }
 note((stop?'Stopped. ':'Scan complete. ')+Object.keys(tracks).filter(k=>k!=='B').length+' player IDs. '+(tracks.B?.length||0)+' ball samples. IDs follow nearest positions. Teams are unverified. Correct mistakes with manual marks.')
 }catch(err){console.error(err);note('Tracking failed. '+err.message+'. Manual marking is available.')}
 finally{v.onseeked=()=>{if(!busy)draw()};lock(false);go(start);metrics()}
}
$('save').onclick=()=>{
 let rows=['seconds,id,video_x_px,video_y_px,court_x_ft,court_y_ft,nearest_defender,gap_ft,shot_ft'],times=new Set()
 for(let i=0;i<=Math.ceil(end*10);i++)times.add(Math.min(end,i/10))
 if(release!=null)times.add(release)
 for(let a of Object.values(manual))for(let k of a)times.add(k.t)
 for(let s of [...times].sort((a,b)=>a-b)){
 let d=data(s),raw=local?data(s,false):d
 for(let [id,p] of Object.entries(raw)){
 let n=id.startsWith('A')?nearest(d,id):null
 rows.push([s,id,...(local?[p[0]*v.videoWidth,p[1]*v.videoHeight]:[null,null]),...(local&&id==='B'?[null,null]:d[id]||[null,null]),n?.k,n?.g,s===release&&id===shooter&&d[id]?dist(d[id],hoop):null].map(x=>typeof x==='number'?x.toFixed(3):x).join(','))
 }}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.join('\r\n')],{type:'text/csv'}));a.download='CourtScope.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
metrics();draw()
