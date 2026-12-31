// Chapter 1. Distances are measured in world pixels from the previous encounter.
const campaignStage=(()=>{
 const cityNames=['黃昏市集','暮色長街','城郊竹林','山寨外圍','赤獅關']
 const cityRoute=[
  {stage:0,name:'楓下茶攤',span:0,units:[[1020,550,80]]},
  {stage:0,name:'市集出口',span:740,units:[[1040,492,69],[102,630,69]]},
  {stage:1,name:'望橋街',span:700,units:[[1040,492,64,true],[102,630,75]]},
  {stage:1,name:'燈市長廊',span:920,units:[[1140,650,58,true],[100,505,68],[1040,540,68]]},
  {stage:2,name:'竹影小徑',span:700,units:[[105,500,60,true],[1080,600,86]]},
  {stage:2,name:'霧中伏兵',span:820,units:[[122,635,78],[1050,565,70,true],[195,479,78]]},
  {stage:3,name:'山寨哨口',span:700,units:[[1030,488,62,true],[108,635,62,true],[1100,575,85]]},
  {stage:3,name:'寨門守衛',span:860,units:[[130,545,100],[1130,485,76,true],[980,630,100]]},
  {stage:4,name:'傭兵團長・赤獅',span:480,boss:true,units:[[986,562,320]]}
 ]

 // Each visible plate shares the same rounded camera displacement. Reserve
 // enough image on both sides for its incoming and outgoing crossfades.
 function plateOffset(id){
  const speed=sandRun?.6:.42
  const first=route.find(r=>r.stage===id)
  const origin=first.at-(id===4?0:first.span*(sandRun?.84:.72))
  return Math.round(origin*speed)-Math.round(camera*speed)
 }
 function positionPlate(img,id){
  const offset=plateOffset(id)
  c.translate(offset,0)
  // Arena plates have no overscan. Reflect the entering edge until centered.
  if(offset>0){
   c.save();c.scale(-1,1);c.drawImage(img,0,0,1280,720);c.restore()
  }
 }
 let eclipseStart=0
 const desert=(()=>{
 const titles=['赤砂荒原','巨骸峽谷','碧泉綠洲','蜃影幻城','日蝕王陵']
let opacity=1
const {sin,cos,PI,round,floor}=Math,tau=2*PI
const mod=(x,n)=>((x%n)+n)%n
const frac=x=>mod(x,1)
function render(c,img,i,t,scroll,layer=[true,true,true]){
 const H=720,w=Math.round(img.naturalWidth*720/img.naturalHeight)
 c.save();c.imageSmoothingEnabled=false
 c.drawImage(img,-scroll,0,w,H)
 function box(x,y,b,h,color,a=1){
  c.globalAlpha=a*opacity;c.fillStyle=color;c.fillRect(round(x),round(y),round(b),round(h))
 }
 function glow(x,y,r,h,col,a){
  c.save();c.globalAlpha=a*opacity;c.translate(x,y);c.scale(1,h/r)
  const grad=c.createRadialGradient(0,0,0,0,0,r)
  grad.addColorStop(0,col);grad.addColorStop(1,col+'00')
  c.fillStyle=grad;c.fillRect(-r,-r,r*2,r*2);c.restore()
 }
 function star(x,y,r,a,col){
  box(x-r,y,2*r+1,2,col,a);box(x,y-r,2,2*r+1,col,a);box(x-1,y-1,4,4,col,a)
 }
 const gold=['#fff1b7','#ffcf86','#c7fff5','#fce8ff','#ffe989'][i]
 if(layer[0]){
  if(i<3){
   for(let j=0;j<(i===2?5:3);j++){
    let p=t*.21+j*4,ax=580+210*cos(p*.64)+j*55-scroll*.24,ay=109+21*sin(p)+j*12
    let flap=sin(t*5+j)*2,tilt=sin(p)*2
    for(let s of [-1,1])for(let k=0;k<4;k++)
     box(ax+s*k*2,ay-k*.65+flap*k/3+tilt*k*s/3,3,2,'#442b40',.64)
   }
  }else{
   for(let n=0;n<58;n++){
    let p=.5+.5*sin(t*2+n*1.73),px=mod(n*173-scroll*.16,1280),py=mod(n*53,155)
    if(i===4||n%4===0)star(px,py,p> .96?3:1,p*.68,gold)
   }
  }
 }
 if(layer[1]){
  c.save();c.translate(-scroll,0)
  middle(i,t,w,box,glow,star)
  c.restore()
 }
 if(layer[2]){
  for(let n=0;n<(i===2?31:77);n++){
   const z=frac(n*.618),speed=30+z*136
   let x=mod(n*321+t*speed-scroll*(1.05+z*.38),1400)-60
   let y=440+z*283+sin(n+t*2)*8
   if(i===2||i===4){
    const p=frac(t*(.085+.1*z)+n*.457)
    y=754-430*p
    x=mod(n*347+sin(t*2+z*23)*26+t*9-scroll*1.13,1380)-50
    const a=sin(PI*p)*(.56+.28*sin(t*4+n))
    box(x,y,2+n%2,2+n%3,i===2?'#eeff97':'#ffaf43',a)
    if(n%3===0)glow(x,y,10,10,i===2?'#d8ff69':'#ff782c',a*.58)
   }else{
    box(x,y,1+z*4,2,gold,.27+.24*sin(n*2+t*3))
   }
  }
  if(i!==2&&i!==4){
   for(let n=0;n<11;n++){
    let p=frac(n*.764+t*(.13+(n%3)*.034)),x=p*1890-340,y=520+n*18+sin(t*2+n)*9
    let a=.16*sin(PI*p)
    for(let j=0;j<32;j++){
     let v=j/32
     box(x-j*8,y+v*16*sin(4*v+n+t),9,3+v*6,gold,a*(1-v))
    }
    glow(x-96,y,205,19,gold,a)
   }
  }
  near(i,t,scroll,box,glow)
 }
 c.restore()
}
function near(i,t,scroll,box,glow){
 if(i!==0)return
 const x=mod(144*t-scroll*1.24,1500)-100,y=644-13*Math.abs(sin(t*4))
 glow(x,670,43,6,'#44162b',.69)
 for(let j=0;j<21;j++){
 let a=j*2.4+t*5
 for(let k=0;k<12;k++){
 let r=(2.5-.07*(j%7))*k,b=a+.38*sin(k*.33+j)
 box(x+r*cos(b),y+r*sin(b),3,3,['#632c22','#a24d28','#d48436'][j%3])
 }
 }
}
function middle(i,t,w,box,glow,star){
 if(i===4){
 glow(640,51,115,82,'#ff6109',.12+.06*sin(t*2))
 for(const [x,y] of [[109,330],[1171,330],[434,336],[846,336],[486,306],[794,306]]){
 const z=x<200||x>1050?1:.45
 glow(x,y-10,110*z,87*z,'#ff7800',.28+.12*sin(t*9+x))
 for(let n=0;n<22;n++){
 let p=frac(n*.38+t*(.5+n%4*.15))
 box(x+z*((n%11-5)*5+sin(p*9+n)*7),y-z*p*80,3*z+1,5*z+1,'#ffde55',1-p)
 }
 }
 }
 if(i<2){
 for(let j=0;j<5;j++){
 let x=mod(t*52+523*j,w+440)-220,y=370+34*i+sin(j*2+t)*8
 glow(x,y,214,26,'#ffe0a0',.32)
 for(let n=0;n<48;n++)box(x+sin(n*3+t*.55)*123,y+16*cos(n+t),n%8+2,2,'#ffe1a7',.36)
 }
 }
 if(i===2){
 for(let n=0;n<95;n++){
 let a=Math.max(0,sin(n*7+t*3)),x=641+mod(n*133,856)+sin(n+t)*9,y=352+n%10*4
 box(x,y,4+13*a,2,'#eeffff',a*.84)
 if(n%9===0)star(x,y,5,a,'#fffde4')
 }
 for(let [x,y] of [[553,177],[779,222],[923,246],[1059,267]]){
 for(let n=0;n<30;n++){
 let p=frac(n*.43+t*(1.4+n%3*.26))
 box(x+(n%9-4)*3+(x===553?p*33:0),y+p*(328-y),3,10,'#e5ffff',.35*sin(PI*p))
 }
 glow(x+(x===553?33:0),332,54,18,'#c7ffff',.32+.1*sin(t*8))
 }
 }
 if(i===3){
 glow(1170,193,543,116,'#ffd0fe',.18+.12*sin(t*2))
 for(let n=0;n<76;n++){
 let p=frac(n*.38+t*.12),x=730+p*987,y=151+n%29*4+sin(t*2+n)*5
 box(x,y,28+n%7*9,2,'#ffe2f0',sin(p*PI)*.34)
 if(n%5===0)star(x,y,5,.8*Math.max(0,sin(n+3*t)),'#fff6aa')
 }
 }
}


 // The plate already contains the corona. Reveal it as the moon reaches totality.
 function eclipse(age,a){
  const u=clamp((age-.15)/2.4,0,1),p=u*u*(3-2*u)
  c.save()
  c.globalAlpha=a*(.16+.12*(1-p))
  c.fillStyle=('rgb('+round(255-233*p)+','+round(153-138*p)+','+round(58-4*p)+')')
  c.fillRect(0,0,1280,720)
  function halo(x,y,r,color,strength){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,color);g.addColorStop(1,'transparent')
   c.globalAlpha=a*strength;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  halo(640,55,310,'#ffb039',.6*(1-p))
  c.save()
  c.beginPath();c.moveTo(590,0);c.lineTo(690,0);c.lineTo(690,112)
  c.lineTo(640,76);c.lineTo(590,112);c.closePath();c.clip()
  c.beginPath();c.arc(640,55,38,0,tau);c.clip()
  c.globalAlpha=a*clamp((1-p)*35,0,1)
  c.beginPath();c.rect(600,15,80,80);c.moveTo(640-78*(1-p)+38,55);c.arc(640-78*(1-p),55,38,0,tau);c.fillStyle='#fff7bb';c.fill('evenodd')
  c.beginPath();c.arc(640-78*(1-p),55,38,0,tau);c.fillStyle='#10091a';c.fill()
  c.restore()
  halo(678,55,95,'#fff7c0',Math.exp(-((age-2.32)**2)/.026))
  c.restore()
 }
 let plates
 function paint(){
  plates??=titles.map((_,i)=>art('sand'+i+'.webp'))
  const area=route[wave],next=route[wave+1],i=area.stage
  const p=next?clamp((camera-area.at)/next.span,0,1):0
  const cross=next&&next.stage!==i?clamp((p-.16)/.84,0,1):0
  function layer(id,a){
   const img=plates[id]
   if(!img.naturalWidth)return
   c.save();c.globalAlpha=a;opacity=a
   c.imageSmoothingEnabled=false
   if(id===4)positionPlate(img,id)
   render(c,img,id,elapsed,id===4?0:-plateOffset(id))
   if(id===4)eclipse(i===4?elapsed-eclipseStart:0,a)
   c.restore()
  }
  if(!plates[i].naturalWidth){rect(0,0,1280,720,'#372036');label('載入場景中',640,360,21);return}
  layer(i,1)
  if(cross)layer(i+1,cross*cross*(3-2*cross))
 }
 return {titles,paint}
 })()
 // Enemy type and entry point for each encounter, with the palace held by guards until its boss is ready.
 const patrol=[1080,552,80],blade=[144,637,75,'blade'],shield=[974,548,135,'shield'],bow=[1130,481,65,true]
 const groups=[
  [patrol,[170,640,75,'blade']],[[1050,494,75,'blade'],[140,612,80]],
  [shield,[120,628,78]],[[120,515,135,'shield'],patrol],
  [blade,bow],[[1030,618,75,'blade'],[115,485,65,true]],
  [shield,blade,bow],[[136,518,80],[1020,629,75,'blade'],bow],
  [shield,[122,635,135,'shield']]
 ]
 const sandRoute=['風蝕古道','斷輪沙丘','巨角隘口','白骨長廊','泉水渡口','棕櫚河岸','浮城之影','方尖碑','王陵前哨'].map((name,i)=>({
  name,stage:Math.floor(i/2),span:i===0?0:i===8?320:i%2?590:460,
  units:groups[i]
 }))
 let route=cityRoute,names=cityNames,end=0
 function chooseRoute(){
  route=sandRun?sandRoute:cityRoute
  names=sandRun?desert.titles:cityNames
  end=0
  for(const area of route)area.at=end+=area.span
 }
 chooseRoute()
 const slot='riftbound.campaign.v1'
 function saved(){
  try{
   const v=JSON.parse(readSave(slot))
   if(v?.chapter===1&&[0,1,2].includes(v.hero)&&Number.isFinite(v.best)&&v.best>0)return v
  }catch{}
  return null
 }
 let camera=0,elapsed=0,base,noticeTime=0,kills=0,casts=0,best=0,saveFailed=false
 function finish(){
  if(round)return
  round='通關';held=[];clearInput()
  best=Math.min(best||Infinity,elapsed)
  if(sandRun)return
  const data=JSON.stringify({chapter:1,hero:raika?2:monk?1:0,best})
  writeSave(slot,data)
  saveFailed=readSave(slot)!==data
 }
 const art=src=>{const a=new Image();a.src=src;return a}
 const scenes=['sunset','avenue','bamboo','outpost'].map(n=>art(n+'.webp')).concat(gate)
 function unit([sx,sy,max,kind=false],k,boss=false){
  return {...base,boss,scorpion:kind==="blade",sentinel:kind==="shield",x:sx>640?1360+k*45:-84,y:sy,entry:sx,max,hp:max,archer:kind===true,
   face:sx>x?-1:1,wait:.72+k*.38,shake:0,pattern:0,pressure:0}
 }
 function spawn(i){
  if(sandRun&&route[i].stage===4)eclipseStart=elapsed
  wave=i;cleared=false;attackDelay=.8;noticeTime=1.45
  foes=route[i].units.map((entry,k)=>unit(entry,k,!!route[i].boss))
  target()
 }
 function target(){
  enemy=foes.find(e=>e.hp)||foes[0]
  tx=enemy.x;ty=enemy.y;shake=enemy.shake
 }
 function start(){
  chooseRoute()
  story=duel=true;reset();base={...enemy};camera=elapsed=stageTime=0;revives=2;x=284;mp=100
  $('#story').textContent='退出闖關';$('#duel').hidden=true;$('#reset').title=sandRun?'重新挑戰砂海殘照':'重新挑戰第一章'
  kills=casts=0;best=sandRun?0:saved()?.best||0;saveFailed=false;spawn(0)
 }
 function enter(e,dt){
  if(e.entry==null)return false
  if(e.down||e.wind||e.height||e.iceTime||e.recoil||e.hp<e.max){delete e.entry;return false}
  const remain=e.entry-e.x
  e.face=Math.sign(remain)||e.face;e.walk=e.running=true
  const step=Math.min(Math.abs(remain),dt*410)
  if(e.scorpion)advanceStride(e,step)
  e.x+=e.face*step
  if(e.x===e.entry){delete e.entry;e.running=e.walk=false;e.wait=.25}
  return true
 }
 function step(dt){
  const boss=foes[0]
  if(boss?.boss&&!boss.summoned&&boss.hp>0&&boss.hp<boss.max/2){
   boss.summoned=true
   foes.push(unit([146,630,76],0),unit([1110,490,62,true],1))
   message('赤獅召來援軍')
  }
  for(const e of foes)if(!e.hp&&!e.counted){e.counted=true;kills++}
  stageTime+=dt;attackDelay=dec(attackDelay,dt);noticeTime=dec(noticeTime,dt)
  if(!cleared&&!foes.some(e=>e.hp)){
   cleared=true;shots=[];noticeTime=0
   if(wave===route.length-1){finish();return}
   if(wave<route.length-1){hp=Math.min(200,hp+25);mp=Math.min(100,mp+20)}
  }
  target()
 }
 function follow(dt,forward){
  if(!cleared||round||forward<=0)return
  const next=route[wave+1],limit=next?.at??end
  // Track only actual travel. Ease a far-right start back into the shot while walking.
  const remaining=limit-camera
  const gate=next?.boss
  const share=gate?clamp(.66+(x-560)*.00055,.66,1.25):1
  // Reserve screen space for forward movement, even at the last fixed backdrop.
  // Account for the remaining runway so the player reaches the edge only at the exit.
  const room=Math.max(0,1194-(x-forward))
  const sandShare=Math.max(next?.stage===4 ? .48 : .66,remaining/(remaining+room*.8||1))
  const speed=sandRun?sandShare:share+clamp((x-890)/520,0,.55)
  const followStep=Math.min(forward*speed,Math.max(0,x-530)*Math.min(1,dt*10))
  const dx=Math.min(remaining,Math.max(sandRun?x-1214:0,followStep))
  if(dx>0){
   camera+=dx;x-=dx;tx-=dx
   for(const obj of [...foes,...shots,...particles,...bursts,...clashes,...fragments,...shards,...blooms,mirror,mirrorBurst,melt,lotusAfter,...skillZones.values()]){
    if(obj&&Number.isFinite(obj.x))obj.x-=dx
    if(obj&&Number.isFinite(obj.X))obj.X-=dx
   }
   if(Number.isFinite(cast?.origin))cast.origin-=dx
  }
  if(camera>=limit&&(sandRun||x>=550)){
   if(wave+1<route.length)spawn(wave+1)
   else finish()
  }
 }
 function lantern(px,py,size,phase){
  c.save();c.translate(px,py);c.scale(size,size);c.rotate(.105*Math.sin(t*2+phase))
  rect(-2,0,4,30,'#35213d')
  const light=c.createRadialGradient(0,54,4,0,54,68)
  light.addColorStop(0,'#ffac42aa');light.addColorStop(1,'#ff712800')
  c.fillStyle=light;c.fillRect(-68,-14,136,136)
  rect(-11,25,22,60,'#33192d');rect(-18,33,36,44,'#782c32')
  rect(-15,34,30,40,'#fd7031');rect(-11,35,22,38,'#ffc45c')
  rect(-7,36,14,35,'#fff1a0')
  for(let j=0;j<5;j++)rect(-16,34+j*9,32,2,'#b13f2266')
  rect(-2,84,4,21,'#dd4a28');rect(-4,92,8,4,'#f5bb54');c.restore()
 }

 function scenery(){
  if(sandRun)return desert.paint()
  const area=route[wave],next=route[wave+1]
  const cross=next&&next.stage!==area.stage?(camera-area.at)/next.span:0
  const stage=cross>.5?next.stage:area.stage
  c.save();c.imageSmoothingEnabled=false
  function panorama(id,opacity){
   const img=scenes[id]
   if(!img.naturalWidth)return
   const w=Math.max(1280,Math.round(img.naturalWidth*720/img.naturalHeight))
   c.save();c.globalAlpha=opacity
   positionPlate(img,id)
   c.drawImage(img,0,0,w,720)
   c.restore()
  }
  const k=clamp((cross-.28)/.44,0,1)
  if(k<1)panorama(area.stage,1)
  if(k>0)panorama(next.stage,k*k*(3-2*k))
  if(stage<2){
   for(let i=0;i<11;i++){
    const p=(t*.023+i*.163)%1
    c.globalAlpha=Math.sin(p*Math.PI)*.77
    lantern(((i*327+3200+100*p-camera*.23)%1530+1530)%1530-90,295-p*344,.13+i%3*.04,i)
   }
   c.globalAlpha=1
   const offset=Math.round(camera*1.04)%840
   for(let j=-1;j<3;j++){
    const a=j*840-offset
    c.strokeStyle='#351b32';c.lineWidth=4;c.beginPath();c.moveTo(a,-46);c.quadraticCurveTo(a+420,166,a+840,-46);c.stroke()
    for(let i=1;i<=6;i++){
     const k=i/7,px=a+840*k
     if(px>-40&&px<1320)lantern(px,-46+424*k*(1-k),stage?.8:.61,i)
    }
   }
  }
  if(stage===2){
   for(let i=0;i<6;i++){
    const X=(i*415+Math.sin(t*.27+i)*170+300)%1850-250
    const fog=c.createRadialGradient(X,0,1,X,0,290)
    fog.addColorStop(0,'#c0ffe835');fog.addColorStop(1,'#a7f9ff00')
    c.save();c.translate(0,363+i*16);c.scale(1,.22);c.fillStyle=fog;c.fillRect(X-290,-290,580,580);c.restore()
   }
  }
  if(stage>=3){
   c.globalCompositeOperation='lighter'
   for(const X of [64,1216]){
    const g=c.createRadialGradient(X,329,0,X,329,226)
    g.addColorStop(0,'#ff671944');g.addColorStop(1,'#ef3a0800')
    c.globalAlpha=.69+.14*Math.cos(t*15)+.12*Math.sin(t*22)
    c.fillStyle=g;c.fillRect(X-226,103,452,452)
   }
  }
  c.restore()
  if(k>0&&k<1)rect(0,0,1280,720,'rgba(18,12,29,'+.32*Math.sin(Math.PI*k)+')')
 }
 // Two-tone bamboo blades on a pixel grid, with a narrow moonlit ridge.
 function bambooDrift(){
  const inks=['#133949','#22605c','#398172','#71aa86']
  for(let i=0;i<17;i++){
   const u=(t*(.042+.006*(i%4))+i*.371)%1
   const sway=t*1.6+i*7.8
   const px=(i*281+14200-camera*(i%3?.68:1.08)+u*285+Math.sin(sway)*26)%1420-64
   const py=u*802-42+Math.cos(sway)*7
   const size=i%3?1:2,dir=i%2?1:-1
   const tilt=Math.sin(sway*.83)*.58
   c.globalAlpha=(size===1?.62:.84)*Math.min(1,u*9,(1-u)*9)
   for(let j=0;j<12;j++){
    const x0=Math.round(px)+dir*(j-6)*size
    const y0=Math.round(py)+Math.round((j-6)*tilt+Math.pow(j-5,2)*.055)*size
    const h=j<2||j>9?1:j<4||j>7?2:3
    c.fillStyle=inks[0];c.fillRect(x0,y0,size,h*size)
    c.fillStyle=inks[h===1?1:2];c.fillRect(x0,y0,size,size)
    if(h===3){c.fillStyle=inks[3];c.fillRect(x0,y0,size,size);c.fillStyle=inks[1];c.fillRect(x0,y0+size,size,size)}
   }
  }
 }
 // Near-ground mist moves more quickly than the haze behind the fighters.
 function groundMist(){
  c.save()
  c.globalCompositeOperation='screen'
  for(let i=0;i<10;i++){
   const px=((i*319+24000+t*(i%2?23:-14)-camera*1.13)%2160+2160)%2160-440
   const py=666+24*Math.sin(i*5+t*.59)+i%3*12
   c.save();c.translate(px,py);c.scale(1,.075+.026*(i%3))
   const mist=c.createRadialGradient(0,0,0,0,0,345)
   mist.addColorStop(0,'#9fdfe520');mist.addColorStop(.52,'#72c6d010');mist.addColorStop(1,'#62adc400')
   c.fillStyle=mist;c.fillRect(-345,-345,690,690);c.restore()
  }
  c.restore()
 }
 // Hand-pixelled shale with a lit ridge, cool facets and contact shadow.
 const chips=[
  ['    hh     ','  hhaab    ',' haabbcc   ',' abbbcccd  ',' dcccccddd ','   ddddd   '],
  ['     hh  ','   hhaab ','  habbbc ',' hbbcccd ',' dccdddd '],
  ['  hha    ',' haabbh  ',' abccccb ','  ddddd  ']
 ]
 function shale(px,py,i){
  const rows=chips[i%3],size=i%4?1:2
  const ink={h:'#d19367',a:'#896275',b:'#604860',c:'#42354c',d:'#251f36'}
  c.save();c.translate(Math.round(px),Math.round(py))
  c.scale(i%2?-size:size,size)
  c.fillStyle='#160f2780';c.fillRect(-1,rows.length-1,rows[0].length+2,2)
  rows.forEach((row,j)=>{for(let n=0;n<row.length;n++)if(row[n]!==' '){
   c.fillStyle=ink[row[n]];c.fillRect(n,j,1,1)
  }})
  c.fillStyle=ink.d;c.fillRect(14,6,4,2);c.fillRect(-6,4,2,1)
  c.fillStyle=ink.b;c.fillRect(14,5,3,1);c.restore()
 }
 function leaves(){
  const area=route[wave],next=route[wave+1]
  const stage=next&&camera-area.at>next.span*.5?next.stage:area.stage
  c.save()
  if(stage===2){groundMist();bambooDrift();c.restore();return}
  for(let i=0;i<18&&stage!==4;i++){
   const px=(i*113+14000-camera*1.19)%1660-120
   const py=705+Math.sin(i*68)*12
   if(stage<2){
    c.fillStyle=stage?'#e790a4':'#bf4936'
    for(let j=0;j<4;j++)c.fillRect(px+14*Math.cos(j*i),py+5*Math.sin(j*6+i),7,3)
   }else{
    shale(px+Math.sin(i*97)*39,py,i)
   }
  }
  for(let i=0;i<43;i++){
   const u=(t*(.062+i%4*.009)+i*.347)%1
   const px=((i*191-camera*(i%3===0?1.28:.62)+u*480+Math.sin(i+u*19)*48)%1430+1430)%1430-75
   c.save();c.translate(px,stage>=3?745-u*805:u*820-70);c.rotate(i+t*2.2);c.scale(.4+Math.abs(Math.cos(i+t*2)),1)
   c.globalAlpha=.82;c.fillStyle=[['#ffaa54','#e04e40','#ff8060'],['#ffadc3','#e585ab','#ffd9bb'],['#66aa7e','#acd088','#81d4b0'],['#ff7c35','#ffcd70','#fc4436'],['#ffb446','#ff5c25','#ffdb86']][stage][i%3]
   const n=stage>=3?1:i%3===0?4:2
   c.fillRect(-n*2,-n*.5,n*4,n);c.fillRect(-n,-1.5*n,n*2,n);c.restore()
  }
  c.restore()
 }
 function hud(){
  if(!sandRun)leaves()
  const area=route[wave],alive=foes.filter(e=>e.hp).length
  c.save()
  c.translate(1254,22);c.scale(.7,.7);c.translate(-1254,-22)
  rect(896,22,358,86,'#161127ed');rect(896,22,4,86,'#fdb865')
  label((sandRun?'2-':'1-')+(area.stage+1)+'　'+names[area.stage],916,49,21,'#ffe5af','left')
  label('復活 × '+revives,1233,49,18,'#fbc384','right')
  label(area.name,916,79,18,'#fff2df','left')
  label(area.boss?(foes[0].hp?'HP '+foes[0].hp:'援軍 × '+alive):cleared?'區域安全':'敵人 × '+alive,1233,79,18,cleared?'#84f7d3':'#ffb58d','right')
  rect(918,91,312,4,'#645064')
  const progress=area.boss?foes[0].hp/foes[0].max:clamp(camera/end,0,1)
  if(progress>0)rect(918,91,312*progress,4,area.boss?'#ff6550':'#ffae56')
  if(!area.boss)for(const r of route){
   c.save();c.translate(918+312*r.at/end,93);c.rotate(Math.PI/4);rect(-4,-4,8,8,r.at<=camera?'#ffe6ae':'#ad8d95');c.restore()
  }
  c.restore();c.save()
  if(noticeTime>0){
   c.globalAlpha=Math.min(1,noticeTime*3)
   rect(492,124,296,60,'#181027cd')
   label('◆　'+area.name+'　◆',640,163,26,'#ffe2ae')
  }
  if(cleared&&!round){
   const upcoming=route[wave+1]
   const dest=upcoming.boss?names[upcoming.stage]:upcoming.name
   c.font='900 18px monospace'
   const width=Math.max(84,Math.ceil(c.measureText(dest).width))
   c.translate(1244+7*Math.sin(t*5),357)
   const left=-width-114
   c.fillStyle='#211631de';c.beginPath();c.moveTo(left,-30);c.lineTo(-32,-30);c.lineTo(0,0);c.lineTo(-32,30);c.lineTo(left,30);c.closePath();c.fill()
   label('GO',left+29,8,22,'#ffb354')
   label(dest,left+64+width/2,7,18)
   c.strokeStyle='#ffd484';c.lineWidth=4;c.beginPath();c.moveTo(-32,-9);c.lineTo(-23,0);c.lineTo(-32,9);c.stroke()
  }
  c.restore()
 }

 function clock(sec){
  const seconds=Math.floor(sec)
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
 }
 function result(){
  const won=round==='通關'
  rect(0,0,1280,720,'#120e2399')
  rect(444,234,392,252,'#191426f5');rect(444,234,392,3,'#ffb55a')
  label(won?sandRun?'王陵前哨・突破':'第一章・通關':'倒下了',640,279,28,'#ffe1a4')
  const rows=[['總殺敵數',kills],['使用技能次數',casts],['消耗時間',clock(elapsed)],[sandRun?'關卡':'最佳紀錄',sandRun?'第二章・前哨':best?clock(best):'—']]
  rows.forEach(([k,v],i)=>{
   label(k,483,316+i*31,17,'#d5cbdf','left');label(String(v),796,316+i*31,19,'#ffe4b1','right')
  })
  rect(480,429,320,1,'#6b5161')
  label(won?sandRun?'Enter 返回主畫面':(saveFailed?'存檔失敗 · Enter 返回':'已存檔　·　Enter 返回主畫面'):revives?'Enter　復活 × '+revives:sandRun?'Enter　重新挑戰砂海殘照':'Enter　重新挑戰第一章',640,464,17,'#ffb461')
 }
 return {start,enter,step,follow,scenery,hud,result,saved,skill(){casts++},time(dt){elapsed+=dt},
  get camera(){return camera},get end(){return end},get stats(){return {kills,casts,elapsed,best}}}
})()
