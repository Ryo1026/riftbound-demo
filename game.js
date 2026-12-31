let sentinelChallenge=false,sandRun=false,scorpChallenge=false,venom=0,poisonHits=0
const heroRearBounds=[[16,20,111,135,130],[126,26,262,129,124],[276,60,418,131,126]]
const hurtBounds=[[54,442],[468,1016],[1085,1450]]
let homeOpen=false
let campaignRun=false,transitioning=false
const captainKO=new Image()
captainKO.src='captain-ko.png'
let rearFace=0
const $=s=>document.querySelector(s),c=$('canvas').getContext('2d'),a=new Image(),d=$('dialog'),init='KeyW KeyA KeyS KeyD KeyJ KeyK KeyL'.split(' '),names='上 左 下 右 攻擊 跳躍 防禦'.split(' ')
a.src='atlas.png'
const stride=new Image()
stride.src='stride.png'
const body={half:26,height:121,depth:15},post={half:20,height:124,depth:14}
const shieldBody={half:37,height:152,depth:19}
// Standing torso and boots only. Hammer reach is handled by lionZone.
const lionBody={half:50,height:162,depth:23}
function foeBox(e){return e?.boss?lionBody:e?.sentinel?shieldBody:post}
const punch={reach:115,depth:27,bottom:52}
const uppercut={reach:74,depth:19,bottom:52}
const emberMotion=new Image(),emberBasic=new Image()
const emberFrames=[
 [51,36,316,360,128,-12],[430,36,375,361,128,3],[844,39,392,359,128,18],
 [42,446,318,359,129,-9],[446,446,292,356,127,-8],[862,498,343,304,111,-10],
 [51,888,303,347,128,-8],[411,854,405,355,130,21],[865,853,325,382,144,-8],
 [74,60,420,510,144,-11],[670,67,515,507,143,1],[67,705,419,490,145,-9],[669,731,486,399,119,-2]
]
emberFrames.push(
 [82,68,408,504,139,-7],[661,68,499,506,139,0],[77,700,483,493,137,7],[651,722,569,471,130,9],
 [83,66,434,461,122,-12],[670,92,462,475,126,-12],[65,718,468,476,128,-3],[691,731,480,459,126,-10])
const barrageArt=new Image(),jumpArt=new Image()
barrageArt.src='barrage.png';jumpArt.src='ember-air.png'
emberMotion.src='ember-motion.png'
emberBasic.src='ember-basic.png'
function heavyFrame(left){return left>.285?0:left>.200001?1:left>.09?2:3}
function emberSprite(g,i,k=1){
 const img=i>=17?jumpArt:i>=13?barrageArt:i<9?emberMotion:emberBasic
 if(!img.naturalWidth)return
 const [sx,sy,w,h,height,shift]=emberFrames[i],size=height*k
 drawFighterSprite(g,'EMBER',img,sx,sy,w,h,shift*k-size*w/h/2,-size,size*w/h,size)
}
function rushPose(left){return left>.20?0:1}
const impactArt=new Image()
impactArt.src='impact.png'
const hurtArt=new Image(),BREAK_TIME=.75,DASH_WIND=.2
hurtArt.src='hurt.png'
let unlimited=false,breath=0
const freeMP=()=>unlimited&&!duel
function drawHurt(bot,pose){
 const [left,right]=hurtBounds[pose]
 const w=(right-left)*.32
 drawFighterSprite(c,'EMBER',hurtArt,left,bot?512:0,right-left,512,-w/2+(bot?0:[-8,0,-2][pose]),pose===1?-134:bot?-154:-150,w,164)
}
const BLOCK_TIME=.12
let blockTime=0,breakDir=0,broken=0,rush=false
let lotusAfter=null
const lotus={wind:.75,rx:265,ry:265/3.4}
const rushBox={reach:102,depth:25,bottom:52}
const kickBox={reach:69,depth:23,bottom:42,height:38}
function attackBox(){return monk&&z&&!rush?kickBox:rush?rushBox:!raika&&step===3?uppercut:punch}
let gait=0
function strideIndex(){return (run?2:0)+Math.floor(gait)}

function readSave(name){
 try{return localStorage[name]}catch{return undefined}
}
function writeSave(name,value){
 try{localStorage[name]=value}catch{console.warn('無法儲存遊戲設定或進度',name)}
}
function readKeys(){
 try{
  const saved=JSON.parse(readSave('riftkeys')||'null')
  if(Array.isArray(saved)&&saved.length===init.length&&new Set(saved).size===init.length&&
     saved.every(code=>typeof code==='string'&&/^[A-Za-z0-9]+$/.test(code)))return saved
 }catch{}
 return init.slice()
}
let keys=readKeys(),held=[],bind=-1,paused=false,debug=false
const enemyArt=new Image()
enemyArt.src='bandit.png'
const skills=[
 ['烈焰拳',15,.30,'block'],['昇龍焰',25,.48,'break'],['炎突',20,Infinity,'block'],['紅蓮爆破',60,1.19,'pierce']
]
let duel=false,enemy,cast,shots,notice,noteTime,air,guiding=false,downTap,round
const captain=new Image(),gate=new Image()
captain.src='captain.png';gate.src='gate.png'
let story=false,wave=0,revives=2,foes=[],attackDelay=0,stageTime=0,cleared=false
const checkpoint=()=>0
function focusFoe(e,fn){
 const prev=[enemy,tx,ty,shake]
 enemy=e;tx=e.x;ty=e.y;shake=e.shake
 try{return fn()}finally{
  e.x=tx;e.y=ty;e.shake=shake
  ;[enemy,tx,ty,shake]=prev
 }
}
function eachFoe(fn){
 if(!story)return fn()
 for(const e of foes)if(e.hp>0)focusFoe(e,fn)
}
function beginWave(index,carry=false){
 const H=hp,M=mp
 wave=index;story=duel=true;reset()
 stageTime=0;attackDelay=.6;cleared=false
 const boss=wave===3
 x=wave===0||boss?310:600
 if(carry&&!boss){hp=Math.min(maxHP,H+25);mp=Math.min(100,M+20)}
 else mp=100
 const max=boss?320:[85,76,70][wave]
 foes=(boss?[[976,562]]:[[[980,562]],[[1080,510],[138,625]],[[1085,470],[130,553],[1140,666]]][wave]).map(([X,Y],i)=>({...enemy,x:X,y:Y,shake:0,face:X>x?-1:1,wait:.65+i*.45,hp:max,max,boss,pattern:0,pressure:0}))
 enemy=foes[0];tx=enemy.x;ty=enemy.y
 $('#story').textContent='退出闖關';$('#duel').hidden=true
 $('#reset').title='返回存檔點'
 message(['守住市集','左右夾擊','突破包圍','存檔點 · 赤獅關'][wave])
}
function leaveStory(){
 campaignRun=false
 story=duel=false;foes=[];cleared=false
 $('#duel').hidden=false
 $('#duel').textContent='挑戰敵人';$('#story').textContent='第一章';$('#reset').title='重置';reset()
}
function retry(){
 if(campaignRun){
  if(round==='通關'){$('#homeBtn').click();return}
  if(!revives)return campaignStage.start()
 }
 if(!story)return reset()
 if(round==='通關')return leaveStory()
 if(round==='落敗'&&revives){
  const saved=foes;revives--;reset();foes=saved;enemy=foes.find(e=>e.hp)||foes[0]
  x=wave===3?310:600;mp=100;protection=1.6;attackDelay=1.2
  for(const e of foes){e.wind=e.swing=0;e.wait=.75}
  message('復活 · 短暫無敵');return
 }
 revives=2;beginWave(checkpoint())
}
function chapterTick(dt){
 if(campaignRun)return campaignStage.step(dt)
 stageTime+=dt;attackDelay=dec(attackDelay,dt)
 if(!foes.some(e=>e.hp)){
  if(cast?.n===12||cast?.n===10&&cast.hit)return
  if(wave===3){round='通關';return}
  if(!cleared){
   cleared=true;shots=[];counterReady=false;nextIce=false;clashes=[];blooms=[];mirror=mirrorBurst=melt=null;cast=null;clearInput();message('區域安全 · 向右前進')

  }
  if(x>1150){beginWave(wave+1,true);return}
 }
 enemy=foes.filter(e=>e.hp).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]||foes[0]
 tx=enemy.x;ty=enemy.y;shake=enemy.shake
}
function chapterAI(dt){
 for(let i=0;i<foes.length;i++){
  const a=foes[i];if(!a.hp)continue
  if(campaignRun&&campaignStage.enter(a,dt))continue
  for(const b of foes.slice(i+1)){
   if(!b.hp||Math.abs(a.x-b.x)>38+foeBox(a).half+foeBox(b).half||Math.abs(a.y-b.y)>6+foeBox(a).depth+foeBox(b).depth)continue
   const push=(a.y>b.y?1:-1)*dt*56
   if(!a.iceTime)a.y=clamp(a.y+push,464,680)
   if(!b.iceTime)b.y=clamp(b.y-push,464,680)
  }
  focusFoe(a,()=>{
   bot(dt)
   const box=foeBox(a),gap=body.half+box.half
   if(!phasing()&&!returnIntangible()&&!thunderMoving()&&!slide&&!down&&!a.down&&z<48&&a.height<48&&Math.abs(y-ty)<body.depth+box.depth&&Math.abs(x-tx)<gap)x=tx+Math.sign(x-tx||1)*gap
  })
 }
}
function chapterDraw(){
 const list=foes.filter(e=>e.hp||e.fade||e.boss)
 for(const target of [...list,{player:true,y}].sort((a,b)=>a.y-b.y)){
  if(target.player){actor(false);continue}
  focusFoe(target,()=>{
   actor(true);if(!target.hp)return;burnFX()
   if(!target.boss){const overhead=target.sentinel?174:145;rect(tx-37,ty-overhead-target.height,74,7,'#160f22');rect(tx-35,ty-overhead+2-target.height,70*enemy.hp/target.max,3,'#ff735e')}
  })
 }
 if(cleared&&!campaignRun)label('向右前進  ▶',1152,412,24,'#ffdf71')
}
function chapterHud(){
 if(campaignRun)return campaignStage.hud()
 rect(898,18,360,96,'#130e23da');rect(898,18,4,96,'#fbb357')
 label('1-1  '+(wave===3?'赤獅關':'黃昏市集')+'  ·  復活 ×'+revives,1078,45,19)
 if(wave===3){
  label('傭兵團長 · 赤獅   '+enemy.hp+' / 320',1078,77,19,'#ffc477')
  rect(920,88,316,10,'#4c2844');rect(920,88,316*enemy.hp/320,10,'#f0644c')
 }else label('第 '+(wave+1)+' / 3 波    剩餘 '+foes.filter(e=>e.hp).length+' 人',1078,88,22,'#ffcf7d')
}
function chapterMenu(){
 if(!story&&typeof campaignStage!=='undefined')return homeOpen?window.launchCampaign():$('#campaign').click()
 if(campaignRun){$('#homeBtn').click();return}
 if(story){leaveStory();return}
 guiding=true;held=[];clearInput()
 $('#resume').hidden=!checkpoint()
 $('#chapter').showModal()
}
$('#story').onclick=chapterMenu
$('#chapter').onclose=()=>guiding=false
$('#closeChapter').onclick=()=>$('#chapter').close()
function enterChapter(index){
 $('#chapter').close();guiding=false;revives=2;beginWave(index)
}
$('#fromStart').onclick=()=>enterChapter(0)
$('#resume').onclick=()=>enterChapter(checkpoint())

const maxHP=200,actionArt=new Image()
actionArt.src='aerial.png'
const brakes=new Image(),BRAKE=.16,SLIDE=.34
brakes.src='brakes.png'
let dashBrake=0,dashBrakeFace=1,brake=0,depthSpeed=0,releaseTime=0,lastRun=0
const depthInput=()=>Number(!!held[2])-Number(!!held[0])
function slowMove(left,dt,total,speed){
 const h=Math.min(dt,left)
 return speed*h*(left-h/2)/total
}
function startBrake(i){
 if((i!==1&&i!==3)||z||v||slide||dashAirAttack||cast||atk||guard||stun||down||falling)return false
 const old=run||(releaseTime>0?lastRun:0)
 if(!old||i===old)return false
 f=old===3?1:-1;held[old]=false
 run=last=releaseTime=0;brake=BRAKE;moving=false
 depthSpeed=depthInput()*170
 return true
}
let slide=0,dashJump=false,airDepth=0,airSpeed=0,dashAirAttack=0,dashAirHit=false,aim=0
function stopMotion(){
 rising=null
 dashBrake=0
 brake=depthSpeed=lastRun=releaseTime=0;slide=airDepth=airSpeed=dashAirAttack=aim=0;dashJump=dashAirHit=false
}
const AIR_HIT=.20+1e-9
function actionKey(i){
 if(slide||dashAirAttack)return true
 if(stun||broken||falling||cast||down||atk)return false
 if(dashJump&&i===4&&!(raika&&(held[6]||prefix))){
  dashAirAttack=(monk||raika) ? .33 : .27;dashAirHit=false;return true
 }
 if(run&&held[run]&&!z&&!v&&(i===6||i===5)){
  f=run===3?1:-1;run=last=0;clearInput();depthSpeed=depthInput()*170
  if(i===6){slide=SLIDE;protection=Math.max(.2,protection)}
  else{dashJump=true;airDepth=depthSpeed;airSpeed=f*470;v=650*Math.sqrt(.7)}
  return true
 }
 return false
}
function aerialTick(dt,travel=dt){
 if(slide){
  x+=slowMove(slide,dt,SLIDE,f*740)
  y=clamp(y+slowMove(slide,dt,SLIDE,depthSpeed),464,680)
  slide=dec(slide,dt)
 }
 if(brake){
  x+=slowMove(brake,dt,BRAKE,f*470)
  y=clamp(y+slowMove(brake,dt,BRAKE,depthSpeed),464,680)
  brake=dec(brake,dt)
 }
 if(airDepth&&(z||v>0))y=clamp(y+airDepth*travel,464,680)
 if(airSpeed&&(z||v>0))x+=airSpeed*travel
 if(dashAirAttack){
  dashAirAttack=dec(dashAirAttack,dt)
  if(!dashAirHit&&dashAirAttack<=AIR_HIT){
   eachFoe(()=>{
    const d=(tx-x)*f
    if(d>=-18&&d<=105&&Math.abs(ty-y)<39&&enemy.height<z+108&&!enemy.protect){
     land(monk||raika?24:28,114,390,f,0,false,'break',150);dashAirHit=true
    }
   })
  }
 }
}
function lightning(){
 if(campaignRun)return campaignStage.scenery()
 if(story&&wave===3)return
 const phase=t%3.8
 const intensity=.22+.12*Math.cos(t*6)+(phase<.45?Math.pow(Math.cos(phase*20),4)*.64:0)
 const path=[[846,0],[872,12],[904,16],[932,41],[990,65],[989,74],[1017,95],[1033,104],[1106,98]]
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=intensity;c.shadowColor='#27ecff';c.shadowBlur=14
 c.strokeStyle='#62ecff';c.lineWidth=3;c.beginPath()
 for(let j=0;j<path.length;j++){
  const [X,Y]=path[j]
  if(j){const [px,py]=path[j-1];for(let k=1;k<7;k++)c.lineTo(px+(X-px)*k/7,py+(Y-py)*k/7+4*Math.sin(k*31+j*12+Math.floor(t*19)))}
  c.lineTo(X,Y)
 }
 c.stroke()
 if(phase<.45){c.lineWidth=1.5;c.beginPath();c.moveTo(933,41);c.lineTo(918,48);c.lineTo(923,54);c.lineTo(891,65);c.moveTo(990,65);c.lineTo(987,51);c.lineTo(999,42);c.lineTo(994,32);c.stroke()}
 c.restore()
}

let bowChallenge=false,fragments=[]
// Ground-plane footprints sampled where combat actually tests targets.
// Key by projectile or skill. Short dashed echoes keep one-tick events readable.
const skillZones=new Map()
let zoneClock=0
function traceZone(key,name,X,Y,rx,ry,height,shape='box',mode='hit',dir=1){
 if(debug)skillZones.set(key,{name,X,Y,rx,ry,height,shape,mode,dir,at:zoneClock})
}
function drawSkillZones(){
 const colors={hit:'#ff804b',lock:'#cf95ff',ward:'#63eaff'}
 const labels=[]
 // A live decoy can be inspected even if F2 was enabled after casting.
 const zones=[...skillZones.values()]
 if(mirror)zones.push({name:'冰鏡遁・受擊爆裂',X:mirror.x,Y:mirror.y,...mirrorRange,height:'<'+mirrorRange.height,shape:'oval',mode:'hit',at:zoneClock,preview:true})
 for(const q of zones){
  const age=zoneClock-q.at,color=colors[q.mode]
  c.save();c.translate(q.X,q.Y)
  c.strokeStyle=color;c.lineWidth=2;c.fillStyle=color+'35'
  if(q.preview){c.fillStyle=color+'16';c.lineWidth=1.5}
  if(age>0){c.setLineDash([6,4]);c.globalAlpha=.85*(1-age/.12)}
  c.beginPath()
  if(q.shape==='oval')c.ellipse(0,0,q.rx,q.ry,0,0,Math.PI*2)
  else if(q.shape==='sector'){
   c.scale(q.dir,1);c.moveTo(0,0);c.arc(0,0,q.rx,-moonRange.half,moonRange.half);c.closePath();c.scale(q.dir,1)
  }else c.rect(-q.rx,-q.ry,q.rx*2,q.ry*2)
  c.fill();c.stroke()
  c.setLineDash([])
  const offset=q.shape==='sector'?q.dir*q.rx/2:0
  const lx=clamp(q.X+offset,88,1192)
  let ly=Math.min(704,q.Y+q.ry+17)
  while(labels.some(([a,b])=>Math.abs(lx-a)<150&&Math.abs(ly-b)<17))ly-=18
  labels.push([lx,ly])
  label(q.name+(q.height==='鎖定'?'':'  Z'+q.height),lx-q.X,ly-q.Y,13,color)
  c.restore()
 }
 if(cast?.marks&&!cast.hit)eachFoe(()=>{
  if(cast.marks.get(enemy))label('◇ 鎖定',tx,ty-enemy.height-145,15,colors.lock)
 })
 label('橘：傷害　紫：鎖定　藍：護身　虛線：剛結束',28,161,15,'#fff2d5','left')
}

function restart(){
 skillZones.clear()
 lotusAfter=null
 spentDive=false
 fragments=[]
 venom=poisonHits=0;if(!duel||story)bowChallenge=scorpChallenge=sentinelChallenge=false
 Object.assign(playerCharge,{pulses:0,lock:0,clock:0,zapTime:0})
 counterReady=false;nextIce=false;clashes=[]
 $('#swap').hidden=duel
 iceTime=flipTime=landingTime=ward=0;insideWard.clear();shards=[];blooms=[];mirror=mirrorBurst=melt=null
 stopMotion()
 rearFace=0;blockTime=0;broken=0;rush=false;breath=0;if(duel)unlimited=false
 enemy={archer:bowChallenge,sentinel:sentinelChallenge,scorpion:scorpChallenge,hp:sentinelChallenge?135:scorpChallenge?75:160,face:-1,wind:0,wait:.65,swing:0,height:0,vy:0,walk:false}
 Object.assign(enemy,{guard:0,broken:0,heavy:false,charge:0,down:0,protect:0,flash:0,burn:0,ticks:0});clearInput();down=protection=0;falling=false;bursts=[];cast=null;shots=[];notice='';air=noteTime=downTap=0;round=''
}
function message(s){notice=s;noteTime=.85}
const fireArt=new Image(),fallArt=new Image()
fireArt.src='fire.png';fallArt.src='fall.png'
let prefix,dirKey,dirTime,finishTime,pending,down,protection,falling,bursts
function clearInput(){
 prefix=dirTime=finishTime=downTap=0;dirKey=-1;pending=null
}
const dashSpeed={x:648,y:168}
function dashCost(b,dt){
 if(freeMP())return
 b.clock+=dt
 while(b.clock>=.2-1e-9){
  b.clock-=.2
  mp=Math.max(0,mp-2)
  if(mp<1e-8){mp=0;endDash();return}
 }
}
// Integrate each constant acceleration segment, splitting at zero and cruise speed.
function steer(speed,target,limit,dt){
 let distance=0
 if(speed*target<0||target===0){
  const stop=Math.abs(speed)*.12/limit
  if(stop>dt){
   const next=speed*(1-dt/stop)
   return [next,(speed+next)*dt/2]
  }
  distance=speed*stop/2;dt-=stop;speed=0
 }
 if(speed===target)return [target,distance+target*dt]
 const ramp=Math.abs(target-speed)*.16/limit
 const span=Math.min(ramp,dt)
 const next=span===ramp?target:speed+(target-speed)*span/ramp
 return [next,distance+(speed+next)*span/2+target*(dt-span)]
}
function moveDash(b,dt){
 const [vx,dx]=steer(b.vx,b.dir*dashSpeed.x,dashSpeed.x,dt)
 const [vy,dy]=steer(b.vy,(Number(!!held[2])-Number(!!held[0]))*dashSpeed.y,dashSpeed.y,dt)
 x=clamp(x+dx,66,1214);y=clamp(y+dy,464,680)
 b.vx=(x===66&&vx<0||x===1214&&vx>0)?0:vx
 b.vy=(y===464&&vy<0||y===680&&vy>0)?0:vy
 f=Math.sign(b.vx)||b.dir
 dashCost(b,dt)
}
function endDash(manual=false){
 // Visual recovery only. A follow-up action can start immediately.
 if(manual){dashBrake=BRAKE;dashBrakeFace=f}
 cast=null;clearInput();run=0;message(mp>0?'炎突結束':'MP 耗盡')
}
const barrageSkill=['炎獄連打',35,.91]
const punches=[.12,.22,.32,.42,.52,.73]
function barrageTick(b,dt){
 const elapsed=Math.min(b.time,.73)-Math.min(b.time-dt,.73)
 let advance=elapsed*114
 eachFoe(()=>{
  const d=(tx-x)*f
  if(d>=0&&!enemy.down&&Math.abs(ty-y)<39)advance=Math.min(advance,Math.max(0,d-53))
 })
 x=clamp(x+advance*f,66,1214)
 while(b.punch<punches.length&&b.time+1e-9>=punches[b.punch]){
  const last=++b.punch===6,reach=last?123:104
  if(debug)traceZone(11,'炎獄連打 '+b.punch,x+f*reach/2,y,reach/2,39,'<105')
  clearProjectiles((d,l,h)=>d>=0&&d<=reach&&l<39&&h<120)
  let nearest=Infinity,target=null
  eachFoe(()=>{
   const d=(tx-x)*f
   if(enemy.hp&&!enemy.protect&&!enemy.down&&enemy.height<105&&Math.abs(ty-y)<39&&d>=0&&d<=reach&&d<nearest){
    nearest=d;target=enemy
   }
  })
  if(target)eachFoe(()=>{
   if(enemy!==target)return
   if(last)land(18,145,420,f,0,true,'break',210)
   else{
    land(5,10,0,f,0,false,'block')
    freeze=Math.min(freeze,.012)
   }
  })
 }
}
// Local to the leading knuckles. The last sparks continue after the hand retracts.
function barrageFlame(g,age){
 const u=clamp(age/.18,0,1),pulse=Math.sin(Math.PI*u)
 const fade=1-u*u
 g.save();g.translate(80+15*u,-65-5*u)
 g.globalAlpha=fade
 g.save()
 g.scale(.76+.28*pulse,.78+.42*pulse)
 g.globalAlpha*=Math.min(1,(1-u)*2)
 g.shadowColor='#ff5414';g.shadowBlur=10
 // Two asymmetric tongues sweep back along the glove.
 for(const side of [-1,1]){
  g.save();g.scale(1,side)
  const curl=side<0?1:.72
  for(const [scale,color] of [[1,'#c9240c'],[.86,'#ff6812'],[.63,'#ffbd24'],[.37,'#fff6af']]){
   const lift=(10+9*Math.sin(17*u+side))*curl
   g.fillStyle=color;g.beginPath()
   g.save();g.translate(10,0);g.scale(scale,.44+.56*scale);g.translate(-10,0)
   g.moveTo(10,-3)
   g.bezierCurveTo(21+scale*16,-2,20+scale*12,-24*scale,1,-14-16*scale)
   g.quadraticCurveTo(-12,-28*scale,-22,-25-lift)
   g.quadraticCurveTo(-19,-24,-11,-20)
   g.bezierCurveTo(-30,-25,-32,-14-lift,-36+u*18,-10-lift)
   g.quadraticCurveTo(-27,-11,-15,-13)
   g.bezierCurveTo(-2,-18,14,-14,10,-3)
   g.fill();g.restore();g.shadowBlur=0
  }
  g.restore()
 }
 g.restore()
 // Short luminous crescent at impact, followed by tapered flying embers.
 g.save();g.globalAlpha*=Math.min(1,(1-u)*2);g.translate(12+14*u,0)
 for(const [w,color] of [[18,"#ff6818"],[13,"#ffb325"],[7,"#fff7a0"]]){
  g.fillStyle=color;g.beginPath();g.moveTo(-9,-w);g.quadraticCurveTo(8,-w*.65,w+4,0);g.quadraticCurveTo(6,w*.8,-9,w);g.quadraticCurveTo(5,0,-9,-w);g.fill()
 }
 g.restore()
 g.save();g.translate(5+25*u,0);g.scale(.6+pulse,.6+pulse)
 g.fillStyle='#fffbd0';g.beginPath();g.moveTo(-10,-25)
 g.quadraticCurveTo(29,0,-10,25);g.quadraticCurveTo(17,0,-10,-25);g.fill();g.restore()
 for(let j=0;j<16;j++){
  const angle=(j*2.4)%3.8-1.9,r=16+(j%5)*3+u*(28+j%4*12)
  g.save();g.rotate(angle);g.translate(r,0)
  g.rotate(.17*Math.sin(j+u*14));g.fillStyle=['#ff5c12','#ffb627','#fff7b0'][j%3]
  g.beginPath();g.moveTo(-3-j%4,0);g.lineTo(0,-1.5);g.lineTo(3+5*pulse,0);g.lineTo(0,1.5);g.fill()
  g.restore()
 }
 g.restore()
}
function drawBarrage(g,time){
 const strike=punches.filter(t=>time+1e-9>=t).length
 const age=strike?time-punches[strike-1]:0
 const pose=!strike||time>=.84||time>=.61&&time<.73?13:strike===6?16:14+(strike-1)%2
 g.save()
 if(strike&&strike<6&&time<.61){
  for(let j=0;j<3;j++){
   const p=(age*9+j/3)%1
   g.save();g.translate(12+p*40,(j-1)*15);g.globalAlpha=.23*(1-p)
   emberSprite(g,14+(strike+j)%2);g.restore()
   g.globalAlpha=.8*(1-p);g.fillStyle=j%2?'#ff7631':'#ffcf77'
   g.fillRect(48+p*51,-82+(j-1)*16,25*(1-p),3)
  }
 }
 g.globalAlpha=1;emberSprite(g,pose)
 if(strike===6)barrageFlame(g,age)
 g.restore()
 return true
}
function startCast(n,dir){
 if((n===14&&(!z||spentDive))||(n===13&&(z||v>0)))return
 if(n===12?!monk:n===11?(raika||monk):n>=8?!raika:raika||monk!==(n>=4))return
 const [name,cost,duration]=n===13||n===14?moonSkills[n-13]:n===12?iceSkills[4]:n===11?barrageSkill:n===10?stormSkill:n===9?returnSkill:n===8?thunderSkill:monk?iceSkills[n-4]:skills[n]
 if(!freeMP()&&mp<cost){message('MP 不足 · '+cost);return}
 const paid=n===9||freeMP()?0:cost
 if(campaignRun)campaignStage.skill()
 f=dir;mp-=paid;cast={n,paid,duration,time:0,hit:false,dir,count:1,extra:0,nextHit:0};atk=queued=0
 if(n===13||n===14){
  run=last=airDepth=airSpeed=depthSpeed=flipTime=0;dashJump=rush=false
  if(n===14){spentDive=true;v=0;cast.struck=new Set();cast.drag=new Set()}
 }
 if(n===11){cast.punch=0;run=last=0;rush=false}
 if(n===9||n===10||n===12){run=last=0;rush=false}
 if(n===8){run=last=0;rush=false;Object.assign(cast,{origin:x,marks:new Map()})}
 message(name);guard=moving=false
 if(n===2)Object.assign(cast,{vx:dir*dashSpeed.x,vy:depthInput()*dashSpeed.y,clock:0})
 if(n===7){
  cast.origin=x;run=0
  melt=null;mirror={x,y,dir,life:2}
 }
 if(n===1){v=600;airSpeed=dir*175;airDepth=0;rising={target:null}}
}
let rising=null
const chaseArt=new Image()
chaseArt.src='chase.png'
function chaseCommand(){
 clearInput()
 const target=rising.target
 if(!target||!target.hp||target.down||target.protect||!z||cast?.chase)return
 if(mp<10&&!freeMP()){message('MP 不足 · 10');return}
 if(!freeMP())mp-=10
 if(campaignRun)campaignStage.skill()
 cast={n:1,chase:true,target,time:0,duration:.32,hit:false,dir:f}
 rising.target=null
 atk=queued=airSpeed=0
 v=0
 message('昇龍焰・追尾')
}
function chaseTick(b,dt){
 if(b.hit)return
 eachFoe(()=>{
  if(enemy!==b.target||!enemy.hp||enemy.down||enemy.protect)return
  const dx=tx-x
  if(Math.abs(dx)>4)f=Math.sign(dx)
  x=clamp(x+clamp(dx-f*74,-1200*dt,1200*dt),66,1214)
  y=clamp(y+clamp(ty-y,-320*dt,320*dt),464,680)
  z+=clamp(Math.max(25,enemy.height)-z,-700*dt,700*dt)
  if(debug&&b.time>=.11)traceZone('chase','追尾',x+f*63.5,y,63.5,42,Math.round(z)+'±100')
  if(b.time>=.11)clearProjectiles((d,l,h)=>d>=0&&d<=127&&l<42&&Math.abs(z-h)<100)
  if(b.time>=.11&&(tx-x)*f>=0&&(tx-x)*f<=127&&Math.abs(y-ty)<42&&Math.abs(z-enemy.height)<100){
   b.hit=true
   land(20,38,295,f,0,true,'break',170)
  }
 })
}
function command(i){
 if(air&&i===5&&z>10){air=stun=airSpeed=0;falling=false;v=190;flipTime=.19;message('空中受身');return true}
 if(stun||down||falling)return true
 if(raika)return thunderCommand(i)
 if(monk)return frostCommand(i)
 if(cast?.n===2){
  if(i===5||i===6)endDash(true)
  else if(i===1||i===3)cast.dir=i===3?1:-1
  return true
 }
 if(i===6){aim=0;prefix=.4;dirTime=finishTime=downTap=0;return true}
 if(i<4){
  if(prefix||held[6]||dirTime){
   if((i===0||i===2)&&dirTime&&(dirKey===1||dirKey===3))aim=i===0?-1:1
   else{dirKey=i;aim=0}
   dirTime=.4;finishTime=downTap=0
  }
  return !!cast
 }
 if(i!==4&&i!==5)return !!cast
 const dir=dirTime?dirKey:held[6]?[1,3,2,0].find(k=>held[k]):undefined
 let n=-1,face=f
 if(i===4&&rising&&(held[6]||prefix||finishTime)){
  if(!finishTime)chaseCommand()
  else clearInput()
  return true
 }
 if(i===4&&finishTime&&downTap===5)n=3
 else if(i===5&&(held[6]||prefix)&&dir!==1&&dir!==3){
  downTap=5;finishTime=.4;return true
 }else if(dir===0&&i===4)n=1
 else if(dir===2&&i===4)n=11
 else if(dir===1||dir===3){face=dir===3?1:-1;n=i===4?0:2}
 if(cast?.n===0&&i===4&&(n===0||n<0)){
  if(cast.count+cast.extra<3)cast.extra++
  dirTime=prefix=0
  return true
 }
 if(n<0)return !!(held[6]||cast)
 if(n!==0||!dirTime)aim=0
 prefix=dirTime=finishTime=downTap=0
 if(cast||z||v>0){pending={n,face,ttl:.8};message('預輸入 · '+(n===11?barrageSkill:skills[n])[0])}
 else startCast(n,face)
 return true
}
function advanceInput(dt){
 prefix=dec(prefix,dt);dirTime=dec(dirTime,dt);finishTime=dec(finishTime,dt)
 if(!pending)return
 pending.ttl-=dt
 if(pending.ttl<=0)pending=null
 else if(!cast&&!stun&&!down&&!z&&v<=0){
  let {n,face}=pending;pending=null;startCast(n,face)
 }
}
const FADE_TIME=.85
function defeat(){
 if(!enemy.boss){
  enemy.fade=FADE_TIME
  enemy.guard=enemy.broken=enemy.burn=enemy.flash=enemy.wind=enemy.swing=enemy.down=0
 }
 if(!story)round='勝利'
}
function ignite(blocked=false){
 enemy.burn=blocked ? .5 : 1;enemy.ticks=0;enemy.burnTicks=blocked?4:8
}
function status(dt){
 blockTime=dec(blockTime,dt)
 x+=breakSlide(broken,dt,breakDir);broken=dec(broken,dt);
 down=dec(down,dt);protection=dec(protection,dt)
 eachFoe(()=>{
 if(story)shake=dec(shake,dt)
 if(enemy.recoil>0){
  tx=clamp(tx+slowMove(enemy.recoil,dt,.18,enemy.recoilSpeed),70,1210)
  enemy.recoil=dec(enemy.recoil,dt)
  if(!enemy.recoil&&enemy.hp&&duel){
   enemy.down=.66;enemy.protect=.88
   enemy.wind=enemy.swing=enemy.guard=enemy.pressure=0
   enemy.heavy=enemy.quake=enemy.afterSwing=false
  }
 }
 if(enemy.broken)tx=clamp(tx+breakSlide(enemy.broken,dt,enemy.breakDir),70,1210)
 chargeTick(enemy,dt)
 enemy.silenceFlash=dec(enemy.silenceFlash||0,dt)
 enemy.iceTime=dec(enemy.iceTime||0,dt)
 enemy.blockTime=dec(enemy.blockTime||0,dt)
 enemy.broken=dec(enemy.broken,dt);enemy.guard=dec(enemy.guard,dt)
 enemy.down=dec(enemy.down,dt);enemy.protect=dec(enemy.protect,dt)
 enemy.flash=dec(enemy.flash,dt);enemy.interrupt=dec(enemy.interrupt||0,dt)
 if(enemy.burn>0){
  enemy.burn=dec(enemy.burn,dt)
  while(enemy.hp&&enemy.ticks<enemy.burnTicks&&enemy.burn<=(enemy.burnTicks-enemy.ticks-1)*.125+1e-8){
   enemy.ticks++;enemy.flash=.115
   if(life)damage+=1
   if(duel){enemy.hp=Math.max(0,enemy.hp-1);if(!enemy.hp)defeat()}
  }
 }
 })
 bursts=bursts.filter(b=>(b.life-=dt)>0)
}
function breakSlide(left,dt,dir){
 return slowMove(Math.max(0,left-BREAK_TIME+.16),dt,.16,600*(dir||0))
}
function guardFaces(dir){return enemy.guard&&(!enemy.sentinel||enemy.face!==dir)}
function defend(target,rule,dir=f){
 const botSide=target===enemy
 if(rule==='pierce'||!(botSide?guardFaces(dir):guard))return false
 if(botSide)enemy.blockTime=rule==='break'?0:BLOCK_TIME
 else blockTime=rule==='break'?0:BLOCK_TIME
 if(rule==='break'){
  if(botSide){
   enemy.guard=enemy.wind=enemy.swing=enemy.charge=0
   enemy.breakDir=dir;enemy.broken=BREAK_TIME;enemy.walk=enemy.heavy=false
  }else{
   breakDir=dir;broken=BREAK_TIME;guard=moving=rush=false;run=atk=queued=0
   cast=null;held=[];clearInput()
  }
  if(!botSide)noteTime=0
 }else message(botSide?'盜賊格擋':'防禦成功')
 return true
}
function land(amount,push,lift=0,dir=f,refund=6,fire=false,rule='block',flight=0,launchIce=false){
 if(enemy.protect||round||!enemy.hp)return
 const interrupt=enemy.boss&&enemy.quake&&enemy.wind&&rule==='break'
 if(interrupt){enemy.wind=0;enemy.quake=enemy.heavy=false;enemy.pressure=0;enemy.interrupt=.55}
 if(enemy.boss&&!(launchIce&&enemy.iceTime)){push=push?Math.max(8,push*.38):0;lift=0}
 else if(duel&&push)push=Math.max(12,push)
 if(fire){ignite(duel&&guardFaces(dir)&&rule==='block');bursts.push({x:tx,y:ty-70-enemy.height,life:.24})}
 if(duel&&defend(enemy,rule,dir)){life=.86;return}
 enemy.leap=0
 const shatter=!!enemy.iceTime
 if(shatter){
  shards.push({x:tx,y:ty-82,life:.32})
  enemy.iceTime=enemy.height=enemy.vy=enemy.flyX=enemy.pressure=0
  if(!launchIce){enemy.down=.66;enemy.protect=.88;lift=flight=push=0}
 }
 enemy.rearFace=duel&&dir===enemy.face?enemy.face:0
 combo++;life=.86;damage+=amount;shake=.23;freeze=.05;if(!freeMP()&&cast?.n!==2)mp=Math.min(100,mp+refund)
 if(duel&&lift&&flight){
  // Match horizontal travel to the remaining ballistic flight time.
  const duration=(lift+Math.sqrt(lift*lift+3000*enemy.height))/1500
  enemy.flyX=dir*flight/duration
 }else{
  if(lift)enemy.flyX=0
  if(rule==='repel'&&push){enemy.recoil=.18;enemy.recoilSpeed=dir*push*2/.18}
  else tx=clamp(tx+dir*push,70,1210)
 }
 if(duel){
  if(enemy.boss&&enemy.wind&&!lift){enemy.hp=Math.max(0,enemy.hp-amount);shake=0;return}
  enemy.guard=enemy.charge=0;enemy.afterSwing=enemy.heavy=false;enemy.hp=Math.max(0,enemy.hp-amount);enemy.wind=enemy.swing=0;enemy.wait=.38;enemy.walk=false
  if(!shatter&&enemy.boss&&enemy.hp&&++enemy.pressure>=3){enemy.pressure=0;enemy.wind=.94;enemy.heavy=enemy.quake=true;enemy.face=Math.sign(x-tx)||1;shake=0}
  if(lift){enemy.vy=lift;enemy.collided=false}
  if(!enemy.hp)defeat()
 }
 for(let j=0;j<22;j++)particles.push({x:tx-dir*22,y:ty-77-enemy.height,vx:Math.random()*540-270,vy:Math.random()*500-320,l:.29})
}
let counterReady=false,nextIce=false,clashes=[]
const speedX=s=>s.dir*(s.ice?720:620)
const speedY=s=>s.slope*(s.ice?216:172)
function fireShot(s){
 shots.push(s)
 if(!counterReady||duel)return
 counterReady=false
 shots.push({x:tx,y:ty,dir:-s.dir,slope:0,ice:!s.ice,practice:true})
}
// Sweep relative movement over the entire frame in the arena's X/depth plane.
function clashTime(a,b,dt){
 const dx=(a.x-b.x)/51,dy=(a.y-b.y)/24
 const vx=(speedX(a)-speedX(b))/51,vy=(speedY(a)-speedY(b))/24
 const gap=dx*dx+dy*dy-1
 if(gap<=0)return 0
 const v2=vx*vx+vy*vy,dot=dx*vx+dy*vy,disc=dot*dot-v2*gap
 if(dot>=0||disc<0)return Infinity
 const time=(-dot-Math.sqrt(disc))/v2
 return time<=dt?time:Infinity
}
function resolveClashes(dt){
 clashes=clashes.filter(p=>(p.age+=dt)<.28)
 if(shots.length<2)return
 const events=[]
 for(let i=0;i<shots.length;i++)for(let j=i+1;j<shots.length;j++){
  const a=shots[i],b=shots[j]
  if(a.arrow||b.arrow){if((a.arrow&&b.arrow)||a.hostile||b.hostile)continue}
  else if(!!a.ice===!!b.ice&&(a.ice||!!(a.hostile||a.practice)===!!(b.hostile||b.practice)))continue
  const time=clashTime(a,b,dt)
  if(Number.isFinite(time))events.push({a,b,time})
 }
 if(!events.length)return
 const spent=new Set()
 for(const {a,b,time} of events.sort((l,r)=>l.time-r.time)){
  if(spent.has(a)||spent.has(b))continue
  const arrow=a.arrow?a:b.arrow?b:null
  if(arrow){
   const h=arrowHeight(arrow.age+time)
   if(h<37||h>122)continue
   snapArrow(arrow,time)
  }
  spent.add(a);spent.add(b)
  clashes.push({x:(a.x+b.x+(speedX(a)+speedX(b))*time)/2,
   y:(a.y+b.y+(speedY(a)+speedY(b))*time)/2-79,age:0})
 }
 shots=shots.filter(s=>!spent.has(s))
}
function drawClashes(){
 for(const p of clashes){
  const u=p.age/.28
  c.save();c.translate(p.x,p.y);c.globalAlpha=1-u
  c.lineWidth=3;c.strokeStyle='#ebffff';c.beginPath();c.arc(0,0,7+u*39,0,Math.PI*2);c.stroke()
  for(let i=0;i<18;i++){
   c.rotate(Math.PI/9)
   rect(5+u*(35+i%4*9),-2,15*(1-u),4,i%2?'#8defff':'#ffb157')
  }
  c.restore()
 }
}
function clearProjectiles(inside){
 shots=shots.filter(s=>{
  if(!s.arrow&&!s.hostile&&!s.practice)return true
  const h=s.arrow?arrowHeight(s.age):72
  if(!inside((s.x-x)*f,Math.abs(s.y-y),h))return true
  if(s.arrow)snapArrow(s)
  clashes.push({x:s.x,y:s.y-h,age:0})
  return false
 })
}
function magic(dt){
 if(cast){
  let b=cast;b.time+=dt
  if(b.n===2){
   const active=Math.min(dt,Math.max(0,b.time-DASH_WIND))
   if(active>1e-9)moveDash(b,active)
   if(b.time>=b.nextHit)b.hit=false
  }

  if(b.n===13)risingMoon(b)
  else if(b.n===14)sunset(b)
  else if(b.n===12)silenceTick(b,dt)
  else if(b.n===11)barrageTick(b,dt)
  else if(b.n===10)stormTick(b)
  else if(b.n===9)returnTick(b)
  else if(b.n===8)thunderTick(b)
  else if(b.chase)chaseTick(b,dt)
  else if(b.n>=4)releaseIce(b)
  if(cast&&!b.chase&&!b.hit&&b.n<4){
   if(b.n===0&&b.time>.11){const slope=Number(!!held[2])-Number(!!held[0])||aim;fireShot({x:x+f*45,y,dir:f,slope});aim=0;b.hit=true}
   if(debug&&b.n===1&&b.time>.06&&b.time<.27)traceZone(1,'昇龍焰',x+f*57.5,y,57.5,41,'不限')
   if(debug&&b.n===2&&b.time+1e-9>=DASH_WIND)traceZone(2,'炎突',x+f*48,y,48,36,'<95')
   if(b.n===1&&b.time>.06&&b.time<.27)clearProjectiles((d,l)=>d>=0&&d<115&&l<41)
   if(b.n===2&&b.time+1e-9>=DASH_WIND)clearProjectiles((d,l,h)=>d>=0&&d<96&&l<36&&h<95)
   if(b.n===3&&b.time+1e-9>=lotus.wind){
    b.hit=true
    if(debug)traceZone(3,'紅蓮爆破',x,y,lotus.rx,lotus.ry,'不限','oval')
    lotusAfter={x,y,start:t}
    clearProjectiles((d,l)=>Math.hypot(d/lotus.rx,l/lotus.ry)<=1)
   }
   eachFoe(()=>{
   let dist=(tx-x)*f,lane=Math.abs(y-ty)
   if(b.n===1&&b.time>.06&&b.time<.27&&dist>=0&&dist<115&&lane<41){const valid=enemy.hp&&!enemy.protect&&!enemy.down&&!(duel&&guardFaces(f))
    land(32,44,650,f,6,true,skills[1][3],158);b.hit=true
    if(valid&&enemy.hp&&!enemy.down&&rising&&!rising.target){
     rising.target=enemy
     finishTime=downTap=prefix=dirTime=0
     message('追尾可用')
    }}
   if(b.n===2&&b.time+1e-9>=DASH_WIND&&dist>=0&&dist<96&&lane<36&&enemy.height<95){land(25,165,420,f,0,true,skills[2][3],210);b.hit=true;b.nextHit=b.time+.55}
   if(b.n===3&&b.hit){
    if(Math.hypot(dist/lotus.rx,lane/lotus.ry)<=1)land(78,135,650,Math.sign(tx-x)||1,6,true,skills[3][3],158)
   }
   })
  }
  if(b.time>=b.duration){
   const again=b.n===0&&!pending&&b.count<3&&(b.extra>0||held[4])
   if(again&&(freeMP()||mp>=skills[0][1])){
    if(campaignRun)campaignStage.skill()
    if(!freeMP())mp-=skills[0][1];b.count++;b.extra=Math.max(0,b.extra-1)
    b.time-=b.duration;b.hit=false;message('烈焰拳  '+b.count+' / 3')
   }else{
    if(again)message('MP 不足 · 15')
    cast=null
   }
  }
 }
 fragments=fragments.filter(p=>(p.age+=dt)<.42)
 resolveClashes(dt)
 shots=shots.filter(s=>{
  if(s.arrow)return flyArrow(s,dt)
  if(s.hostile)return incomingShot(s,dt)
  if(s.practice){s.x+=speedX(s)*dt;return s.x>0&&s.x<1280}
  if(s.ice)return flyStar(s,dt)
  s.x+=speedX(s)*dt;s.y+=speedY(s)*dt
  if(debug)traceZone(s,'烈焰拳',s.x,s.y,46,38,'<96')
  let spent=false;eachFoe(()=>{if(!spent&&Math.abs(tx-s.x)<26+foeBox(enemy).half&&Math.abs(s.y-ty)<24+foeBox(enemy).depth&&enemy.height<96){land(21,52,0,s.dir,6,true,skills[0][3]);spent=true}});if(spent)return false
  return s.x>0&&s.x<1280&&s.y>422&&s.y<722
 })
}
function bot(dt){
 let e=enemy
 if(e.scorpion)e.stepHold=dec(e.stepHold||0,dt)
 if(e.iceTime)return
 if(e.landing)e.landing=dec(e.landing,dt)
 e.jumpCD=dec(e.jumpCD||0,dt)
 let high=e.height
 if(e.sentinel)e.shieldCD=dec(e.shieldCD||0,dt)
 if(e.leap)tx=clamp(tx+e.leap*dt,70,1210)
 if(e.flyX){
  const remaining=(e.vy+Math.sqrt(e.vy*e.vy+3000*high))/1500
  const from=tx
  tx=clamp(tx+e.flyX*Math.min(dt,remaining),70,1210)
  if(story&&!e.collided&&tx!==from)bodyImpact(e,from,tx)
 }
 e.height=Math.max(0,high+e.vy*dt-750*dt*dt)
 e.vy-=dt*1500
 if(!e.height)e.vy=e.flyX=0
 e.walk=false
 if(e.leap&&!e.height){e.leap=0;e.wait=.16;if(e.scorpion||e.sentinel)e.landing=.15;return}
 if(high>0&&!e.height){e.down=.66;e.protect=.88;e.wait=.25}
 if(e.recoil||e.lock||shake||e.height||round||e.down||e.broken||e.guard)return
 e.wait=dec(e.wait,dt);e.swing=dec(e.swing,dt)
 let dx=x-tx,dy=y-ty
 if(!e.boss&&!e.jumpCD&&!e.wind&&!e.swing&&!e.charge&&shots.some(s=>{
  const gap=(tx-s.x)*s.dir
  return !s.arrow&&!s.practice&&!s.hostile&&gap>230&&gap<290&&Math.abs(s.y-ty)<38
 })){
  e.escape=false;e.jumpCD=3.2
  if(Math.random()<.55){
   e.face=Math.sign(dx)||e.face;e.leap=e.face*(e.archer?-170:145)
   e.vy=610;e.height=1;e.running=false;return
  }
 }
 if(e.sentinel){
  if(!e.wind){sentinelAI(e,dx,dy,dt);return}
  if(e.move===3&&e.wind<=.45){
   tx=clamp(tx+e.face*Math.min(dt,e.wind)*450,70,1210)
   dx=x-tx
   if(dx*e.face>=0&&Math.abs(dx)<75&&Math.abs(dy)<37)e.wind=dt
  }
 }
 if(e.scorpion&&!e.wind){
  const startX=tx,startY=ty
  scorpAI(e,dx,dy,dt)
  if(e.wind||e.swing||e.leap||e.guard)e.stepHold=0
  else if(e.walk){advanceStride(e,Math.hypot(tx-startX,ty-startY));e.stepHold=.11}
  return
 }
 if(e.archer){archerAI(e,dx,dy,dt);return}
 if(e.wind){
  e.wind=dec(e.wind,dt)
  if(!e.wind){
   const toxic=e.scorpion&&e.move===3
   if(toxic){
    tx=clamp(tx+e.face*Math.min(115,Math.max(0,dx*e.face-62)),70,1210)
    dx=x-tx
   }
   const damageValue=e.sentinel?[0,10,8,16][e.move]:e.scorpion?(toxic?9:e.move===1?4:5):e.boss?(e.quake?32:25):story?(e.heavy?16:10):(e.heavy?22:16)
   e.swing=e.scorpion&&e.move===1?.09:.19;e.wait=.94;e.afterSwing=true
   if(mirror&&attackReaches(e,mirror.x-tx,mirror.y-ty))mirror.hit=true
   if(!playerInvulnerable()&&z<64&&attackReaches(e,dx,dy)){
    if(stormArmor(damageValue,e.heavy||e.boss)){if(toxic&&hp){venom=16;poisonHits=0}return}
    if(triggerReturn(tx)){e.afterSwing=false;e.heavy=e.quake=false;return}
    if(defend(null,e.boss&&e.quake?'pierce':e.heavy?'break':'block',e.face)){if(!broken)x+=e.face*9}
    else{
     rearFace=(Math.sign(dx)||e.face)===f?f:0
     stopMotion();hp=Math.max(0,hp-damageValue);if(!e.boss&&!e.heavy)x+=Math.sign(dx||e.face)*18;clearInput();cast=null;blockTime=0;guard=rush=false;run=0
     if(toxic&&hp){venom=16;poisonHits=0;message("中毒")}
     if(e.sentinel&&e.move===2){
      x+=e.face*76;stun=.28;air=0
     }else if(e.heavy||e.boss){
      falling=true
      v=e.boss?(e.quake?700:525):420
      const flight=(v+Math.sqrt(v*v+3400*z))/1700
      airSpeed=(Math.sign(dx)||e.face)*(e.boss?(e.quake?185:370):210/flight)
      stun=air=flight
      message('按跳躍受身')
     }else if(!falling){
      stun=.22;air=0
      if(!z)v=0
     }
     atk=queued=life=0
     if(!hp)round='落敗'
    }
   }
  }
  return
 }
 if(e.swing)return
 if(e.afterSwing){e.afterSwing=false;e.guard=e.boss?.65:1.18;e.wait=.32;e.heavy=false;return}
 if(mirror&&!mirror.hit&&Math.hypot(mirror.x-tx,mirror.y-ty)<Math.hypot(dx,dy)){
  dx=mirror.x-tx;dy=mirror.y-ty
 }
 e.face=Math.sign(dx)||e.face
 if(Math.abs(dx)>190&&!e.wait)e.charge=1
 if(Math.abs(dy)>13){ty+=Math.sign(dy)*dt*128;e.walk=true}
 if(Math.abs(dx)>88){tx+=e.face*(e.charge?260:175)*dt;e.walk=true}
 if(Math.abs(dx)<(e.boss?145:101)&&Math.abs(dy)<(e.boss?51:23)&&!e.wait&&(!story||!attackDelay)){
  if(story)attackDelay=(campaignRun?foes.length>2:wave===2)?.74:1
  if(e.boss){
   e.pattern++;e.quake=e.pattern%2===0;e.heavy=true;e.charge=0
   e.wind=(e.quake?.95:.66)*(e.hp<=160?.8:1);return
  }
  e.heavy=!!e.charge;e.charge=0;e.wind=e.heavy?.58:.51
 }
}
function lionShock(e){
 const [w,h]=e.quake?lionZone.quake:lionZone.strike
 const u=clamp(1-e.swing/.19,0,1)
 c.save();c.scale(e.face,1)
 function outline(r){
  c.beginPath()
  if(e.quake)c.ellipse(0,0,w*r,h*r,0,0,Math.PI*2)
  else c.rect(0,-h,w*r,h*2)
 }
 outline(1)
 c.fillStyle=e.wind?'#ff512f45':'#ff8b283b';c.fill()
 c.strokeStyle='#ffba63';c.lineWidth=2;c.stroke()
 if(e.swing){
  c.globalCompositeOperation='lighter'
  for(let i=0;i<3;i++){
   const r=Math.min(1,.24+u*1.5-i*.19)
   if(r<=0)continue
   c.globalAlpha=(1-u*u)*(1-i*.23)
   c.strokeStyle=i?'#ff7337':'#ffdc7c';c.lineWidth=i?3:6
   if(e.quake)outline(r)
   else{
    c.beginPath();c.moveTo(w*r-20,-h)
    c.quadraticCurveTo(w*r+20,0,w*r-20,h)
   }
   c.stroke()
  }
  for(let i=0;i<24;i++){
   const a=i*2.4,r=(.35+.65*Math.sin(u*1.57))*(.84+.16*Math.sin(i*57))
   const X=w*r*(e.quake?Math.cos(a):1),Y=h*(e.quake?r*Math.sin(a):Math.sin(a))
   c.globalAlpha=1-u;c.fillStyle=i%2?'#ffe39c':'#ff8238'
   c.save();c.translate(X,Y-Math.sin(u*Math.PI)*(9+i%6*6));c.rotate(a+u*4)
   c.fillRect(-2,-2,3+i%6,3);c.restore()
  }
 }
 c.restore()
}
function drawCaptain(){
 const e=enemy
 if(e.wind||e.swing)lionShock(e)
 let txt=e.interrupt?'震地中斷':e.wind?(e.quake?'震地 · 跳躍閃避':' '):e.guard?'防禦':e.broken?'防崩':e.hp<=160?'狂怒':''
 if(txt)label(txt,0,-203,15,'#ffcd83')
 const i=e.leap?1:e.wind?2:e.swing?3:e.walk&&Math.sin(t*14)>0?1:0
 c.scale(e.face,1);if(e.broken||shake)c.rotate(-.14)
 if(captain.naturalWidth){
 const w=captain.naturalWidth/2,h=captain.naturalHeight/2
 c.drawImage(captain,i%2*w,i>1?h:0,w,h,-115,i<2?-200:-207,230,230)
 }
}
const clubArt=new Image()
clubArt.src='club-310.png'
function drawBot(){
 let e=enemy,i=e.leap?1:e.wind?2:e.swing?3:e.walk&&Math.sin(t*16)>0?1:0
 c.translate(0,-e.height)
 if(e.charge)label("衝刺",0,-159,16,"#ffc053")
 if(e.wind&&!e.heavy)label('!',0,-163,18,'#ff845a')
 if(e.guard){
  label('防禦',0,-158,18,'#88f5ff')
  c.strokeStyle='#9deaff';c.lineWidth=5;c.beginPath();c.arc(e.face*14,-69,55,e.face>0?-1:Math.PI-1,e.face>0?1:Math.PI+1);c.stroke()
 }
 c.scale(e.face,1)
 if(shake||e.height)c.rotate(-.28)
 if(enemyArt.naturalWidth){
 let w=enemyArt.naturalWidth/2,h=enemyArt.naturalHeight/2
 c.drawImage(enemyArt,i%2*w,Math.floor(i/2)*h,w,h,-83,-150,166,166)
 }
}
const gameContext=c
function fx(id,X,Y,w,h,dir=1,alpha=1,angle=0,c=gameContext){
 if(!fireArt.naturalWidth)return
 const [sx,sy,W,H]=[[0,105,634,415],[645,0,623,572],[0,546,584,695],[612,578,656,663]][id]
 c.save();c.translate(X,Y);c.scale(dir,1);c.rotate(angle);c.globalAlpha=alpha
 c.drawImage(fireArt,sx,sy,W,H,-w/2,-h/2,w,h);c.restore()
}
function drawMagic(){
 drawClashes();drawFragments()
 for(let s of shots){
  if(s.arrow){drawArrow(s);continue}
  if(s.ice){iceStar(c,s.x,s.y-78,s.dir,t,s.slope);continue}
  for(let j=1;j<=3;j++)fx(0,s.x-s.dir*(38+j*24),s.y-80-s.slope*(38+j*24)*.277,106,60,s.dir,.26/j,s.slope*.27)
  fx(0,s.x-s.dir*36,s.y-80-s.slope*10,121,75+6*Math.sin(t*34),s.dir,1,s.slope*.27)
 }
 if(cast){
  let p=cast.time/cast.duration,u=Math.sin(p*Math.PI)
  if(cast.n===0&&p<.45)fx(3,x+f*65,y-80,80*u,80*u)
  if(cast.chase)fx(1,x+f*(cast.time<.11?8:81),y-z-68,135,160,f,u,1.4)
  else if(cast.n===1)fx(1,x+f*40,y-z-73,145+u*75,180+u*110,f,u,-.5+p)
  if(cast.n===2&&cast.time<DASH_WIND){
   const size=cast.time/DASH_WIND*75;fx(3,x+f*25,y-32,size,size,f)
  }else if(cast.n===2){
   fx(0,x-f*70,y-57,300,145,f,.82)
   fx(1,x+f*48,y-70,116,165,f,u,.55)
  }
  if(cast.n===3){
   if(cast.time<lotus.wind){
    const charge=cast.time/lotus.wind
    fx(3,x,y-146,116*charge,116*charge,1,.9,charge*3)
    rect(x-53,y-201,106,6,'#241525');rect(x-53,y-201,106*charge,6,'#ffc870')
   }else{
   p=(cast.time-lotus.wind)/(cast.duration-lotus.wind);u=Math.sin(p*Math.PI)
   rect(0,0,1280,720,'rgba(35,5,28,'+(.36*u)+')')
   const r=lotus.rx
   for(let j=-3;j<=3;j++){
    const power=Math.max(0,Math.sin(Math.PI*(p*1.18-Math.abs(j)*.06)))
    const h=power*(350-42*Math.abs(j))
    if(h>1)fx(2,x+j*r/3,y-h*.45,165,h,j%2?-1:1,power)
   }
   fx(3,x,y-85,400*u,340*u,1,.8*u,p)
   }
  }
 }
 for(let b of bursts){let k=b.life/.24;fx(3,b.x,b.y,180-115*k,180-115*k,1,k)}
 if(!story)burnFX()
 if(noteTime){
  if(['守住市集','左右夾擊','突破包圍','存檔點 · 赤獅關','區域安全 · 向右前進'].includes(notice))label(notice,640,142,22)
  else if(!broken)label(notice,clamp(x,86,1194),y-z-167,15,'#ffda85')
 }
 if(venom)label("中毒 "+Math.ceil(venom)+"s",120,119,16,"#edb2ff","left")
 if(story)chapterHud()
 else if(duel){
  rect(907,60,344,19,'#221227');rect(911,64,336*enemy.hp/(enemy.sentinel?135:enemy.scorpion?75:160),11,'#c57af5')
  label((enemy.sentinel?'沙盾衛士   ':enemy.scorpion?'毒蠍刺客   ':enemy.archer?'弓手山賊   ':'夜巡盜   ')+enemy.hp+(enemy.sentinel?' / 135':enemy.scorpion?' / 75':' / 160'),1249,46,21,'#ffe4ff','right')
 }
 if(round&&campaignRun)return campaignStage.result()
 if(round){rect(0,0,1280,720,'#170e23af');label(round,640,326,55,'#ffd286');label(!story?'Enter  再戰一次':round==='通關'?'赤獅關已解放  ·  Enter 返回練習場':revives?'Enter  本波復活  ×'+revives:'Enter  從存檔點再戰',640,390,23)}
}

function ui(){
 let k=keys.map(v=>'<kbd>'+v.replace(/^Key|^Digit|^Arrow/,'')+'</kbd>')
 $('footer').innerHTML=[k.slice(0,4).join(' ')+' 移動',k[1]+' ×2 奔跑',k[4]+' 連擊',k[5]+' 跳躍',k[6]+' 防禦','<kbd>F2</kbd> 開發模式'].map(v=>'<span>'+v+'</span>').join('')
 $('section').innerHTML=k.map((v,i)=>'<button>'+names[i]+(bind===i?' …':v)+'</button>').join('')
 $('section').childNodes.forEach((b,i)=>b.onclick=()=>{bind=i;ui()})
 writeSave('riftkeys',JSON.stringify(keys))
}
ui()
$('#defaults').onclick=()=>{keys=init.slice();bind=-1;ui()}
$('#settings').onclick=()=>{held=[];clearInput();bind=-1;ui();d.showModal()}
$('#done').onclick=()=>d.close()
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function toggle(){if(round){retry();return}if(paused&&!hp){reset();return}paused=!paused;clearInput();held=[];$('#pause path').setAttribute('d',paused?'M6 4L19 12 6 20Z':'M8 4v16M16 4v16')}
$('#pause').onclick=toggle
$('#duel').onclick=()=>{
 if(duel){challenge(false,false);return}
 guiding=true;held=[];clearInput()
 opponentPortraits()
 $('#opponents').showModal()
}
function challenge(enabled,bow,scorp=false,sentinel=false){
 sentinelChallenge=sentinel
 scorpChallenge=scorp
 duel=enabled;bowChallenge=bow
 $('#duel').textContent=duel?'返回木樁':'挑戰敵人'
 reset()
}
$('#opponents').onclose=()=>guiding=false
$('#cancelEnemy').onclick=()=>$('#opponents').close()
for(const id of ['patrol','bowman','scorpion','sentinel'])$('#'+id).onclick=()=>{
 $('#opponents').close();challenge(true,id==='bowman',id==='scorpion',id==='sentinel')
}
$('#book').onclick=()=>{
 guiding=true;held=[];clearInput()
 const key=i=>'<kbd>'+keys[i].replace(/^Key|^Digit|^Arrow/,'')+'</kbd>'
 const front=key(1)+' 或 '+key(3)
 const who=raika?'霆':monk?'凜':'燼'
 $('#guide h2').textContent=who+' · 招式表'
 $('#guide p').textContent='依序按鍵，指令間隔 0.4 秒內。左右方向可替換。'
 const row=([name,cost,keys,rule,detail],i,sheet)=>{
  const skill=sheet===specials
  const dmg=skill?(raika?['24','22 × 2','22','16 ＋ 14','45 / 90']:monk?['26 + 2','12','20 / 36','12','3 × 5 ＋ 25']:['21／發','32','20','25','5 × 5 ＋ 18','78'])[i]:[raika?'5·5·6·6·14':'6·12·18','24','依連段','—','—','—',monk||raika?'24':'28'][i]
  const element=!skill&&i>=3&&i<=5?'—':!skill||raika&&i===1?'⚔️ 物理':raika?'⚡ 雷':monk?'❄️ 冰':'🔥 火'
  if(skill)rule+=raika?([0,2,3].includes(i)?' · 觸電':''):monk?' · 凍結':rule.includes('燒傷')?'':' · 燒傷'
  return '<section><div><strong>'+name+'</strong><span>'+cost+' MP</span><b aria-label="傷害 '+dmg+'">'+dmg+'</b><small>'+element+'</small></div><div><span class="inputs">'+keys+'</span><em>'+rule+'</em></div><p>'+detail+'</p></section>'
 }
 const cmd=(dir,last)=>[key(6),dir,key(last)].join(' → ')
 const air='衝刺跳 → '+key(4)
 const base=[
 raika?['五連斬',0,Array(5).fill(key(4)).join(' → '),'全段可防','拔刀、回斬、上挑、低掃、終斬。各造成 5、5、6、6、14 傷害，第五刀命中時水平擊退後倒地。']:['三段連擊',0,[4,4,4].map(key).join(' → '),'第三段防崩',monk?'掌擊、刺杖、上挑。末段擊飛。':'連續出拳，第三拳擊飛。'],
 ['衝刺重擊',0,'奔跑 → '+key(4),'防崩','造成 24 傷害並擊飛。'],
 ['跳躍攻擊',0,'跳躍 → '+key(4),'依連段判定','可斜向起跳，離地後方向固定，出招保留慣性。'],
 ['滑行',0,'奔跑 → '+key(6),'無敵 0.2 秒','減速滑行，可穿越敵人。'],
 ['衝刺跳',0,'奔跑 → '+key(5),'位移','維持跑速，跳高為一般跳躍的 70%。'],
 ['空中受身',0,'被擊飛 → '+key(5),'受身','在空中恢復控制。']
 ]
 if(raika||monk)base.push([raika?'空中下劈':'錫杖下劈',0,air,'防崩','下劈時造成 24 傷害並擊飛。'])
 else base.push(['衝刺跳攻',0,air,'防崩','維持跳躍慣性向前俯衝出拳，造成 28 點物理傷害並擊飛。'])
 const specials=raika||monk?[]:[
 ['烈焰拳','15／發',cmd(front,4),'可擋 · 格擋燒傷減半','每發 21 傷害，按住或連點攻擊最多三發。發射前按上下調整方向。'],
 ['昇龍焰',25,cmd(key(0),4),'防崩','向前斜躍，造成 32 傷害、燒傷及斜上擊飛。'],
 ['昇龍焰・追尾',10,key(6)+' → '+key(4),'防崩','昇龍焰命中後、落地前可追擊一次，造成 20 傷害並燒傷。'],
 ['炎突','20 ＋ 每秒 10',cmd(front,5),'可擋 · 格擋燒傷減半','蓄力 0.2 秒後持續衝刺，每次命中 25 傷害。每 0.2 秒消耗 2 MP，按跳躍或防禦中斷。'],
 [barrageSkill[0],35,cmd(key(2),4),'末拳防崩・燒傷','向前踏步打出五記可格擋的快拳，最後以火焰重拳水平擊飛敵人。連打期間受擊會中斷。'],
 ['紅蓮爆破',60,cmd(key(5),4),'無視防禦','地面蓄力 0.75 秒，造成 78 範圍傷害、燒傷與擊飛。'],
 ]
 if(raika)specials.unshift([thunderSkill[0],20,cmd(front,4),'可防，仍穿越','蓄力 0.18 秒後穿越敵人。收刀造成 24 傷害與 3 秒觸電，格擋成功可免疫兩者。'])
 if(raika)specials.splice(1,0,[returnSkill[0],'觸發才扣 '+returnSkill[1],cmd(key(2),4),'防崩・無屬性','閉眼納刀 1.5 秒，受非彈道攻擊時穿梭反擊。消失 0.2 秒後範圍雙斬，每刀 22 傷害，第二刀命中擊倒。彈道可命中並中斷架勢。'])
 if(raika)specials.push(
 [moonSkills[0][0],moonSkills[0][1],cmd(key(0),4),'防崩','蓄勢 0.15 秒，向前方 60° 扇形上挑並躍起。即使揮空也能起跳，按住防禦再按攻擊可接落霞。'],
 [moonSkills[1][0],moonSkills[1][1],'空中 '+key(6)+' → '+key(4),'俯衝可防 · 落地防崩','空中停留 0.12 秒後斜向下斬，將空中敵人帶向地面。落地震波以身前為中心擊倒敵人，每次滯空限用一次。'])
 if(raika)specials.push([stormSkill[0],65,cmd(key(5),4),'無視防禦 · 觸電增傷','蓄力 0.65 秒，重擊可打斷。拔刀鎖定周圍敵人，於 1.15 秒歸鞘時造成 45 傷害並斜上擊飛。若目標仍在觸電，追加 45 傷害並保留觸電。'])
 if(monk)specials.unshift(
 ['霜輪結界',40,cmd(key(0),5),'無視防禦','造成 26 範圍傷害並凍結。護身寒風持續 3 秒，第一名進入者受到 2 傷害並凍結，可格擋。'],
 ['寒星掌',18,cmd(front,4),'可格擋','首名敵人受到 12 傷害並凍結。出掌前按上下調整彈道。'],
 ['冰蓮破',25,cmd(key(2),4),'防崩','造成 20 範圍傷害並凍結。破冰時改為 36 傷害、斜上擊飛，返還本次消耗一次。'],
 ['冰鏡遁',25,cmd(front,5),'可格擋','穿越三個身位，無敵 0.25 秒。按跳後 0.14 秒內按反方向，改為面朝原方向後撤。分身持續 2 秒，受擊爆裂造成 12 傷害並凍結。'],
 [iceSkills[4][0],70,cmd(key(5),4),'末段防崩','蓄力 0.6 秒後吸引周圍敵人 1.5 秒，格擋仍會被拉近。每 0.3 秒命中一次，未擋住的每段都會刷新凍結。末段每擊中一名未格擋敵人回復 5 MP，上限 20 MP。施法時無法移動，重擊可中斷。'])
 $('#moves').innerHTML='<h3>專屬動作</h3>'+specials.map(row).join('')+(monk?'<p>凍結持續 1.75 秒。凝霜俱寂可刷新凍結，其他攻擊會破冰。</p>':'')+'<details><summary>基礎操作</summary>'+base.map(row).join('')+'</details>'
 $('#guide').showModal();$('#guide').scrollTop=0
}
$('#guide').onclose=()=>guiding=false
$('#back').onclick=()=>$('#guide').close()
onblur=()=>{held=[];if(!homeOpen&&!paused&&!d.open&&!guiding&&!round)toggle()}
let x,y,z,v,f,hp,mp,tx,ty,run,last,tap,atk,queued,step,stun,shake,guard,moving,combo,life,particles,freeze,damage
function reset(){
 restart()
 x=452;y=ty=562;tx=785;f=1;hp=maxHP;mp=65;particles=[];held=[]
 gait=z=v=last=tap=run=atk=queued=step=stun=shake=guard=moving=combo=life=freeze=damage=0
 if(paused)toggle()
}
reset();$('#reset').onclick=()=>{if(campaignRun){if(paused)toggle();return campaignStage.start()}if(story){revives=2;beginWave(checkpoint())}else reset()}
function strike(){
 rush=!!(run&&held[run]&&!z)
 if(rush){f=run===3?1:-1;run=0}
 step=rush?0:life>0?step%(raika?raiSlashes.length:3)+1:1
 atk=rush?(monk||raika ? .39 : .35):raika&&!z&&step<5 ? .255 : .29;queued=Math.max(0,queued-1)}
onkeydown=e=>{
 let i=keys.indexOf(e.code)
 if(d.open){
 if(bind>=0){e.preventDefault();if(e.code!='Escape'&&e.code!='F2'&&e.code!='F6'&&e.code!='F7'&&e.code!='F8'&&e.code!='F9'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){if(i>=0)keys[i]=keys[bind];keys[bind]=e.code;bind=-1;ui()}else if(e.code=='Escape'){bind=-1;ui()}}
 return}
 if(homeOpen||transitioning)return
 if(i>=0||e.code=='F2'||e.code==='F6')e.preventDefault()
 if(e.repeat)return
 if(guiding&&$('#opponents').open)return
 if(guiding){if($('#sheets').open)return;if(e.code==='Escape')($('#chapter').open?$('#chapter'):$('#guide')).close();return}
 if(round){if(e.code==='Enter'){e.preventDefault();retry()};return}
 if(e.code=='Escape')toggle()
 if(e.code=='F2'){debug=!debug;skillZones.clear()}
 if(e.code==='F6'){if(!duel){unlimited=!unlimited;message(freeMP()?'無限 MP 開啟':'無限 MP 關閉')}return}
 if(e.code==='F9'&&!duel){e.preventDefault();if(!paused&&!iceTime&&!playerCharge.lock)electrify();return}
 if(e.code==='F8'&&!duel){e.preventDefault();if(!paused){if(raika)practiceShot();else counterReady=!counterReady};return}
 if(e.code==='F7'){e.preventDefault();previewIce();return}
 if(paused||playerCharge.lock||iceTime||broken||i<0)return
 held[i]=true
 if(brake||startBrake(i))return
 if(!z&&!v&&!held[6]&&!prefix&&!cast&&(i==1||i==3)){if(last==i&&performance.now()-tap<285)run=i;last=i;tap=performance.now()}
 if(actionKey(i)||command(i))return
 if(i==5&&!z&&!v&&!atk){airDepth=depthInput()*170;airSpeed=(Number(!!held[3])-Number(!!held[1]))*235;if(airSpeed)f=Math.sign(airSpeed);v=650}
 if(i==4){if(atk)queued=Math.min(2,Number(queued)+1);else strike()}
}
onkeyup=e=>{let i=keys.indexOf(e.code);held[i]=false;if(run&&i===run){lastRun=run;releaseTime=.075;run=0}}
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),dec=(n,t)=>Math.max(0,n-t)
let t=0,prev=0,fps=60
function update(dt){
 if(duel)for(const e of story?foes:[enemy])if(e.fade)e.fade=dec(e.fade,dt)
 if(round||guiding)return
 if(campaignRun)campaignStage.time(dt)
 poisonTick(dt);if(round)return
 chargeTick(playerCharge,dt)
 if(iceTime){iceTime=dec(iceTime,dt);return}
 dashBrake=dec(dashBrake,dt)
 flipTime=dec(flipTime,dt);landingTime=dec(landingTime,dt)
 if(debug){
  zoneClock+=dt
  for(const [key,q] of skillZones)if(zoneClock-q.at>=.12)skillZones.delete(key)
 }
 status(dt);frostTick(dt);if(story)chapterTick(dt);if(round)return;air=dec(air,dt);noteTime=dec(noteTime,dt)
 if(freeze){if(cast?.n===2&&cast.time>=DASH_WIND)dashCost(cast,dt);freeze=dec(freeze,dt);return}
 releaseTime=dec(releaseTime,dt);advanceInput(dt);t+=dt;life=dec(life,dt);if(!life)combo=damage=0
 shake=dec(shake,dt);stun=dec(stun,dt);if(!freeMP()&&cast?.n!==2)mp=Math.min(100,mp+dt*(hp<maxHP*.4?4:2))
 breath+=dt*5*(hp<maxHP*.4?1.5:1)
 guard=!playerCharge.lock&&!brake&&!slide&&!dashAirAttack&&!broken&&!down&&!cast&&held[6]&&!z&&!stun&&!atk
 let dx=(held[3]?1:0)-(held[1]?1:0),dy=(held[2]?1:0)-(held[0]?1:0)
 moving=!playerCharge.lock&&!brake&&!slide&&!dashAirAttack&&!dashJump&&!airSpeed&&!v&&!broken&&!down&&!cast&&(dx||dy)&&!guard&&!atk&&!stun
 if(atk||cast||z||v||slide||stun||broken||down||brake||falling)dashBrake=0
 gait=moving&&!z?(gait+dt*(run?9:6))%2:0
 const beforeTravel=x
 if(moving){if(dx)f=dx;x+=dx*dt*(run?470:235);y=clamp(y+dy*dt*170,464,680)}
 const travel=dt
 aerialTick(dt,travel)
 if(z>0&&!falling&&z+(v-travel*1700)*travel<=0)landingTime=.09
 if(cast?.n===14&&!cast.landed)diveMotion(cast,dt)
 else{v-=travel*1700;z=Math.max(0,z+v*travel)}
 if(!z){spentDive=false;rising=null;v=airDepth=airSpeed=0;dashJump=false;if(falling){falling=false;air=stun=0;down=.66;protection=.88;clearInput()}}
 magic(dt)
 if(atk){
 let before=atk;atk=dec(atk,dt)
 const emberRush=rush&&!monk&&!raika
 if(emberRush){
  // Integrate the old 62.55px advance smoothly up to contact, then brake.
  const advance=left=>{const u=clamp((.35-left)/.15,0,1);return 62.55*u*(1.14-.14*u)}
  x+=f*(advance(atk)-advance(before))
 }else if(rush&&before>.20)x+=f*245*Math.min(dt,before-.20)
 if(before>.20&&atk<=.20){
 if(!emberRush&&!z)x+=f*16
 const hit=attackBox()
 const targets=story?foes.filter(e=>e.hp&&!e.protect&&!e.down).sort((a,b)=>(a.x-b.x)*f||Math.abs(a.y-y)-Math.abs(b.y-y)):[enemy]
 const strikeTarget=()=>{if((tx-x)*f>=0&&(tx-x)*f<hit.reach+foeBox(enemy).half&&Math.abs(y-ty)<hit.depth+foeBox(enemy).depth&&z+hit.bottom<foeBox(enemy).height+enemy.height&&z+hit.bottom+(hit.height||60)>enemy.height){
 if(rush)land(24,145,420,f,6,false,'break',210)
 else if(raika)land(raiDamage[step-1],step===5?114:9,0,f,4,false,step===5?'repel':'block')
 else land(step*6,step===3?73:9,step===3?310:0,f,6,false,step===3?'break':'block',step===3?73:0)
 return true
 }}
 for(const target of targets)if(story?focusFoe(target,strikeTarget):strikeTarget())break
 }
 if(!atk){rush=false;if(queued)strike()}
 }
 if(story)chapterAI(dt)
 else if(duel&&enemy.hp)bot(dt)
 if(mirror?.hit)burstMirror()
 const gap=body.half+foeBox(enemy).half
 if(!phasing()&&!returnIntangible()&&!thunderMoving()&&!slide&&!story&&(!duel||enemy.hp)&&Math.abs(y-ty)<body.depth+foeBox(enemy).depth&&Math.abs(tx-x)<gap&&z<48&&enemy.height<48)x=tx+Math.sign(x-tx||1)*gap
 if(campaignRun)campaignStage.follow(dt,x-beforeTravel)
 x=clamp(x,66,1214)
 particles=particles.filter(p=>(p.l-=dt)>0);for(let p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt}
}
function label(s,x,y,size,color='#fff2d5',align='center'){
 c.font='900 '+size+'px monospace';c.textAlign=align;c.lineWidth=5;c.strokeStyle='#211226';c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
const poses=['cast.png','charge.png'].map(src=>{const img=new Image();img.src=src;return img})
function poseIndex(b){
 const p=b.time/b.duration
 if(b.n===0)return p<.31?0:1
 if(b.n===1)return p<.15?2:p<.83?3:2
 if(b.n===2)return b.time<DASH_WIND?2:4+Math.floor((b.time-DASH_WIND)*9)%2
 return b.time<lotus.wind?6:7
}
function drawCast(b,c=gameContext){
 if(b.n===11)return drawBarrage(c,b.time)
 if(b.chase)return drawChase(c,b.time>=.11)
 const i=poseIndex(b),img=poses[i>>2]
 if(!img.naturalWidth)return false
 const p=b.time/b.duration
 if((b.n===0&&p>.85)||(b.n===1&&p>.35&&p<.64)||(b.n===3&&p<.10))return false
 const w=img.naturalWidth/2,h=img.naturalHeight/2
 const size=[180,180,176,166,173,173,177,177][i]
 const ground=[.91,.91,.89,.91,.89,.89,.87,.87][i]
 const shift=[-4,6,-3,2,1,2,0,4][i]
 drawFighterSprite(c,'EMBER',img,(i%2)*w,((i>>1)%2)*h,w,h,shift-size/2,-ground*size,size,size)
 return true
}
const rearArt=new Image()
const rearURL='back-hit-039.png'
let retryAt=0,retries=0
rearArt.onerror=()=>{retryAt=performance.now()+Math.min(8000,500*2**retries)}
rearArt.src=rearURL
function drawRear(dummy,pose,dir){
 const row=dummy?(enemy.boss?2:1):0
 // Individual cell bounds and foot baselines in a 420-unit atlas.
 const [left,top,right,bottom,ground]=[
  heroRearBounds,
  [[16,151,108,267,262],[124,153,254,253,248],[273,187,416,259,254]],
  [[3,281,107,409,403],[119,279,265,395,390],[264,334,419,406,400]]
 ][row][pose]
 const scale=row===2?1.43:1.22
 const width=(right-left)*scale
 c.scale(dir,1)
 if(!dummy&&pose===0)c.translate(5,0)
 drawFighterSprite(c,'EMBER',rearArt,left*3,top*3,(right-left)*3,(bottom-top)*3,-width/2,(top-ground)*scale,width,(bottom-top)*scale)
}
// Match damage immunity, not movement through units or super armor.
function playerInvulnerable(){
 return protection>0||phasing()||returnIntangible()
}
function actor(dummy){
 if(!dummy&&returnHidden())return
 if(!dummy&&cast?.n===9)returnFX(c,x,y,cast)
 if(!dummy){
  if(cast?.n===8)thunderFX(c,x,y,cast.dir,cast.time,Math.abs(x-cast.origin))
  if(melt)drawMelt(c,melt)
  if(mirror)drawMirror(c,mirror.x,mirror.y,mirror.dir)
  if(phasing())mist(c,cast.origin,x,y,cast.time)
 }
 const protectedBody=dummy?duel&&enemy.hp>0&&enemy.protect>0:hp>0&&playerInvulnerable()
 const proneTime=dummy?enemy.down:down
 const risingPose=proneTime<.21&&(dummy?enemy.archer||(!enemy.boss&&!enemy.rearFace):monk||raika||!rearFace)
 const opacity=protectedBody&&(!proneTime||risingPose) ? .73 : 1
 if(!dummy&&venom&&!iceTime){
  c.save();c.shadowBlur=16+6*Math.sin(t*4);c.shadowColor='#a421ff'
  if(!drawCharge(false,opacity))drawActor(false,opacity)
  c.restore();poisonFX()
 }else if(!drawCharge(dummy,opacity))drawActor(dummy,opacity)
 if(!dummy&&(cast?.n===13||cast?.n===14))moonFX(c,x,y-z,f,cast)
 if(dummy&&enemy.silenceFlash)label('−'+enemy.silenceDamage,tx,ty-(enemy.boss?248:202)+enemy.silenceFlash*65,17,'#ffdd92')
 if(!debug||(!dummy&&returnIntangible())||!(dummy?enemy.hp:hp))return
 c.save()
 c.translate(dummy?tx:x,dummy?ty:y)
 c.strokeStyle='#60ffff';c.lineWidth=2
 const box=dummy?foeBox(enemy):body
 const elevation=dummy?enemy.height:z
 c.strokeRect(-box.half,-box.height-elevation,box.half*2,box.height)
 c.save()
 c.strokeStyle='#ffef86';c.lineWidth=1.5;c.setLineDash([5,4])
 c.beginPath();c.moveTo(0,-elevation-box.height-28);c.lineTo(0,-elevation);c.stroke()
 c.fillStyle='#ffef86';c.fillRect(-3,-elevation-3,6,6);c.restore()
 c.strokeStyle='#ffad53'
 if(!dummy&&atk){
  const hit=attackBox()
  c.strokeRect(0,-hit.bottom-(hit.height||60)-z,f*hit.reach,hit.height||60)
 }
 if(!dummy&&dashAirAttack&&dashAirAttack<=AIR_HIT)c.strokeRect(-18*f,-108-z,123*f,108+z)
 c.restore()
}
function drawActor(dummy,opacity=1){
 const fading=dummy&&duel&&!enemy.hp&&!enemy.boss
 if(fading&&!enemy.fade)return
 let X=dummy?tx:x,Y=dummy?ty:y
 c.save();if(fading)c.globalAlpha=enemy.fade/FADE_TIME;c.translate(X,Y);c.fillStyle='#150e24a8';c.beginPath();c.ellipse(0,0,59,10,0,0,7);c.fill()
 if(opacity<1)c.globalAlpha=opacity
 const block=dummy?enemy.blockTime:blockTime
 if(block&&(dummy?enemy.guard:guard)){
  const phase=(BLOCK_TIME-block)/BLOCK_TIME
  c.translate(Math.round(2.5*(1-phase)*Math.cos(phase*4*Math.PI)),0)
 }
 if(dummy&&enemy.sentinel){drawSentinel(enemy);c.restore();return}
 if(dummy&&enemy.scorpion){drawScorp(enemy);c.restore();return}
 if(dummy&&enemy.archer){drawArcher(enemy);c.restore();return}
 if(dummy&&duel&&enemy.hp&&enemy.iceTime){c.scale(enemy.face,1);sprite(c,(enemy.boss?34:33)+(enemy.iceTime>ICE_STILL?0:4));c.restore();return}
 if(!dummy&&(raika||monk||iceTime)){
  const pose=iceTime?(monk?31:32)+(iceTime>ICE_STILL?0:4):monkFrame()
  c.translate(0,-z);c.scale((stun||down||falling||!hp)&&rearFace||f,1)
  if(raika&&cast?.n===9&&!iceTime)drawReturn(c,cast)
  else if(raika)raiSprite(c,iceTime?(iceTime>ICE_STILL?36:37):pose===39?31:pose)
  else sprite(c,pose,iceTime?1:1.07)
  if(pose===102)silenceFX(c,0,0,cast.time,1,true)
  if(broken){c.save();c.scale(f,1);label('防崩',0,-173,15,'#ffb545');c.restore()}
  c.restore()
  if(!noteTime&&hp&&!down&&!broken)label('P1',x,y-z-185,17,'#adebff')
  return
 }
 const rear=dummy?enemy.rearFace:rearFace
 const prone=dummy?enemy.down:down
 if(rear){
  const high=dummy?enemy.height:z
  const dead=!(dummy?enemy.hp:hp)
  const flying=dummy?high>0:falling&&high>0
  const pose=dead||prone?2:flying?1:(dummy?shake:stun)?0:-1
  if(pose>=0){
   if(pose!==2)c.translate(0,-high)
   drawRear(dummy,pose,rear);c.restore();return
  }
 }
 if(dummy&&enemy.boss&&(prone||!enemy.hp)){
  c.scale(enemy.face,1)
  if(captainKO.naturalWidth)c.drawImage(captainKO,-123,-105,246,124)
  else drawRear(true,2,1)
  c.restore();return
 }
 if(prone||!(dummy?enemy.hp:hp)){
  let up=prone>0&&prone<.21&&!!(dummy?enemy.hp:hp)
  c.scale(dummy?enemy.face:f,1)
  if(fallArt.naturalWidth){
   const w=fallArt.naturalWidth/2,h=fallArt.naturalHeight/2
   drawFighterSprite(c,'EMBER',fallArt,up?w:0,dummy?h:0,w,h,!dummy&&up?-99:-88,up?(dummy?-151:-148):-139,176,176)
  }
  c.restore();return
 }
 if(dummy&&enemy.boss){if(enemy.height){c.translate(0,-enemy.height);c.rotate(enemy.face*.42)}drawCaptain();c.restore();return}
 const brakeFrame=brake||dashBrake
 if(!dummy&&brakeFrame&&!atk&&!cast&&!v&&brakes.naturalWidth){
  const w=brakes.naturalWidth/2,h=brakes.naturalHeight/2
  c.scale(dashBrake?dashBrakeFace:f,1)
  drawFighterSprite(c,'EMBER',brakes,brakeFrame>BRAKE/2?0:w,0,w,h,brakeFrame>BRAKE/2?-85:-92,-151,170,170)
  for(let j=0;j<6;j++)rect(15-j*10-(BRAKE-brakeFrame)*140,-4-j%3*4,6,3,'#f5ce9f99')
  c.restore();return
 }
 if(!dummy&&(slide||dashAirAttack||dashJump)&&actionArt.naturalWidth){
  const i=slide?0:dashAirAttack?2:1,w=actionArt.naturalWidth/2,h=actionArt.naturalHeight/2
  c.translate(0,-z);c.scale(f,1)
  if(!slide&&jumpArt.naturalWidth)emberSprite(c,dashAirAttack?(dashAirAttack<=AIR_HIT?19:18):17)
  else drawFighterSprite(c,'EMBER',actionArt,i%2*w,i>1?h:0,w,h,[-86,-88,-86,-89][i],[-145,-140,-149,-153][i],180,180)
  c.restore();return
 }
 const airborne=dummy?!enemy.leap&&enemy.height>0:falling&&z>0
 const recoil=dummy?duel&&shake:stun
 if(hurtArt.naturalWidth&&(airborne||recoil)){
  c.translate(0,-(dummy?enemy.height:z));c.scale(dummy?enemy.face:f,1)
  drawHurt(dummy,airborne?1:0);c.restore();return
 }
 if(dummy&&enemy.heavy&&(enemy.wind||enemy.swing)&&!enemy.broken&&clubArt.naturalWidth){
  c.scale(enemy.face,1)
  const w=clubArt.naturalWidth/2,h=clubArt.naturalHeight
  c.drawImage(clubArt,enemy.wind?0:w,0,w,h,enemy.wind?-95:-58,-178,192,192)
  c.restore();return
 }
 const lock=dummy?enemy.broken:broken
 const heavy=dummy?enemy.heavy&&enemy.swing:rush&&atk
 if((lock||heavy)&&impactArt.naturalWidth){
  const w=impactArt.naturalWidth/2,h=impactArt.naturalHeight/2
  if(lock){label('防崩',0,-174,15,'#ffb545');rect(-36,-167,72*lock/BREAK_TIME,4,'#ffb545')}
  c.scale(dummy?enemy.face:f,1)
  if(!dummy&&heavy&&!lock){
   emberSprite(c,heavyFrame(atk))
   c.restore();return
  }
  if(lock&&lock<=BREAK_TIME/2&&hurtArt.naturalWidth)drawHurt(dummy,2)
  else drawFighterSprite(c,'EMBER',impactArt,lock?0:w,dummy?h:0,w,h,-88,dummy?-164:-153,176,176)
  c.restore();return
 }
 if(!dummy&&!cast&&emberMotion.naturalWidth&&emberBasic.naturalWidth){
  let pose=-1
  if(flipTime&&z)pose=4
  else if(atk&&z)pose=7
  else if(atk&&atk<=.23&&atk>.07&&step>1)pose=step===2?10:11
  else if(!atk&&!z){
   if(guard)pose=8
   else if(landingTime)pose=5
   else if(!moving)pose=hp<maxHP*.4?6:9
  }
  if(pose>=0){
   c.translate(0,-z);c.scale(f,1)
   if(pose===9||pose===6)c.scale(1,1+Math.sin(breath)*(pose===6?.024:.012))
   if(pose===4)c.rotate((.095-flipTime)*7)
   emberSprite(c,pose);c.restore()
   if(!noteTime&&hp&&!down&&!broken){label('P1',x,y-z-166,18,'#ffcf65');label('▼',x,y-z-151,13,'#ffbd43')}
   return
  }
 }
 let id=dummy?8:stun?2:atk>.23?2:atk>.07?(step==3?5:3):guard?2:z?7:0
 if(dummy&&duel){drawBot();c.restore();return}
 if(!dummy&&cast)id=[3,5,1,2][cast.n]
 if(dummy){if(shake)c.rotate(Math.sin(shake*32)*.16)}
 else{c.translate(0,-z);c.scale(f,1);if(!cast&&(!moving||atk||z))c.translate(id===0?-5:id===2?-3:id===7?-5:0,0);if(!cast&&((id===0&&!moving)||id===2||id===3||id===5))c.scale(.84,1);if(stun)c.rotate(-.25);if(!moving&&!atk&&!cast&&!z&&!guard&&!stun)c.scale(1,1+.018*Math.sin(breath))}
 if(!dummy&&cast&&drawCast(cast)){/* Skill pose replaces locomotion. */}
 else if(!dummy&&!id&&moving&&!atk&&stride.naturalWidth){
  const i=strideIndex(), size=161
  drawFighterSprite(c,'EMBER',stride,(i%2)*627,Math.floor(i/2)*627,627,627,[-85,-82,-81,-85][i],[-148,-148,-141,-148][i],size,size)
 }else if(a.naturalWidth)drawFighterSprite(c,'EMBER',a,id%3*418+5,Math.floor(id/3)*418+5,408,408,-82,-148,164,164)
 c.restore()

 if(!dummy&&!noteTime){label('P1',x,y-z-166,18,'#ffcf65');label('▼',x,y-z-151,13,'#ffbd43')}
}
function fistWind(){
 const t=(.265-atk)/.26
 if(t<0||t>1)return
 const kick=!raika&&z,up=!kick&&step===3,reach=attackBox().reach
 c.save();c.translate(x,y-z);c.scale(f,1)
 c.globalAlpha=.46*Math.min(1,t*6,(1-t)*1.8)
 const tip=reach-32*Math.max(0,1-t*4)
 c.translate(tip,kick?-61:up?-103:-76)
 if(up)c.rotate(-.72)
 for(const side of [-1,1]){
  c.save();c.scale(1,side)
  // Short stepped streaks keep the leading edge aligned with the hitbox.
  const h=Math.round(t*5)
  for(const [dx,dy,len] of [[0,0,3],[2,3,4],[5,6,6],[10,9,8],[17,11,11],[27,13,14],[42,14,7]]){
   const lift=dy+Math.round(h*dy/14)
   rect(-dx-len,lift,len,2,raika?'#f9f6ff':kick&&monk?'#e2fbff':'#ffe3a2')
   if(dx<27)rect(-dx-len,lift+2,len,1,raika?'#c596ff':kick&&monk?'#62d2ff':'#ff993e')
  }
  rect(-42+Math.round(t*12),5,15,1,'#fff4ce')
  c.restore()
 }
 c.restore()
}
function draw(){
 c.clearRect(0,0,1280,720)
 for(let i=0;i<35;i++)rect((i*379+28*t)%1280,460-(i*43+t*24)%290,3,3,'#ffbe68bf')
 lightning()
 if(cast?.n===10){stormVeil(c,cast.time);stormRing(c,x,y,cast.time)}
 if(story&&!campaignRun&&wave===3&&gate.naturalWidth)c.drawImage(gate,0,0,1280,720)
 if(cast?.n===3&&!cast.hit)lotusFloor(c,x,y,cast.time-lotus.wind)
 if(lotusAfter)lotusFloor(c,lotusAfter.x,lotusAfter.y,t-lotusAfter.start)
 if(cast?.n===12)silenceFX(c,x,y,cast.time)
 if(story)chapterDraw();else{actor(y>ty);actor(y<=ty)}
 if(atk&&!rush&&!cast&&!stun&&!broken&&!down&&hp)fistWind()
 frostFX()
 if(cast?.n===10){
  stormFX(c,x,y,cast)
  if(cast.time>=.65&&cast.time<.73)rect(0,0,1280,720,'rgba(255,248,229,'+(.73-cast.time)*5+')')
 }
 for(let p of particles)rect(p.x,p.y,6,5,p.l>.18?'#fff6ae':'#ff8727')
 if(!duel&&life)label(combo+' HIT  '+damage+' DMG',clamp(tx,120,1160),ty-191-enemy.height,22,'#ffcd61')
 rect(24,22,82,82,'#ffcb7b');rect(27,25,76,76,'#382838')
 if(raika)raiFace(c,27,25,76,76)
 else if(monk)monkFace(c,27,25,76,76)
 else if(a.naturalWidth)c.drawImage(a,117,20,225,200,27,25,76,76)
 label(raika?'RAIKA':monk?'FREEZEL':'EMBER',119,46,25,'#fff2cf','left')
 ;[hp,mp].forEach((v,i)=>{let Y=55+i*25;rect(116,Y,249,21,'#211528');rect(156,Y+4,204*(i&&freeMP()?1:v/(i?100:maxHP)),13,i?'#43c9ff':'#f3484f');rect(156,Y+4,204*(i&&freeMP()?1:v/(i?100:maxHP)),3,'#ffffff66');label(i?'MP':'HP',135,Y+16,16);label(i&&freeMP()?'∞':Math.floor(v),353,Y+16,14,'white','right')})
 if(!duel){rect(1028,24,228,46,'#170f24df');rect(1028,24,5,46,'#ffa249');label('黃昏市集  /  練習場',1143,54,18)}
 if(!duel)label('F9  觸電測試',1247,170,16,'#dec0ff','right')
 if(!duel)label(raika?'F8  測試 · '+(nextIce?'寒星掌':'烈焰拳'):counterReady?'F8  下次對射 · 已就緒':'F8  單次對射',1247,146,16,counterReady?'#ffcb71':'#ffe4c1','right')
 if(!duel)label('F7  凍結預覽',1247,122,16,'#99eaff','right')
 if(!duel)label(freeMP()?'F6  無限 MP · 開':'F6  無限 MP · 關',1247,98,16,freeMP()?'#63efff':'#ffe4c1','right')
 if(hp<maxHP*.4&&!freeMP())label('回氣 ×2',376,96,16,'#ffd285','left')
 if(debug)label(Math.round(fps)+' FPS  X '+Math.round(x)+' Y '+Math.round(y)+' Z '+Math.round(z),28,137,18,'cyan','left')
 drawMagic()
 if(debug)drawSkillZones()
 if(paused&&!round){rect(0,0,1280,720,'#110c21a1');label(hp?'暫停  ·  ESC 繼續':'倒下了  ·  按重置再試',640,360,36)}
}
function frame(now){
 if(homeOpen){prev=now;requestAnimationFrame(frame);return}
 if(!rearArt.naturalWidth){
  prev=now
  if(retryAt&&now>=retryAt){
   retryAt=0
   rearArt.src=rearURL+'?retry='+ ++retries
  }
  c.clearRect(0,0,1280,720)
  label(retries?'正在重新載入角色動作…':'載入角色動作中…',640,360,24,'#ffdf96')
  requestAnimationFrame(frame)
  return
 }
 let dt=Math.min(.04,(now-prev)/1000);prev=now;fps=.93*fps+.07/(dt||.016);if(!paused&&!d.open&&!transitioning)update(dt);draw();requestAnimationFrame(frame)}
requestAnimationFrame(frame)

function burnFX(){
 if(enemy.burn>0){
  const Y=ty-enemy.height-(enemy.down?22:47)
  for(let j=-1;j<=1;j++)fx(2,tx+j*21,Y,53,85+26*Math.sin(t*29+j*2),j?-1:1,.78)
  label('燒傷',tx,ty-enemy.height-145,16,'#ffb444')
 }
 if(enemy.flash)label('−1',tx+36,ty-enemy.height-114+enemy.flash*130,21,'#ff9646')
}

function drawChase(g,hit){
 if(!chaseArt.naturalWidth)return false
 const [sx,sy,w,h,dx,dy]=hit?[786,145,978,605,-102,-146]:[53,122,688,660,-94,-153]
 const scale=.219
 drawFighterSprite(g,'EMBER',chaseArt,sx,sy,w,h,dx,dy,w*scale,h*scale)
 return true
}

// Only a launched foe can start a collision. A secondary knockdown carries no launch velocity.
function bodyImpact(source,from,to){
 const dir=Math.sign(to-from)
 if(source.height>118)return
 let hit=null,nearest=Infinity
 for(const other of foes){
  if(other===source||!other.hp||other.down||other.protect||other.height||other.vy||other.recoil)continue
  const dist=(other.x-from)*dir
  if(dist<0||dist>Math.abs(to-from)+2+foeBox(source).half+foeBox(other).half||Math.abs(other.y-ty)>2+foeBox(source).depth+foeBox(other).depth||dist>=nearest)continue
  hit=other;nearest=dist
 }
 if(!hit)return
 source.collided=true;source.flyX*=.6
 focusFoe(hit,()=>{
  const hpBefore=hit.hp
  land(8,hit.boss?42:0,0,dir,0,false,'block')
  if(hit.hp===hpBefore||!hit.hp||hit.boss||hit.down)return
  hit.recoil=.16;hit.recoilSpeed=dir*900;hit.broken=0
 })
}

function archerAI(e,dx,dy,dt){
 e.retreat=dec(e.retreat||0,dt);e.running=false
 if(e.wind){
  e.wind=dec(e.wind,dt)
  if(!e.wind){
   e.swing=.23;e.wait=.88
   shots.push({arrow:true,owner:e,x:tx+e.face*34,y:ty,dir:e.face,slope:0,age:0})
  }
  return
 }
 if(e.swing)return
 e.face=Math.sign(dx)||e.face
 const range=Math.abs(dx)
 if(Math.abs(dy)>12){ty=clamp(ty+Math.sign(dy)*126*dt,464,680);e.walk=true}
 const retreat=range<265&&tx-e.face*35>70&&tx-e.face*35<1210
 if(retreat&&!e.wasRetreating)e.retreat=.26
 e.wasRetreating=retreat;e.running=range>510
 if(retreat||range>510){
  tx=clamp(tx+e.face*(retreat?-168:152)*dt,70,1210);e.walk=true
 }
 if(!e.wait&&Math.abs(dy)<24&&range<=515&&(!retreat||range>190)){
  e.wind=.64;e.walk=false
 }
}
function arrowHeight(age){return 82+110*age-220*age*age}
function snapArrow(s,dt=0){
 fragments.push({x:s.x+speedX(s)*dt,y:s.y-arrowHeight(s.age+dt),dir:s.dir,age:0})
}
function flyArrow(s,dt){
 const prev=s.x
 s.x+=speedX(s)*dt;s.age+=dt
 const h=arrowHeight(s.age)
 if(h<=0||s.x<0||s.x>1280)return false
 const crosses=(X,Y,r)=>Math.abs(Y-s.y)<26&&(X-prev)*s.dir>=-r&&(X-s.x)*s.dir<=r
 if(story&&foes.some(e=>e!==s.owner&&e.hp&&!e.down&&crosses(e.x,e.y,foeBox(e).half)&&h>=e.height&&h<e.height+foeBox(e).height)){
  snapArrow(s);return false
 }
 if(mirror&&crosses(mirror.x,mirror.y,26)){mirror.hit=true;snapArrow(s);return false}
 if(playerInvulnerable()||down||h<z||h>z+body.height||!crosses(x,y,body.half))return true
 if(defend(null,'block',s.dir)){snapArrow(s);return false}
 if(stormArmor(14)){snapArrow(s);return false}
 // Projectiles interrupt the stance without triggering the counter.
 cast=null;clearInput();stopMotion();atk=queued=run=0;guard=rush=false
 rearFace=s.dir===f?f:0
 hp=Math.max(0,hp-14);stun=.22;x=clamp(x+s.dir*14,66,1214)
 if(!hp)round='落敗'
 return false
}
function arrowPart(head){
 rect(-14,-2,28,4,'#402335');rect(-14,-1,28,2,'#f0bb67')
 if(head){
  c.fillStyle='#edfaff';c.beginPath();c.moveTo(21,0);c.lineTo(8,-5);c.lineTo(11,0);c.lineTo(8,5);c.fill()
 }else for(let j=0;j<4;j++)rect(-14+j*3,-6+j,3,12-j*2,j%2?'#3fcfba':'#b5fff1')
}
function drawArrow(s){
 c.save();c.translate(s.x,s.y-arrowHeight(s.age));c.scale(s.dir,1)
 c.rotate(Math.atan2(440*s.age-110,620))
 c.translate(-14,0);arrowPart(false);c.translate(28,0);arrowPart(true);c.restore()
}
function drawFragments(){
 for(const p of fragments)for(const sign of [-1,1]){
  c.save();c.globalAlpha=1-p.age/.42
  c.translate(p.x+sign*(12+65*p.age),p.y-115*p.age+600*p.age*p.age)
  c.scale(p.dir,1);c.rotate(sign*p.age*10);arrowPart(sign===1);c.restore()
 }
}

const bowSheets=['archer','archer-hurt','archer-states'].map(name=>{
 const img=new Image();img.src=name+'.png';return img
})
const bowArt=bowSheets[0]
const bowSheet=i=>bowSheets[Math.floor(i/9)]
const bowFrames=[[73,28,276,372,143],[475,28,280,372,143],[899,28,275,372,143],[57,449,297,363,141],[452,450,349,360,142],[880,449,301,363,140],[44,865,333,360,138],[425,872,389,304,112],[836,1053,384,178,70],[75,60,290,327,136],[433,103,376,233,108],[841,181,395,171,70],[77,490,275,302,118],[455,475,326,315,138],[869,470,327,320,144],[65,914,282,297,135],[460,863,323,298,129],[873,943,307,271,104],[47,16,351,371,165],[457,7,314,381,165],[858,38,324,345,159],[35,420,365,395,172],[476,443,276,352,144],[900,445,280,358,142],[46,862,340,340,139],[469,855,294,358,139],[877,879,305,331,135]]
function bowSprite(g,i,size=1){
 const img=bowSheet(i)
 if(!img.naturalWidth)return
 const [sx,sy,w,h,height,offset=0]=bowFrames[i]
 const k=height*size/h,width=w*k*.94
 g.drawImage(img,sx,sy,w,h,offset*size-width/2,-height*size,width,height*size)
}
function opponentPortraits(){
 for(const [id,img] of [['patrol',enemyArt],['bowman',bowArt],['scorpion',scorpArt],['sentinel',sentinelArt]]){
  const g=$('#'+id+' canvas').getContext('2d')
  const paint=()=>{
   g.clearRect(0,0,112,112)
   if(id==='patrol')g.drawImage(img,0,0,img.naturalWidth/2,img.naturalHeight/2,0,0,112,112)
   else{g.save();g.translate(56,106);id==='sentinel'?sentinelSprite(g,0,.58):id==='scorpion'?scorpSprite(g,0,.65):bowSprite(g,0,.65);g.restore()}
  }
  if(img.naturalWidth)paint()
  else img.addEventListener('load',paint,{once:true})
 }
}
function archerPose(e){
 if(!e.hp||e.down)return e.hp&&e.down<.21?12:e.rearFace?11:8
 if(e.iceTime)return e.iceTime>ICE_STILL?18:19
 if(e.leap)return e.vy>0?16:25
 if(e.height)return e.rearFace?10:7
 if(e.broken)return e.broken>BREAK_TIME/2?14:15
 if(shake||e.recoil)return e.rearFace?9:6
 if(e.guard)return 13
 if(e.wind)return e.wind>.38?3:4
 if(e.swing)return 5
 if(e.retreat)return e.retreat>.1?16:17
 if(e.walk)return (e.running?24:1)+(Math.sin(t*15)>0?0:1)
 return e.hp<64&&Math.sin(t*5)>0?26:0
}
function drawArcher(e){
 const pose=archerPose(e)
 c.translate(0,-e.height)
 if(e.wind){label('瞄準',0,-165,15,'#ffd27d');rect(-26,-157,52,3,'#392129');rect(-26,-157,52*(1-e.wind/.64),3,'#ffca61')}
 if(e.broken)label('防崩',0,-164,15,'#ffb545')
 const rear=pose>=9&&pose<=11
 c.scale(rear?e.rearFace:e.face,1);bowSprite(c,pose)
}

// Pure visual layer. Negative age is the warning, zero is the single damage frame.
function lotusFloor(g,X,Y,age,scale=1){
 if(age< -lotus.wind||age>1.55)return
 const {rx,ry}=lotus,charge=clamp(1+age/lotus.wind,0,1)
 const fade=clamp(1-age/1.2,0,1)
 g.save();g.translate(X,Y);g.scale(scale,scale)
 if(age<0){
  g.strokeStyle='rgba(255,207,120,'+(.16+.19*charge)+')';g.lineWidth=1.6
  g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);g.stroke()
 }
 g.save();g.scale(1,ry/rx)
 const glow=g.createRadialGradient(0,0,0,0,0,rx)
 glow.addColorStop(0,'#ffbf41');glow.addColorStop(.56,'#ec4215');glow.addColorStop(1,'#ed160000')
 g.globalAlpha=age<0 ? .22*charge:.68*fade*fade;g.fillStyle=glow;g.fillRect(-rx,-rx,2*rx,2*rx)
 for(let i=0;i<15;i++){
  g.save();g.rotate(i*2.4)
  const len=rx*(.7+.26*Math.sin(19*i))*(.45+.55*charge)
  const trace=()=>{
   g.beginPath();g.moveTo(21,0)
   for(let j=1;j<=7;j++)g.lineTo(21+(len-21)*j/7,Math.sin(i*83+j*21)*13)
   g.moveTo(len*.55,0);g.lineTo(len*.71,29);g.lineTo(len*.87,33);g.stroke()
  }
  g.globalAlpha=age<0 ? .23*charge:.75*fade
  g.strokeStyle='#511223';g.lineWidth=9;trace()
  g.globalAlpha*=.7+.3*Math.cos(age*17+i)
  g.strokeStyle=age<.21?'#ffdc74':'#ff6328';g.lineWidth=3;trace()
  g.restore()
 }
 if(age>=0&&age<.42){
  const p=age/.42
  g.globalCompositeOperation='lighter'
  for(let j=0;j<2;j++){
   g.globalAlpha=(1-p)*.78;g.lineWidth=(1-p)*10+1
   g.strokeStyle=j?'#ff631c':'#ffde81'
   g.beginPath();g.arc(0,0,rx*(1-(1-p)**3)*(1-j*.16),0,Math.PI*2);g.stroke()
  }
 }
 g.restore()
 if(age>.2){
  for(let i=0;i<22;i++){
   const p=(age-.2-i%5*.053)/1.13
   if(p<=0||p>=1)continue
   const a=i*2.4,r=rx*(.22+.55*(i%6)/5)
   const dx=r*Math.cos(a)+25*Math.sin(a+3*p),dy=r*ry/rx*Math.sin(a)-p*(78+i%4*19)
   const size=20+p*44
   const smoke=g.createRadialGradient(dx,dy,0,dx,dy,size)
   smoke.addColorStop(0,i%2?'#ffdeba':'#c8b3b9');smoke.addColorStop(1,'#aa8ba000')
   g.globalAlpha=.18*Math.sin(Math.PI*p);g.fillStyle=smoke
   g.fillRect(dx-size,dy-size,2*size,2*size)
  }
 }
 if(age>0&&age<.9){
  g.globalCompositeOperation='lighter';g.globalAlpha=1-age/.9
  for(let i=0;i<36;i++){
   g.fillStyle=i%3?'#ff7729':'#ffe28b'
   g.fillRect(Math.sin(i*27)*rx*(.3+.75*age),Math.cos(i*21)*42-age*(85+i%7*34)+90*age*age,3,4+i%5)
  }
 }
 g.restore()
}

const scorpNames='待機 防禦 奔跑一 雙刃斬 起跳 正面受擊 步行一 步行二 奔跑二 煞車 下落 落地 背面受擊 向後擊飛 向前擊飛 仰躺 趴臥 起身 防崩一 防崩二 翻滾 空中受身 喘氣 重傷 冰凍命中 凍結 雷殛 麻痺 石化 睡眠 蓄勢 雙刃一 雙刃二 蠍尾突刺 翻身撤離 撤步'.split(' ')
const scorpArt=new Image()
scorpArt.src='scorpion-v3.webp'
const strideArt=new Image()
strideArt.src='scorpion-steps.webp'
const strideCells={"2":[1024,0,20],"6":[0,0,0],"7":[512,0,0],"8":[512,224,20],"36":[256,0,2],"37":[768,0,2],"38":[0,224,0],"39":[256,224,0],"40":[768,224,0],"41":[1024,224,0]}
const walkSteps=[6,36,7,37],runSteps=[2,38,39,8,40,41]
function advanceStride(e,distance){
 e.stride=((e.stride||0)+distance/(e.running?148:122))%1
}
function scorpSprite(g,i,size=1){
 const cell=strideCells[i],sheet=cell?strideArt:scorpArt
 if(!sheet.naturalWidth)return
 const [sx,sy,lift]=cell||[i%6*256,Math.floor(i/6)*224,0]
 const [w,h,anchor,height]=scorpRects[i],k=size*height/h
 drawFighterSprite(g,'SCORPION',sheet,sx,sy,w,h,-anchor*k,-(height+lift)*size,w*k,height*size)
}
function scorpPose(e){
 if(!e.hp||e.down)return e.hp&&e.down<.21?17:e.rearFace?16:15
 if(e.iceTime)return e.iceTime>ICE_STILL?24:25
 if(e.broken)return e.broken>BREAK_TIME/2?18:19
 if(e.leap)return e.escape?(e.vy>200?20:e.vy> -180?34:21):e.vy>0?4:10
 if(e.height)return e.rearFace?14:13
 if(shake||e.recoil)return e.rearFace?12:e.hp<20?23:5
 if(e.guard)return 1
 if(e.wind)return e.move===2?3:e.wind>.4?9:30
 if(e.swing)return e.move===3?33:e.move===1?31:32
 if(e.landing)return e.escape?35:11
 if((e.walk||e.stepHold)&&e.scorpion){
  const frames=e.running?runSteps:walkSteps
  return frames[Math.floor((e.stride||0)*frames.length)%frames.length]
 }
 if(e.walk)return e.running?[2,6,8,7][Math.floor(t*15)%4]:[6,0,7,0][Math.floor(t*10)%4]
 return e.hp<26?22:0
}
function drawScorp(e){
 const pose=scorpPose(e)
 c.translate(0,-e.height)
 if(e.wind&&e.move===3){label('毒刺',0,-169,16,'#f7baff');rect(-26,-161,52*(1-e.wind/.48),3,'#db84ff')}
 if(e.broken)label('防崩',0,-165,15,'#ffd396')
 c.scale(([12,14,16].includes(pose)&&e.rearFace)||e.face,1)
 if(e.wind&&e.move===3){c.shadowColor='#ce4eff';c.shadowBlur=10}
 scorpSprite(c,pose)
}
function scorpAI(e,dx,dy,dt){
 if(e.swing)return
 if(e.afterSwing){
  e.afterSwing=false
  if(e.move===1){e.move=2;e.wind=.13;return}
  e.wait=.58
  if(e.move===3&&tx-e.face*155>70&&tx-e.face*155<1210){
   e.escape=true;e.leap=-e.face*300;e.height=1;e.vy=395
  }else e.guard=.38
  return
 }
 const dist=Math.abs(dx),lane=Math.abs(dy),poison=!(e.pattern%2),reach=poison?175:85
 if(dist>6)e.face=Math.sign(dx)
 if(e.wait&&dist<120)return
 // Separate start/stop thresholds so crowd separation cannot toggle gait every frame.
 e.align=lane>(e.align?8:16)
 if(e.align){ty=clamp(ty+Math.sign(dy)*Math.min(lane,dt*145),464,680);e.walk=true}
 if(dist>reach){
  e.running=dist>(e.running?154:210)
  tx=clamp(tx+e.face*Math.min(dist-reach,dt*(e.running?304:173)),70,1210);e.walk=true
 }else if(lane<26&&!e.wait&&(!story||!attackDelay)){
  e.move=poison?3:1;e.pattern=(e.pattern||0)+1;e.wind=poison?.48:.31
  if(story)attackDelay=.88
 }else if(!e.wait&&!e.jumpCD&&dist<95&&tx+e.face*175>70&&tx+e.face*175<1210){
  e.escape=false;e.leap=e.face*275;e.vy=470;e.height=1;e.jumpCD=3
 }
}
function poisonTick(dt){
 if(iceTime||playerCharge.petrified){venom=0;return}
 if(!venom)return
 venom=dec(venom,dt)
 while(poisonHits<8&&venom<=14-poisonHits*2+1e-8){
  poisonHits++;hp=Math.max(0,hp-1)
  if(!hp){round='落敗';venom=0;break}
 }
}
function poisonFX(){
 c.save();c.translate(x,y-z)
 for(let n=0;n<10;n++){
  const u=((16-venom)/2+n*.37)%1,r=4+n%4
  c.globalAlpha=Math.min(1,u*6,(1-u)*8)
  c.save();c.translate(Math.round((n%2?1:-1)*(38+n*3+9*Math.sin(u*6+n*4))),-8-u*(155+n%4*14))
  if(u>.89){
   for(let k=0;k<5;k++){let d=r+65*(u-.89);rect(Math.cos(k*1.257)*d,Math.sin(k*1.257)*d,3,3,'#b243ff')}
  }else{
   c.shadowColor='#b600ff';c.shadowBlur=5
   for(const [size,col] of [[r,'#551180'],[r-1,'#da6bff'],[r-2,'#9626df']]){
    c.fillStyle=col;c.beginPath();c.arc(0,0,size,0,7);c.fill();c.shadowBlur=0
   }
   rect(-r*.55,-r*.55,3,3,'#fff2ff')
  }
  c.restore()
 }
 c.restore()
}

const scorpRects=[[176,204,97,141],[167,200,94,138],[203,161,102,108],[226,186,88,128],[176,183,93,126],[206,193,113,133],[177,208,90,140],[180,210,94,141],[198,164,99,110],[166,164,83,113],[191,181,97,125],[172,136,89,94],[167,173,92,119],[199,149,92,103],[221,110,111,76],[200,94,98,65],[239,100,112,69],[160,144,83,99],[199,200,103,138],[145,206,78,142],[146,149,74,103],[200,189,100,130],[147,171,79,118],[161,158,87,109],[222,222,111,163],[205,222,103,164],[218,222,109,153],[159,212,80,146],[157,202,79,139],[170,189,85,130],[195,181,96,125],[212,187,91,129],[254,161,97,125],[204,152,82,105],[152,162,76,112],[213,152,109,105],[156,211,83,141],[152,212,79,142],[168,188,86,126],[190,191,95,128],[177,189,90,127],[184,192,92,129]]

const sentinelArt=new Image()
sentinelArt.src='guard-v2.webp'
// Check the same image object that drawSentinel uses. Never start a fight with invisible enemies.
async function prepareSandSprites(){
 async function ready(img,source,backup=source){
  for(const url of [null,source,backup]){
   if(url)img.src=url
   try{
    if(img.decode)await img.decode()
    if(img.naturalWidth&&img.naturalHeight)return
   }catch{}
  }
  throw Error('Cannot decode '+source)
 }
 await Promise.all([ready(sentinelArt,'guard-v2.webp','guard-fallback.png'),ready(scorpArt,'scorpion-v3.webp'),ready(strideArt,'scorpion-steps.webp')])
}
const sentinelRects=[[195,222,94,163],[213,212,96,146],[217,209,104,144],[254,205,94,151],[197,216,97,149],[238,219,121,151],[189,222,89,163],[179,222,84,163],[241,209,116,144],[219,210,103,145],[216,210,108,145],[212,170,102,117],[183,187,88,129],[233,165,117,114],[254,124,127,90],[228,117,112,81],[254,104,127,75],[233,168,107,116],[236,219,116,151],[193,222,95,158],[150,165,75,114],[232,215,116,148],[182,199,91,137],[193,170,97,117],[229,222,115,184],[224,222,112,181],[226,222,113,171],[198,222,99,163],[185,222,93,163],[186,212,93,146],[178,222,82,180],[249,210,107,145],[240,222,113,154],[254,203,91,147],[232,203,109,140],[254,210,114,145]]
scorpNames.push('步行交會一','步行交會二','跑步落地一','跑步蹬地一','跑步落地二','跑步蹬地二')
const sentinelNames=scorpNames.slice(0,30).concat('彎刀蓄勢 彎刀橫斬 收盾 盾擊 衝鋒蓄勢 沙塵衝鋒'.split(' '))
function sentinelSprite(g,i,size=1){
 if(!sentinelArt.naturalWidth)return
 const [w,h,anchor,height]=sentinelRects[i],k=size*height/h
 drawFighterSprite(g,'DUNE_GUARD',sentinelArt,i%6*256,Math.floor(i/6)*224,w,h,-anchor*k,-height*size,w*k,height*size)
}
function drawSentinel(e){
 let pose=scorpPose(e)
 if(e.wind)pose=e.move===3?(e.wind>.45?34:35):e.move===2?32:30
 else if(e.swing)pose=e.move===3?35:e.move===2?33:e.swing>.09?3:31
 c.translate(0,-e.height)
 if(e.broken)label('防崩',0,-191,15,'#ffd396')
 else if(e.wind&&e.move===3)label('衝鋒',0,-191,15,'#ffcf78')
 c.scale(([12,14,16].includes(pose)&&e.rearFace)||e.face,1)
 sentinelSprite(c,pose)
}
function sentinelAI(e,dx,dy,dt){
 if(e.swing)return
 if(e.afterSwing){
  e.afterSwing=e.heavy=false;e.wait=.55
  if(!e.shieldCD){e.guard=1.5;e.shieldCD=4}
  return
 }
 const dist=Math.abs(dx),lane=Math.abs(dy)
 e.face=Math.sign(dx)||e.face
 if(!e.shieldCD&&lane<42&&dist<235&&(atk||shots.some(s=>!s.arrow&&Math.abs(s.x-tx)<175))){
  e.guard=1.5;e.shieldCD=4;return
 }
 const charge=dist>152&&dist<280&&!e.wait&&(!story||!attackDelay)
 if(lane>12){ty=clamp(ty+Math.sign(dy)*dt*95,464,680);e.walk=true}
 if(dist>93&&!charge){tx=clamp(tx+e.face*dt*109,70,1210);e.walk=true}
 if((dist<104||charge)&&lane<26&&!e.wait&&(!story||!attackDelay)){
  e.pattern=(e.pattern||0)+1
  e.move=charge?3:e.pattern%2?1:2
  e.heavy=e.move!==1;e.wind=[0,.54,.43,.99][e.move]
  if(story)attackDelay=1
 }
}
