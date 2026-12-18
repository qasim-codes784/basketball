// Sample-specific, manually reviewed keyframes in 360 x 640 reference coordinates.
// Negative vertical positions near the top edge are omitted from the rendered path.
const study = (() => {
 const shooter=[[0,101,521],[26,101,521],[46,97,530],[62,100,545],[82,105,552],[100,107,554],[140,106,555],[180,106,553],[210,98,539],[228,97,525],[246,111,503],[270,116,499],[300,125,493],[332,127,491],[346,130,484],[356,133,468],[370,140,454],[380,145,456],[394,154,474],[406,157,471],[420,147,472],[432,132,475],[454,123,477],[480,117,476],[538,117,476],[570,128,471],[590,139,467],[610,141,452],[628,144,432],[644,164,424],[672,180,422],[700,188,405],[732,201,401],[764,210,388],[794,231,382],[824,259,377],[856,272,370],[884,288,367],[918,312,363],[944,319,359],[975,333,356],[1004,335,355],[1040,333,355],[1072,330,357],[1100,330,356],[1126,320,358],[1156,310,361],[1186,304,363],[1216,295,364],[1246,289,366],[1276,277,370],[1305,273,375],[1335,263,379],[1372,244,379]]
 const ball=[
 [0,168,234,28],[8,168,231,28],[16,166,223,28],[22,165,227,28],[30,169,244,28],[36,174,265,28],[44,181,311,28],[50,184,352,28],[56,186,408,28],[60,189,444,28],[64,190,476,28],[68,192,447,28],[72,193,420,28],[78,196,381,28],[84,198,348,28],[90,201,319,28],[98,203,291,28],[104,202,277,28],[110,200,266,28],[120,185,250,28],[130,170,245,28],[138,155,242,28],[148,143,240,28],
 [300,131,188,24],[306,127,154,24],[312,121,131,24],[318,115,117,24],[324,113,111,24],[330,115,106,24],[336,119,95,24],[342,126,78,24],[348,136,54,24],[352,145,36,23],[354,151,27,22],[356,157,19,21],[358,163,13,20],[360,168,7,20],[362,174,3,19],[364,179,0,18],
 [398,231,0,12],[404,237,6,12],[412,244,15,11],[418,249,24,11],[426,254,40,10],[434,259,55,10],[440,261,69,9],[448,264,85,9],[454,266,102,9],[462,268,121,8],[468,270,137,8],[476,272,155,8],[482,274,174,7],[486,275,185,7],[490,277,195,7],[494,277,205,7],[500,276,211,7],[510,273,208,7],[520,273,208,7],[530,274,208,7],[540,275,209,7],[550,278,212,7],[558,281,215,7],[564,283,219,7],[570,285,224,7],[576,287,231,7],[582,288,239,7],[588,290,248,7],[594,292,259,7],[600,294,270,7],[606,295,280,7],[612,296,294,7],[618,297,309,7],[624,299,324,7],[630,300,342,7],[634,301,353,7],[640,302,342,7],[646,304,327,7],[656,306,308,7]]
 function at(track,f){
  if(f<track[0][0]||f>track.at(-1)[0])return null
  let i=track.findIndex(p=>p[0]>=f),b=track[i]
  if(!i||b[0]===f)return b.slice(1)
  let a=track[i-1]
  if(track===ball&&b[0]-a[0]>16)return null
  return b.slice(1).map((x,j)=>a[j+1]+(x-a[j+1])*(f-a[0])/(b[0]-a[0]))
 }
 const playerAt=f=>at(shooter,f), ballAt=f=>at(ball,f)
 function phase(f){
  return f<100?'Dribble':f<300?'Gather':f<358?'Lift':f<366?'Release':f<398?'At frame edge':f<490?'In flight':f<552?'Made basket':f<656?'Through the net':'Recovery'
 }
 const green='#c4ff59',cyan='#67e3ff'
 function overlay(c,f,path=true,player=true,hoop=true){
  c.save()
  c.scale(c.canvas.width/360,c.canvas.height/640)
  const line=(x,y,a,b)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
  function oval(x,y,rx,ry,color,w=1.3,fill=''){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
   if(fill){c.fillStyle=fill;c.fill()}
   c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  c.lineCap='round'
  if(player){
   let [x,y]=playerAt(f),r=f<560?48:Math.max(16,48-(f-560)*.1)
   oval(x,y+4,r,r*.21,'#06192087',3)
   oval(x,y+4,r,r*.21,cyan,1.4,'#4ce2fa19')
   if(f<270){x-=r-1;y-=r*.21+30}
   c.fillStyle='#08272e';c.beginPath();c.roundRect(x-14,y+r*.21+7,28,14,4);c.fill()
   c.font='bold 9px Arial';c.fillStyle=cyan;c.textAlign='center';c.fillText('P1',x,y+r*.21+17.3)
  }
  if(hoop&&f<656){
   let made=f>=490
   c.strokeStyle=made?green:'#ffffffd9';c.lineWidth=1.15
   for(let j of [-1,1])for(let k of [-1,1]){
    let x=279+j*23,y=201+k*18
    line(x,y,x-6*j,y);line(x,y,x,y-6*k)
   }
   if(made&&f<526){c.globalAlpha=1-(f-490)/36;oval(279,197,16+f-490,16+f-490,green,2);c.globalAlpha=1}
  }
  if(path&&f<=656){
   let prev,now=ballAt(f)
   for(let i=Math.max(0,f-154);i<=f;i++){
    let b=ballAt(i)
    if(prev&&b&&(!now||Math.hypot(b[0]-now[0],b[1]-now[1])>now[2]+3)){
     c.globalAlpha=.14+.86*(1-(f-i)/154)
     c.strokeStyle='#193324aa';c.lineWidth=3.4;line(prev[0],prev[1],b[0],b[1])
     c.strokeStyle=green;c.lineWidth=2;line(prev[0],prev[1],b[0],b[1])
     if(i%12===0)oval(b[0],b[1],1.9,1.9,green,.5,green)
    }
    prev=b
   }
   c.globalAlpha=1
   let b=ballAt(f)
   if(b){let [x,y,r]=b;oval(x,y,r+4,r+4,'#112421ae',3);oval(x,y,r+4,r+4,green,1.6)}
  }
  c.restore()
 }
 return {ballAt,playerAt,phase,overlay,green,cyan}
})()
if(typeof module!=='undefined')module.exports=study
