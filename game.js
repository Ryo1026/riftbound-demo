import { clamp } from './physics/clamp.js'
import { fighterFrame, strideIndex } from './render/fighter-frame.js'
import {
 BRAKE, BREAK_TIME, AIR_HIT, DASH_WIND, chaseHit, punches, finisherTime, lotus,
 ICE_DURATION, ICE_STILL, mirrorWind, mirrorEnd, silenceRadiusY,
 thunderStart, thunderHit, stormLock, stormHit, stormRange, moonRise, moonDive,
 waveRange, returnDuration, cutTimes
} from './combat/timeline.js'
import { poseIndex, barragePose, heavyFrame } from './heroes/ember/animation.js'
import { icePose, meltFrame } from './heroes/freezel/animation.js'
import { thunderPose, returnPose, moonPose, stormPose, flipStart, raiSlashes, returnHidden } from './heroes/raika/animation.js'
import { lotusFloor, barrageFlame } from './heroes/ember/flames.js'
import { snow, iceStar, iceLotus, mist, mirrorBlast } from './heroes/freezel/effects.js'
import { silenceFX } from './heroes/freezel/silence-fx.js'
import { thunderFX, returnFX, moonFX } from './heroes/raika/effects.js'
import { stormVeil, stormRing, stormFX } from './heroes/raika/storm-fx.js'
import { createBattleState, createFighterState, resetCombatState } from './combat/state.js'
import { createSpriteRenderer } from './calibration.js'
import { skillById, chaseSkill } from './combat/skills.js'
import { createRoster } from './heroes/registry.js'
import { runFrame } from './runtime/loop.js'
import { steer } from './physics/steer.js'
import { speedX, speedY } from './physics/velocity.js'
import { clashTime } from './physics/clash.js'

// One local player per running game. The battle owns world effects and wave progress.
export function startGame(calibration){
 const {fighters, fighterById, actionById} = createRoster([defineEmber(),defineFreezel(),defineRaika()])
 const battle=createBattleState()
 const player=createFighterState(fighters[0])
 const silenceArt=new Image()
silenceArt.src='frost-silence.png'
function drawMelt(g,m){
 g.save();g.translate(m.x,m.y);g.scale(m.dir,1)
 sprite(g,meltFrame(m.age))
 g.restore()
}
function drawMirror(g,X,Y,dir){
 g.save();g.translate(X,Y);g.scale(dir,1)
 g.globalAlpha=.9
 g.fillStyle='#82efff55';g.beginPath();g.ellipse(0,0,56,11,0,0,7);g.fill()
 sprite(g,50,1.07)
 g.restore()
}
const sheets=['monk','monk-fight','monk-hurt','monk-brake','ice-hit','ice-still','frost-art','ice-casts','mirror','mirror-melt','stone','palsy','zap','sleep'].map(name=>{
 const img=new Image();img.src=name+'.png';return img
})
// Source bounds and display heights, anchored at the feet.
const monkFrames=[
 [43,14,273,387,146],[461,28,265,370,143],[896,53,273,345,134],
 [45,446,301,364,142],[463,442,266,368,143],[872,423,268,339,132],
 [39,868,333,344,132],[448,849,301,381,141],[847,854,373,301,116],
 [36,45,294,334,135],[439,50,370,328,132],[878,42,316,338,139],
 [38,467,284,313,129],[440,493,331,284,115],[853,474,358,303,121],
 [35,854,316,351,133],[435,844,328,321,133],[828,928,378,254,96],
 [60,43,285,350,132],[432,102,362,282,105],[842,222,375,165,65],
 [54,449,312,341,131],[437,483,358,247,99],[857,546,373,197,75],
 [63,883,291,330,126],[452,877,310,334,132],[908,851,247,363,139],
 [114,97,452,443,132],[661,97,469,438,131],[88,694,380,474,137],[685,757,469,389,112],
 [6,31,566,580,174],[591,43,629,566,174],[6,648,571,575,175],[584,636,651,594,202],
 [55,43,518,554,171],[670,44,528,552,171],[51,651,521,550,172],[655,651,559,550,200],
 [67,64,445,481,153,16],[715,110,427,432,145,7],[32,698,552,479,158,1],[672,745,552,432,142,24],
 [62,98,405,432,149,-9],[646,112,416,419,146,3],[74,631,410,548,186,-8],[670,762,449,437,134,15],
 [65,70,495,501,157],[632,120,574,406,122],[26,732,550,423,128],[661,651,513,514,160],
 [64,65,760,778,121],[920,555,800,288,48],
 [35,26,530,575,161],[650,57,530,547,157],[26,653,518,575,157],[564,635,670,598,206],
 [35,5,510,583,166],[651,6,534,581,166],[39,632,494,589,165],[606,631,602,605,208],
 [5,5,616,595,180],[632,5,616,595,180],[5,614,550,624,179],[566,614,676,632,217],
 [205,45,860,1150,162],[678,24,495,565,160],[70,642,492,585,163],[642,638,547,588,206]
]
const frameNames='待機一 待機二 喘氣 步行一 步行二 跳躍 奔跑一 奔跑二 衝刺跳 掌擊 刺杖 上挑 防禦 重擊蓄力 衝刺重擊 跳踢 衝刺跳攻 滑行 正面受擊 向後擊飛 仰躺 背面受擊 向前擊飛 趴臥 起身 防崩一 防崩二 煞車一 煞車二 空中受身 落地 FREEZEL EMBER 盜賊 赤獅 FREEZEL EMBER 盜賊 赤獅 下劈 霜輪起勢 霜輪旋杖 霜輪結界 寒星蓄勢 寒星掌 冰蓮舉杖 冰蓮破 冰鏡結印 化霧穿行 冰鏡落地 冰分身 融冰一 融冰二 凜 燼 盜賊 赤獅 凜 燼 盜賊 赤獅 凜 燼 盜賊 赤獅 凜 燼 盜賊 赤獅'.split(' ')
const napArt=new Image();napArt.src='monk-nap.png'
function frameSheet(i){
 if(i===65)return napArt
 if(i<27)return sheets[Math.floor(i/9)]
 if(i<51)return sheets[3+Math.floor((i-27)/4)]
 if(i<53)return sheets[9]
 return sheets[10+Math.floor((i-53)/4)]
}
// Local horizontal corrections in combat pixels, applied after facing is mirrored.
// Anchor hips and planted feet, excluding cape, hair, weapons and extended limbs.
const backstepArt=new Image()
backstepArt.src='mirror-backstep.png'
function sprite(g,i,scale=1){
 if(i===104){
  if(!backstepArt.naturalWidth)return sprite(g,5,scale)
  const k=scale/1.07
  drawFighterSprite(g,'FREEZEL',backstepArt,0,0,1359,1158,-93*k,-180*k,210*k,179*k)
  return
 }
 if(i>=100&&i<104){
  if(silenceArt.naturalWidth)drawFighterSprite(g,'FREEZEL',silenceArt,(i-100)*320,0,320,240,-160,-207,320,240)
  return
 }
 const img=frameSheet(i)
 if(!img.naturalWidth)return
 const [sx,sy,w,h,height,offset=0]=monkFrames[i],k=height*scale/h
 drawFighterSprite(g,i===32||i===36?'EMBER':'FREEZEL',img,sx-3,sy-3,w+6,h+6,offset*scale-(w+6)*k/2,-(h+3)*k,(w+6)*k,(h+6)*k)
}
function monkFace(g,x,y,w,h){
 if(sheets[0].naturalWidth)g.drawImage(sheets[0],144,29,169,169,x,y,w,h)
}
function showSprites(){
 $('#sheets h2').textContent=player.isRaika?'霆 · RAIKA':player.isFreezel?'凜 · FREEZEL':'燼 · EMBER'
 const moves=$('#posesGrid'),ice=$('#iceGrid')
 const electricity=$('#electricGrid'),states=$('#stateGrid')
 electricity.replaceChildren();states.replaceChildren()
 moves.replaceChildren();ice.replaceChildren()
 function card(grid,name,img,render){
  const box=document.createElement('div'),canvas=document.createElement('canvas')
  canvas.width=236;canvas.height=230
  const g=canvas.getContext('2d')
  g.translate(118,213)
  const paint=()=>render(g)
  if(img.naturalWidth)paint()
  else img.addEventListener('load',paint,{once:true})
  box.append(canvas,name);grid.append(box)
 }
 function tiles(img,cols,rows,names){
  names.forEach((name,i)=>card(moves,name,img,g=>{
   const w=img.naturalWidth/cols,h=img.naturalHeight/rows,k=Math.min(218/w,195/h)
   g.drawImage(img,i%cols*w,Math.floor(i/cols)*h,w,h,-w*k/2,-h*k,w*k,h*k)
  }))
 }
 if(!player.isFreezel&&!player.isRaika){
  tiles(a,3,3,['原始站姿','前衝','抱拳','直拳','火球出手','上鉤拳','奔跑','跳躍'])
  tiles(stride,2,2,['步行一','步行二','奔跑一','奔跑二'])
  tiles(brakes,2,2,['煞車一','煞車二'])
  tiles(actionArt,2,2,['滑行'])
  ;['重拳蓄勢','重拳轉肩','衝刺重拳','重拳收勢','空中受身','落地','喘氣','跳踢','防禦','待機','第二拳','第三拳'].forEach((name,i)=>card(moves,name,i<9?emberMotion:emberBasic,g=>emberSprite(g,i)))
  ;['炎獄・蓄勢','炎獄・左拳','炎獄・右拳','炎獄・終拳','衝刺跳','衝刺跳攻準備','衝刺跳攻'].forEach((name,i)=>card(moves,name,i<4?barrageArt:jumpArt,g=>emberSprite(g,13+i)))
  tiles(impactArt,2,2,['防崩一'])
  ;['正面受擊','向後擊飛','防崩二'].forEach((name,i)=>card(moves,name,hurtArt,g=>{
   const [x1,x2]=hurtBounds[i],w=x2-x1
   g.drawImage(hurtArt,x1,0,w,512,-w*.19,-194,w*.38,194)
  }))
  ;['背面受擊','向前擊飛','趴臥'].forEach((name,i)=>card(moves,name,rearArt,g=>{
   const [l,t,r,b]=heroRearBounds[i],w=r-l,h=b-t,k=Math.min(215/w,180/h)
   g.drawImage(rearArt,l*3,t*3,w*3,h*3,-w*k/2,-h*k,w*k,h*k)
  }))
  tiles(fallArt,2,2,['仰躺','起身'])
  tiles(poses[0],2,2,['火球一','火球二','昇龍焰一','昇龍焰二'])
  for(const hit of [false,true])card(moves,hit?'追尾出拳':'追尾蓄力',chaseArt,g=>drawChase(g,hit))
  tiles(poses[1],2,2,['炎突一','炎突二','焚天紅蓮破一','焚天紅蓮破二'])
 }
 const raiLabels=frameNames.slice(0,31).concat(['空中下劈','麻痺','雷殛','石化','睡眠','冰凍命中','凍結','收刀'])
 raiLabels.splice(9,3,'拔刀','回斬','上挑');raiLabels[15]='跳斬';raiLabels[16]='空中舉刀'
 raiLabels[40]='低掃';raiLabels[41]='終斬'
 const order=Array.from({length:39},(_,i)=>i)
 order.splice(12,0,40,41)
 ;['迅雷・蓄勢','迅雷・拔刀','迅雷・納刀','迅雷・收勢'].forEach((name,j)=>{raiLabels[42+j]=name;order.push(42+j)})
 ;['雙返・靜心','雙返・聽息','雙返・一斬'].forEach((name,j)=>{raiLabels[46+j]=name;order.push(46+j)})
 ;['千雷・聚氣','千雷・拔刀','千雷・納刀','千雷・歸鞘'].forEach((name,j)=>{raiLabels[50+j]=name;order.push(50+j)})
 order.forEach(i=>{
  const name=raiLabels[i]
  const base=i<32||i>=38
  if(base&&!player.isRaika)return
  const grid=base?moves:i<34?electricity:i<36?states:ice
  const [,,w,h]=raiRects[i]
  card(grid,base?name:'RAIKA · '+name,raiImage(i),g=>raiSprite(g,i,Math.min(1.04,Math.min(184*h/(w*raiHeights[i]),112/(w*raiHeights[i]/(2*h)+Math.abs(raiShift[i]||0))))))
 })
 if(player.isRaika)['昇月・蓄勢','昇月・上挑','落霞・舉刀','落霞・俯衝'].forEach((name,i)=>card(moves,name,moonArt,g=>raiSprite(g,54+i)))
 const scorpGrid=$('#scorpionGrid')
 scorpGrid.replaceChildren()
 scorpNames.forEach((name,i)=>{
  const grid=i<24||i>=30?scorpGrid:i<26?ice:i<28?electricity:states
  const [w,h,anchor,height]=scorpRects[i]
  card(grid,(grid===scorpGrid?'':'毒蠍 · ')+name,strideCells[i]?strideArt:scorpArt,g=>scorpSprite(g,i,Math.min(1.15,112*h/(height*Math.max(anchor,w-anchor)))))
 })
 const sentinelGrid=$('#sentinelGrid')
 sentinelGrid.replaceChildren()
 sentinelNames.forEach((name,i)=>{
  const grid=i<24||i>=30?sentinelGrid:i<26?ice:i<28?electricity:states
  const [w,h,anchor,height]=sentinelRects[i]
  card(grid,(grid===sentinelGrid?'':'衛士 · ')+name,sentinelArt,g=>sentinelSprite(g,i,Math.min(1.1,104*h/(height*Math.max(anchor,w-anchor)))))
 })
 const archerGrid=$('#archerGrid')
 archerGrid.replaceChildren()
 const bowNames='待機 步行一 步行二 搭箭 拉弓 放箭 正面受擊 向後擊飛 仰躺 背面受擊 向前擊飛 趴臥 起身 防禦 防崩一 防崩二 後撤 落地 冰凍命中 凍結 麻痺 雷殛 石化 睡眠 奔跑一 奔跑二 喘氣'.split(' ')
 for(const i of [0,1,2,24,25,26,3,4,5,16,17,13,14,15,6,7,8,9,10,11,12,18,19,20,21,22,23]){
  const grid=i<18||i>=24?archerGrid:i<20?ice:i<22?electricity:states
  card(grid,(grid===archerGrid?'':'弓手 · ')+bowNames[i],bowSheet(i),g=>bowSprite(g,i,1.08))
 }
 if(player.isFreezel)['持杖','合十','凝霜','立掌'].forEach((name,i)=>card(moves,'凝霜俱寂 · '+name,silenceArt,g=>sprite(g,100+i)))
 frameNames.forEach((name,i)=>{
  if(player.isFreezel&&i===49)card(moves,"冰鏡後撤",backstepArt,g=>sprite(g,104,.94))
  const frozen=i>=31&&i<39
  if(i>=53){
   const state=['石化','麻痺','雷殛','睡眠'][Math.floor((i-53)/4)]
   card(i>=57&&i<65?electricity:states,name+' · '+state,frameSheet(i),g=>sprite(g,i,.91))
   return
  }
  if(!frozen&&!player.isFreezel)return
  const img=frameSheet(i)
  card(frozen?ice:moves,frozen?name+(i<35?' · 命中':' · 凍結'):name,img,g=>sprite(g,i,frozen?.94:1.1))
 })
}

function freezeFoe(target){
 if(!target.hp||target.down||target.protect)return
 if(target.nefra)stopQueen(target)
 target.iceTime=ICE_DURATION
 target.vy=Math.min(target.vy||0,0)
 target.recoil=target.leap=target.broken=target.flyX=target.blockTime=0
 target.quake=false
 target.wind=target.swing=target.guard=target.charge=0
 target.afterSwing=target.heavy=target.walk=false
}

function frostCommand(i){
 if(player.cast?.n===7&&(i===1||i===3)){
  if(player.cast.time<mirrorWind&&(i===1?-1:1)===-player.cast.dir)player.cast.backstep=true
  player.dirTime=player.prefix=player.finishTime=0
  return true
 }
 if(player.cast?.n===5&&!player.cast.hit&&(i===0||i===2)){
  player.cast.aim=i===0?-1:1
  return true
 }
 if(i===6){player.prefix=.4;player.finishTime=player.dirTime=0;return true}
 if(i<4&&(player.prefix||player.held[6])){player.dirTime=.4;player.dirKey=i;return !!player.cast}
 const dir=player.dirTime?player.dirKey:player.held[6]?[0,2,1,3].find(k=>player.held[k]):undefined
 if(i===5&&(player.prefix||player.held[6])&&dir===undefined){player.finishTime=.4;return true}
 const n=i===4&&player.finishTime?12:i===5&&(dir===1||dir===3)?7:i===5&&dir===0?4:i===4&&dir===2?6:i===4&&(dir===1||dir===3)?5:0
 if(!n)return !!player.cast
 player.prefix=player.dirTime=player.finishTime=0
 const face=(n===5||n===7)?(dir===1?-1:1):player.facing
 if(player.cast||player.z||player.velocityZ>0)player.pending={n,face,ttl:.8}
 else startCast(n,face)
 return true
}
function mirrorTick(b){
 if(b.landed)return
 b.landed=b.time>=mirrorEnd
 player.x=clamp(b.origin+(b.backstep?-1:1)*b.dir*228*mirrorProgress(b.time),66,1214)
}
function afterWindup(release){
 return b=>{
  if(b.hit||b.time<skillById[b.n].windup)return
  b.hit=true
  release(b)
 }
}
function releaseLotus(b){
 const center=player.x+player.facing*113
 if(battle.debug)traceZone(6,'冰蓮破',center,player.y,110,49,'<152','oval')
 clearProjectiles((d,l,h)=>h<152&&Math.hypot((d-113)/110,l/49)<=1)
 player.blooms.push({x:center,y:player.y,dir:player.facing,time:0})
 smashArea((d,l)=>Math.hypot((d-113)/110,l/49)<=1)
 let shattered=false
 eachFoe(()=>{
  if(!battle.enemy.hp||battle.enemy.protect||battle.enemy.down||battle.round||battle.enemy.height>=152||Math.hypot((battle.targetX-center)/110,(battle.targetY-player.y)/49)>1)return
  if(battle.enemy.iceTime){
   land(skillById[6].shatter,0,610,player.facing,0,false,'break',162,true)
   shattered=true
  }else{
   const guarded=guardFaces(player.facing)
   land(skillById[6].damage,0,0,player.facing,0,false,'break')
   if(battle.duel&&!guarded)freezeFoe(battle.enemy)
  }
 })
 if(shattered&&b.paid){
  const refund=Math.min(skillById[6].refund,b.paid)
  player.mp=Math.min(100,player.mp+refund)
  message('破冰 · MP +'+refund)
 }
}
function flyStar(s,dt){
 const prev=s.x
 s.x+=speedX(s)*dt;s.y+=speedY(s)*dt
 if(battle.debug)traceZone(s,'寒星掌',prev+s.dir*360*dt,s.y,36+360*dt,34,'<106')
 let nearest=Infinity,target=null
 eachFoe(()=>{
  const d=(battle.targetX-prev)*s.dir
  if(!battle.enemy.down&&!battle.enemy.protect&&battle.enemy.height<106&&Math.abs(battle.targetY-s.y)<20+foeBox(battle.enemy).depth&&d>=-16-foeBox(battle.enemy).half&&d<=16+foeBox(battle.enemy).half+720*dt&&d<nearest){
   nearest=d;target=battle.enemy
  }
 })
 if(target)eachFoe(()=>{if(battle.enemy===target)iceStrike(skillById[5].damage,false,s.dir)})
 return !target&&s.x>0&&s.x<1280&&s.y>420&&s.y<725
}
function inWard(){return Math.hypot((battle.targetX-player.x)/76,(battle.targetY-player.y)/34)<=1&&Math.abs(player.z-battle.enemy.height)<100}
function iceStrike(amount,pierce,dir=Math.sign(battle.targetX-player.x)||player.facing){
 if(battle.enemy.protect||battle.enemy.down||!battle.enemy.hp||battle.round)return
 const blocked=battle.duel&&!pierce&&guardFaces(dir),wasIce=battle.enemy.iceTime
 land(amount,0,0,dir,0,false,pierce?'pierce':'block')
 if(battle.duel&&!blocked&&!wasIce)freezeFoe(battle.enemy)
}
function storm(){
 if(battle.debug)traceZone(4,'霜輪結界',player.x,player.y,146,58,'<150','oval')
 smashArea((d,l)=>Math.hypot(d/146,l/58)<=1)
 player.ward=3;player.insideWard.clear()
 eachFoe(()=>{
  if(inWard())player.insideWard.add(battle.enemy)
  if(Math.hypot((battle.targetX-player.x)/146,(battle.targetY-player.y)/58)<=1&&battle.enemy.height<150)iceStrike(skillById[4].damage,true)
 })
}
function frostTick(dt){
 if(player.melt&&(player.melt.age+=dt)>=.36)player.melt=null
 if(player.mirror&&(player.mirror.life-=dt)<=0){
  player.melt={x:player.mirror.x,y:player.mirror.y,dir:player.mirror.dir,age:-player.mirror.life}
  player.mirror=null
 }
 if(player.mirrorBurst&&(player.mirrorBurst.life-=dt)<=0)player.mirrorBurst=null
 player.blooms=player.blooms.filter(b=>(b.time+=dt)<.48)
 if(!player.ward)return
 player.ward=dec(player.ward,dt)
 if(!player.ward)return
 if(battle.debug)traceZone('ward','寒風',player.x,player.y,76,34,Math.round(player.z)+'±100','oval','ward')
 eachFoe(()=>{
  if(!inWard()){player.insideWard.delete(battle.enemy);return}
  if(!player.ward||player.insideWard.has(battle.enemy)||battle.enemy.down||battle.enemy.protect||battle.enemy.iceTime)return
  player.ward=0;iceStrike(skillById[4].wardDamage,false)
 })
}

function previewIce(){
 if(battle.duel||battle.round||player.z||player.velocityZ||player.down||player.cast||player.atk||player.slide||player.brake||battle.paused)return
 player.iceTime=ICE_DURATION;player.held=[];clearInput();player.run=0;player.guard=player.moving=false
}

const phasing=()=>player.cast?.n===7&&player.cast.time<mirrorEnd
function mirrorProgress(time){
 const p=Math.min(1,Math.max(0,(time-mirrorWind)/(mirrorEnd-mirrorWind)))
 return p*p*(3-2*p)
}
const lionZone={quake:[218,89],strike:[175,58]}
function attackReaches(e,dx,dy){
 if(e.boss&&e.quake)return Math.hypot(dx/lionZone.quake[0],dy/lionZone.quake[1])<1
 return dx*e.face>=0&&Math.abs(dx)<(e.boss?lionZone.strike[0]:130)&&Math.abs(dy)<(e.boss?lionZone.strike[1]:37)
}
// Resolve after AI so every story target has its own position and combat state.
const mirrorRange={rx:150,ry:63,height:145}
function burstMirror(){
 const m=player.mirror
 if(battle.debug)traceZone(7,'冰鏡遁',m.x,m.y,mirrorRange.rx,mirrorRange.ry,'<'+mirrorRange.height,'oval')
 for(const p of battle.columns)if(Math.hypot((p.x-m.x)/mirrorRange.rx,(p.y-m.y)/mirrorRange.ry)<=1)shakeColumn(p)
 player.mirror=null;player.mirrorBurst={x:m.x,y:m.y,life:.34}
 eachFoe(()=>{
  if(battle.enemy.height<mirrorRange.height&&Math.hypot((battle.targetX-m.x)/mirrorRange.rx,(battle.targetY-m.y)/mirrorRange.ry)<=1)
   iceStrike(skillById[7].damage,false,Math.sign(battle.targetX-m.x)||m.dir)
 })
}

// Electricity is independent from hit stun. Only successful rolls cancel actions.
function electrify(target=player.charge){
 Object.assign(target,{pulses:8,clock:0,lock:0})
}
// Only call on a confirmed lightning hit, independently of electrification.
function lightningHit(target=player.charge){target.zapTime=.1}
function chargeTick(target,dt,roll=Math.random){
 if(target.zapTime)target.zapTime=dec(target.zapTime,dt)
 if(!target.pulses&&!target.lock)return
 target.lock=dec(target.lock,dt)
 if(!target.pulses)return
 target.clock+=dt
 while(target.pulses&&target.clock>=.5-1e-9){
  target.clock-=.5;target.pulses--
  if(roll()>=.40)continue
  target.lock=Math.max(0,.15-target.clock)
  if(target===player.charge){
   player.cast=null;clearInput();stopMotion()
   player.run=player.atk=player.queued=player.last=0;player.guard=player.rush=player.moving=false
  }else{
   if(target.nefra)stopQueen(target)
   target.wind=target.swing=target.charge=target.guard=0
   target.walk=target.heavy=target.afterSwing=target.quake=false
  }
 }
}

const raiSheets=Array.from({length:6},(_,i)=>{
 const img=new Image();img.src='rai'+i+'.png';return img
})
const thunderArt=new Image();thunderArt.src="thunder.png"
const returnArt=new Image();returnArt.src='return.png'
const raiImage=i=>i>=50?stormArt:i>=46?returnArt:i>=42?thunderArt:raiSheets[(i>=27&&i<=31)||i===38||i>=40?5:Math.floor(i/9)]
const raiRects=[[66,30,266,368],[458,30,279,368],[898,46,286,352],[64,441,284,369],[467,441,265,366],[882,438,275,333],[38,864,343,341],[447,861,302,368],[833,871,378,307],[39,99,352,294],[437,99,344,294],[898,52,318,341],[54,477,306,304],[459,509,290,272],[847,481,388,300],[38,869,354,326],[474,852,260,340],[854,940,340,260],[33,71,295,285],[437,75,353,242],[842,215,383,141],[81,478,274,297],[437,484,349,233],[840,572,384,189],[78,922,269,286],[440,886,327,319],[897,928,276,280],[57,59,321,311],[495,57,277,312],[919,40,273,325],[53,506,301,284],[477,435,276,345],[881,439,330,345],[40,845,335,377],[477,856,282,355],[920,874,294,342],[40,31,533,561],[678,50,510,544],[900,447,263,341],[676,655,533,554],[56,875,333,328],[450,878,371,325],[90,105,430,425],[575,88,677,440],[100,650,410,570],[718,647,410,575],[78,27,455,588],[630,35,505,580],[21,653,600,565],[631,635,623,580]]
const raiHeights=[150,148,140,148,148,135,134,144,120,135,137,155,137,126,128,137,158,95,137,112,68,133,100,68,128,141,140,134,130,136,118,134,168,177,150,159,174,174,150,100,126,144,128,115,162,161,159,156,148,155]
const raiShift={9:19,10:-16,11:16,14:22,15:18,31:17,40:17,41:22,42:19,43:49,44:11,45:5,46:2,47:3,48:34,49:20}
raiRects.push([102,74,352,476],[593,91,657,458],[119,619,352,571],[641,619,422,571])
raiHeights.push(138,129,161,161)
Object.assign(raiShift,{50:0,51:29,52:4,53:-8})
function raiSprite(g,i,scale=1){
 if(i>=54&&i<=57){
  if(moonArt.naturalWidth)drawFighterSprite(g,'RAIKA',moonArt,(i-54)*320,0,320,240,-160,-207,320,240)
  return
 }
 const img=raiImage(i)
 if(!img.naturalWidth)return
 const [x,y,w,h]=raiRects[i],height=raiHeights[i]*scale,width=w*height/h
 const shift=(raiShift[i]||0)*scale
 // Ignore transparent padding below the soles in the two iaijutsu sheets.
 const baseline=[5,5,4,4,6,6,5,6,1,1,1,1][i-42]||0
 drawFighterSprite(g,'RAIKA',img,x,y,w,h,shift-width/2,baseline*scale-height,width,height)
}
const raiPortrait=raiSheets[0]
function raiFace(g,x,y,w,h){
 if(!raiPortrait.naturalWidth)return
 const [sx,sy]=raiRects[0]
 g.drawImage(raiPortrait,sx+107,sy+40,158,158,x,y,w,h)
}
// Shared local-space rendering keeps the preview and combat silhouettes aligned.
function drawReturn(g,b){
 const pose=returnPose(b)
 g.save()
 if(!b.active){
  const beat=b.time*3,phase=beat-Math.floor(beat)
  if(beat>=1&&phase<.55){
   const p=phase/.55
   g.save();g.globalAlpha*=.35*(1-p)
   g.translate(-6-16*p,0);raiSprite(g,pose===46?47:46);g.restore()
  }
 }
 if(b.active&&b.time>=flipStart&&b.time<cutTimes[1]+.095){
  // The flip is a visual echo. It never moves the collision body.
  for(let j=3;j>=0;j--){
   const p=(b.time-flipStart-j*.031)/(cutTimes[1]-flipStart)
   if(p<0||p>=1)continue
   g.save();g.globalAlpha*= [.84,.47,.28,.15][j]
   g.translate(19+(p-.5)*104,-82-43*Math.sin(Math.PI*p))
   g.rotate((p-.5)*2.2);g.translate(0,68)
   raiSprite(g,29);g.restore()
  }
 }
 if(pose!==29)raiSprite(g,pose)
 g.restore()
}
const stormArt=new Image()
stormArt.src='raika-storm.png'
const moonArt=new Image()
moonArt.src='rai-moon.png'

// Guard is evaluated on crossing, before the delayed hit.
const thunderMoving=()=>player.cast?.n===8&&player.cast.time>=thunderStart&&player.cast.time<.25
function thunderCommand(i){
 // Accept an early follow-up during hit-stop, but never fire it on the ground.
 if(player.cast?.n===13&&i===4&&(player.held[6]||player.prefix)&&!player.z){
  player.cast.follow=true
  return true
 }
 if(player.z>0&&i===4&&(player.held[6]||player.prefix)&&!player.finishTime){
  if(!player.cast||player.cast.n===13){
   clearInput()
   startCast(14,player.facing)
  }
  return true
 }
 if(i===6){player.prefix=.4;player.dirTime=player.finishTime=0;return true}
 if(i===5&&(player.prefix||player.held[6])){player.finishTime=.4;player.prefix=player.dirTime=0;return true}
 if(i===4&&player.finishTime){
  player.finishTime=player.prefix=player.dirTime=0
  if(player.cast||player.z||player.velocityZ>0)player.pending={n:10,face:player.facing,ttl:.8}
  else startCast(10,player.facing)
  return true
 }
 if(i<4&&(player.prefix||player.held[6])){
  player.dirTime=.4;player.dirKey=i;return !!player.cast
 }
 const side=player.dirTime?player.dirKey:player.held[6]?[0,2,1,3].find(k=>player.held[k]):undefined
 if(i!==4||side===undefined)return !!player.cast
 player.prefix=player.dirTime=0
 const n=side===0?13:side===2?9:8,face=n===8?(side===3?1:-1):player.facing
 if(player.cast||player.z||player.velocityZ>0)player.pending={n,face,ttl:.8}
 else startCast(n,face)
 return true
}
function thunderTick(b){
 if(b.time<thunderStart||b.hit)return
 if(!b.finished){
  const from=player.x
  player.x=clamp(b.origin+b.dir*250*Math.min(1,(b.time-thunderStart)/.06),66,1214)
  for(const p of battle.columns)if(columnTime(p,from,player.y,player.x-from,0,0,36)<Infinity)shakeColumn(p)
  if(battle.debug)traceZone(8,'迅雷',(b.origin+player.x)/2,player.y,Math.abs(player.x-b.origin)/2+foeBox(battle.enemy).half,36,'<105','box','lock')
  eachFoe(()=>{
   if(!battle.enemy.hp||battle.enemy.down||battle.enemy.protect||battle.enemy.height>=105||Math.abs(battle.targetY-player.y)>=36||b.marks.has(battle.enemy))return
   if((battle.targetX-from)*b.dir<-foeBox(battle.enemy).half||(battle.targetX-player.x)*b.dir>foeBox(battle.enemy).half)return
   b.marks.set(battle.enemy,!(battle.duel&&defend(battle.enemy,'block',b.dir)))
  })
  b.finished=b.time>=.24
 }
 if(b.time<thunderHit)return
 b.hit=true
 eachFoe(()=>{
  if(!b.marks.get(battle.enemy)||!battle.enemy.hp||battle.enemy.down||battle.enemy.protect)return
  if(battle.debug)traceZone(battle.enemy,'迅雷命中',battle.targetX,battle.targetY,foeBox(battle.enemy).half,foeBox(battle.enemy).depth,'鎖定','oval')
  land(skillById[8].damage,15,0,b.dir,0,false,'pierce')
  if(battle.enemy.hp){lightningHit(battle.enemy);electrify(battle.enemy)}
 })
}
const returnIntangible=()=>player.cast?.n===9&&player.cast.active&&player.cast.time<cutTimes[1]

function triggerReturn(sourceX){
 if(player.cast?.n!==9||player.cast.active||player.cast.time>=skillById[9].duration)return false
 const cost=freeMP()?0:skillById[9].cost
 if(player.mp<cost)return false
 player.mp-=cost
 const dir=Math.sign(sourceX-player.x)||player.facing,origin=player.x
 Object.assign(player.cast,{active:true,paid:cost,time:0,duration:returnDuration,origin,dir,cuts:0})
 clearInput();player.x=clamp(origin+dir*300,66,1214)
 player.facing=Math.sign(sourceX-player.x)||-dir
 message('閃雙返')
 return true
}
function returnTick(b){
 if(!b.active)return
 while(b.cuts<2&&b.time+1e-9>=cutTimes[b.cuts]){
  if(battle.debug)traceZone(9,'閃雙返 '+(b.cuts+1),(b.origin+player.x)/2,player.y,Math.abs(b.origin-player.x)/2+44,90,'≤135')
  b.cuts++
  destroyColumns(p=>p.x>=Math.min(b.origin,player.x)-44&&p.x<=Math.max(b.origin,player.x)+44&&Math.abs(p.y-player.y)<=90)
  eachFoe(()=>{
   if(battle.targetX<Math.min(b.origin,player.x)-44||battle.targetX>Math.max(b.origin,player.x)+44||Math.abs(battle.targetY-player.y)>90||battle.enemy.height>135||battle.enemy.down)return
   const before=battle.enemy.hp
   land(skillById[9].damage,0,0,player.facing,0,false,'break')
   // A guarded hit only breaks guard. KO and practice targets keep their own states.
   if(b.cuts===2&&battle.duel&&battle.enemy.hp>0&&battle.enemy.hp<before){
    battle.enemy.down=.66;battle.enemy.protect=.88
    battle.enemy.height=battle.enemy.vy=battle.enemy.flyX=battle.enemy.recoil=battle.enemy.broken=0
    battle.enemy.wind=battle.enemy.swing=battle.enemy.charge=battle.enemy.pressure=0
    battle.enemy.walk=battle.enemy.heavy=battle.enemy.quake=battle.enemy.afterSwing=false
   }
  })
 }
}

function practiceShot(){
 const dir=Math.sign(player.x-battle.targetX)||-player.facing
 battle.shots.push({hostile:true,ice:battle.nextIce,x:battle.targetX,y:battle.targetY,dir,slope:0})
 battle.nextIce=!battle.nextIce
}
function incomingShot(s,dt){
 const prev=s.x
 s.x+=speedX(s)*dt;s.y+=speedY(s)*dt
 if(!playerInvulnerable()&&!player.down&&player.z<96&&Math.abs(player.y-s.y)<34&&
    (player.x-prev)*s.dir>=-34&&(player.x-s.x)*s.dir<=34){
  if(defend(null,'block',s.dir))return false
  if(breakControl(s.ice?12:21))return false
  if(!s.ice&&stormArmor(21))return false
  player.cast=null;clearInput();stopMotion();player.atk=player.queued=player.run=0;player.guard=player.rush=false
  player.hp=Math.max(0,player.hp-(s.ice?12:21));player.stun=.2
  if(s.ice)controlPlayer(false)
  if(!player.hp)battle.round='落敗'
  return false
 }
 return s.x>0&&s.x<1280
}


// Lock targets on draw and consume charge at the sheath click.
function stormArmor(amount,heavy=false){
 if(player.cast?.n===12){
  if(heavy||player.cast.time>=2.1)return false
 }else if(player.cast?.n!==10||player.cast.hit||(heavy&&!player.cast.marks))return false
 player.hp=Math.max(0,player.hp-amount)
 if(!player.hp){player.cast=null;battle.round='落敗'}
 return true
}
function stormTick(b){
 const {rx,ry}=stormRange
 const inside=(dx,dy)=>Math.hypot(dx/rx,dy/ry)<=1
 if(!b.marks&&b.time>=stormLock-1e-9){
  if(battle.debug)traceZone(10,'千雷一瞬',player.x,player.y,rx,ry,'<152','oval','lock')
  b.marks=new Map()
  clearProjectiles(inside)
  eachFoe(()=>{
   if(battle.enemy.hp&&!battle.enemy.protect&&!battle.enemy.down&&battle.enemy.height<152&&inside(battle.targetX-player.x,battle.targetY-player.y))
    b.marks.set(battle.enemy,{x:battle.targetX,y:battle.targetY-battle.enemy.height})
  })
 }
 if(!b.marks||b.hit)return
 const click=b.time>=stormHit-1e-9
 eachFoe(()=>{
  const mark=b.marks.get(battle.enemy)
  if(!mark||!battle.enemy.hp)return
  mark.x=battle.targetX;mark.y=battle.targetY-battle.enemy.height
  if(!click||battle.enemy.protect||battle.enemy.down)return
  if(battle.debug)traceZone(battle.enemy,'千雷命中',battle.targetX,battle.targetY,foeBox(battle.enemy).half,foeBox(battle.enemy).depth,'鎖定','oval')
  mark.bolt=battle.enemy.pulses>0
  land(mark.bolt?skillById[10].charged:skillById[10].damage,110,620,Math.sign(battle.targetX-player.x)||b.dir,0,false,'pierce',164)
  lightningHit(battle.enemy)
 })
 if(click)b.hit=true
}

// 凝霜俱寂: cast time includes the windup and the return to idle.
function silenceTick(b,dt){
 const elapsed=b.time-skillById[12].windup
 if(elapsed< -1e-8)return
 const pull=Math.max(0,Math.min(elapsed,1.5)-Math.max(0,elapsed-dt))
 const due=Math.min(skillById[12].hits+1,Math.floor((elapsed+1e-8)/.3)+1)
 const first=b.nextHit
 b.nextHit=due
 if(battle.debug&&first<due)traceZone(12,'凝霜俱寂 '+due,player.x,player.y,340,silenceRadiusY,'<152','oval')
 if(!pull&&first>=due)return
 if(first<due&&first<skillById[12].hits)tapColumns((d,l)=>Math.hypot(d/340,l/silenceRadiusY)<=1)
 if(first<=skillById[12].hits&&due>skillById[12].hits)smashArea((d,l)=>Math.hypot(d/340,l/silenceRadiusY)<=1)
 eachFoe(()=>{
  if(battle.round||!battle.enemy.hp||battle.enemy.protect||battle.enemy.down||battle.enemy.height>=152)return
  const dx=battle.targetX-player.x,dy=battle.targetY-player.y
  if(Math.hypot(dx/340,dy/silenceRadiusY)>1)return
  if(battle.duel&&pull){
   const d=Math.hypot(dx,dy)
   if(d>60){
    const fraction=Math.min(d-60,116*pull)/d
    battle.targetX-=dx*fraction;battle.targetY-=dy*fraction
   }
  }
  for(let j=first;j<due&&battle.enemy.hp;j++){
   const blocked=battle.duel&&guardFaces(Math.sign(dx)||player.facing),final=j===skillById[12].hits
   // Only this attack may hit a frozen target without shattering it.
   if(!blocked)battle.enemy.iceTime=0
   const pause=battle.freeze // No hit-stop between scheduled pulses.
   const refund=final&&!blocked&&(b.refunded||0)<20?5:0
   b.refunded=(b.refunded||0)+refund
   land(final?skillById[12].finisher:skillById[12].damage,0,0,Math.sign(dx)||player.facing,refund,false,final?'break':'block')
   battle.freeze=pause
   if(battle.duel&&!blocked){
    battle.enemy.recoil=0
    freezeFoe(battle.enemy)
    battle.enemy.silenceDamage=final?25:3
    battle.enemy.silenceFlash=.2
   }
  }
 })
}

// 雷鳴：昇月 and its airborne follow-up share the same four approved frames.
const moonRange={radius:140,half:Math.PI/6}
const diveSlope=Math.tan(55*Math.PI/180)
function moonContact(amount,rule,lift=0,flight=0){
 const blocked=battle.duel&&guardFaces(player.facing)
 land(amount,0,lift,player.facing,0,false,rule,flight)
 if(blocked||!battle.enemy.hp)return false
 lightningHit(battle.enemy);electrify(battle.enemy)
 return true
}
function risingMoon(b){
 if(b.follow&&b.hit&&player.z>=48){
  b.follow=false;clearInput();startCast(14,b.dir)
  return
 }
 if(b.hit||b.time<moonRise-1e-8)return
 b.hit=true;player.velocityZ=655;player.airSpeed=player.facing*125
 const sector=(d,l,h)=>d>=0&&Math.hypot(d,l)<=moonRange.radius&&l<=d*Math.tan(moonRange.half)+1e-8&&h<150
 if(battle.debug)traceZone(13,'昇月',player.x,player.y,moonRange.radius,moonRange.radius*Math.sin(moonRange.half),'<150','sector','hit',player.facing)
 smashArea(sector)
 clearProjectiles(sector)
 eachFoe(()=>{
  if(battle.enemy.hp&&!battle.enemy.down&&!battle.enemy.protect&&sector((battle.targetX-player.x)*player.facing,Math.abs(battle.targetY-player.y),battle.enemy.height))
   moonContact(skillById[13].damage,'break',605,90)
 })
}
// Use the portion of this frame after the hover. Clamp travel to the actual floor intersection.
function diveMotion(b,dt){
 const drop=Math.min(player.z,Math.min(dt,Math.max(0,b.time+dt-moonDive))*910)
 player.x=clamp(player.x+player.facing*drop/diveSlope,66,1214)
 player.z-=drop
}
function sunset(b){
 if(b.landed||b.time<moonDive-1e-8)return
 const slash=(d,l,h)=>d>=-25&&d<=111&&l<=44&&h>=player.z-104&&h<=player.z+92
 if(battle.debug)traceZone(14,'落霞',player.x+43*player.facing,player.y,68,44,Math.max(0,Math.ceil(player.z-104))+'–'+Math.floor(player.z+92))
 for(const p of battle.columns){
  if(!b.struck.has(p)&&slash((p.x-player.x)*player.facing,Math.abs(p.y-player.y),Math.min(180,player.z))){
   b.struck.add(p);shakeColumn(p)
  }
 }
 clearProjectiles(slash)
 eachFoe(()=>{
  if(!battle.enemy.hp||battle.enemy.down||battle.enemy.protect)return
  if(!b.struck.has(battle.enemy)&&slash((battle.targetX-player.x)*player.facing,Math.abs(battle.targetY-player.y),battle.enemy.height)){
   b.struck.add(battle.enemy)
   if(moonContact(skillById[14].damage,'block')&&battle.duel&&battle.enemy.height>0&&!battle.enemy.down){
    b.drag.add(battle.enemy);battle.enemy.flyX=0
   }
  }
  if(b.drag.has(battle.enemy)&&battle.enemy.hp&&!battle.enemy.down){
   // Bring airborne victims down with the blade before the normal landing protection begins.
   battle.enemy.height=player.z;battle.enemy.vy=player.z?30:0
  }
 })
 if(player.z)return
 b.landed=true;b.impact=b.time;b.duration=b.time+.23
 const wave=(d,l,h)=>Math.hypot((d-waveRange.offset)/waveRange.rx,l/waveRange.ry)<=1&&h<=110
 if(battle.debug)traceZone('wave','落霞震波',player.x+player.facing*waveRange.offset,player.y,waveRange.rx,waveRange.ry,'≤110','oval')
 smashArea(wave)
 clearProjectiles(wave)
 eachFoe(()=>{
  if(!battle.enemy.hp||battle.enemy.down||battle.enemy.protect||!wave((battle.targetX-player.x)*player.facing,battle.targetY-player.y,battle.enemy.height))return
  if(moonContact(skillById[14].shockwave,'break')&&battle.duel&&!battle.enemy.down){
   battle.enemy.height=battle.enemy.vy=battle.enemy.flyX=battle.enemy.recoil=0
   battle.enemy.down=.66;battle.enemy.protect=.88
  }
 })
}

function defineRaika(){
 return {
  id:2,key:'raika',name:'霆',slot:'raiSlot',theme:'thunder',scores:[2,4,3,1,5],
  command:thunderCommand,preview:previewRaika,previewLabel:'刀招',
  basic:{damage:[5,5,6,6,14],rushDuration:.39,chainDuration:.255,refund:4,finish:{push:114,rule:'repel'}},
  skills:[
   {id:8,start(b){stopCastRun();Object.assign(b,{origin:player.x,marks:new Map()})},tick:thunderTick},
   {id:9,start:stopCastRun,tick:returnTick},
   {id:13,canStart:()=>!player.z&&player.velocityZ<=0,start:stopMoonMotion,tick:risingMoon},
   {id:14,canStart:()=>!!player.z&&!player.spentDive,start(b){
    stopMoonMotion()
    player.spentDive=true;player.velocityZ=0;b.struck=new Set();b.drag=new Set()
   },motion(b,dt){
    if(b.landed)return false
    diveMotion(b,dt)
    return true
   },tick:sunset},
   {id:10,start:stopCastRun,tick:stormTick}
  ]
 }
}
function stopMoonMotion(){
 stopCastRun()
 player.airDepth=player.airSpeed=player.depthSpeed=player.flipTime=0
 player.dashJump=false
}

function previewRaika(g,t,n){
 g.save();g.fillStyle='#100b1999';g.beginPath();g.ellipse(220,247,79,10,0,0,7);g.fill();g.restore()
 if(n===8){
  const age=(t-.45)*.39
  g.save();g.translate(220,247)
  if(age>=0&&age<skillById[8].duration){
   thunderFX(raiSprite,g,0,0,1,age,Math.min(170,Math.max(0,(age-thunderStart)*2850)))
   raiSprite(g,thunderPose(age))
  }else raiSprite(g,0)
  g.restore();return
 }
 if(n===13||n===14){
  const age=(t-.43)*.51,up=n===13
  const active=age>=0&&age<(up ? .91 : .86)
  const a=up?age-moonRise:age-.32
  const lift=up?Math.max(0,410*a-540*a*a):Math.max(0,Math.min(80,age*415,80-400*Math.max(0,a)))
  const b=up?{n:13,time:age}:{n:14,time:a+moonDive,landed:a>=.2,impact:.32}
  g.save();g.translate(220,247-lift)
  raiSprite(g,!active?0:up&&age>skillById[13].duration?5:!up&&a< -moonDive?5:moonPose(b))
  if(active&&(up?age<=skillById[13].duration:a>=-moonDive&&a<.43))moonFX(g,0,0,1,b)
  g.restore();return
 }
 if(n===10){
  const age=(t-.32)*.66
  const active=age>=0&&age<skillById[10].duration
  g.save();g.translate(220,247)
  if(active)stormRing(g,0,0,age,.59)
  raiSprite(g,active?stormPose(age):0)
  g.restore()
  if(active)stormFX(g,220,247,{time:age,dir:1,marks:age>=stormLock?[{x:308,y:233,bolt:true}]:[]},.59,true)
  return
 }
 if(n===9){
  const b={active:t>=1.5,time:t<1.5?t:(t-1.5)*.65,origin:140,dir:-1}
  if(!b.active||b.time>=.2){
   g.save();g.translate(220,247)
   returnFX(g,0,0,b)
   if(b.active&&b.time>=returnDuration)raiSprite(g,0)
   else drawReturn(g,b)
   g.restore()
  }
  return
 }
}

function defineFreezel(){
 return {
  id:1,key:'freezel',name:'凜',slot:'monkSlot',theme:'ice',scores:[5,3,3,4,3],
  command:frostCommand,preview:previewFreezel,basic:{...standardCombo(),rushDuration:.39},
  skills:[
   {id:4,tick:afterWindup(storm)},
   {id:5,tick:afterWindup(b=>fireShot({ice:true,x:player.x+42*player.facing,y:player.y,dir:player.facing,slope:b.aim??depthInput()}))},
   {id:6,tick:afterWindup(releaseLotus)},
   {id:7,start(b){
    b.origin=player.x;player.run=0
    player.melt=null;player.mirror={x:player.x,y:player.y,dir:b.dir,life:2}
   },tick:mirrorTick},
   {id:12,start:stopCastRun,tick:silenceTick}
  ]
 }
}

function previewFreezel(g,t,n){
 if(n===12){
  const age=t-.23
  g.save();g.translate(220,247)
  const active=age>=0&&age<skillById[12].duration
  if(active)silenceFX(g,0,0,age,.56,false,true)
  g.fillStyle='#0b090a77';g.beginPath();g.ellipse(0,0,62,8,0,0,Math.PI*2);g.fill()
  const pose=active?icePose(12,age):0
  sprite(g,pose,1.07)
  if(pose===102)silenceFX(g,0,0,age,1,true)
  g.restore();return
 }
 {
  const clock=(t-.52)*.59,skill=skillById[n],age=clock-skill.windup
  const active=clock>=0&&clock<skill.duration
  g.save();g.translate(220,247)
  g.fillStyle='#0b090a77';g.beginPath();g.ellipse(0,0,68,10,0,0,7);g.fill()
  if(n===7&&age>=0){
   const offset=136*mirrorProgress(age)
   if(age<.92)drawMirror(g,-offset,0,1)
   else if(age<1.26)mirrorBlast(g,-offset,0,(age-.92)/.34)
   if(age<mirrorEnd)mist(g,-offset,0,0,age)
  }
  sprite(g,active?icePose(n,clock):Math.floor(t*3)%2,1.02)
  if(n===4&&active)snow(g,clock,55+95*Math.min(1,clock/.29),Math.sin(Math.PI*clock/skillById[4].duration))
  if(n===4&&age>=0)snow(g,t,76,.76)
  if(n===5&&age>=0)iceStar(g,42+age*465,-78,1,t)
  if(n===6&&age>=0&&age<.48)iceLotus(g,113,0,1,age)
  g.restore();return
 }
}

function defineEmber(){
 return {
  id:0,key:'ember',name:'燼',slot:'emberSlot',scores:[3,4,5,3,4],
  command:emberCommand,preview:previewEmber,
  basic:{...standardCombo(),advance(left){
   const u=clamp((.35-left)/.15,0,1)
   return 62.55*u*(1.14-.14*u)
  }},
  skills:[
   {id:0,tick:fireTick,repeat:repeatFire},
   {id:1,start(b){player.velocityZ=600;player.airSpeed=b.dir*175;player.airDepth=0;player.rising={target:null}},tick:risingTick},
   {id:2,blocksRegen:true,start(b){Object.assign(b,{vx:b.dir*dashSpeed.x,vy:depthInput()*dashSpeed.y,clock:0})},
    hitStop(b,dt){if(b.time>=DASH_WIND)dashCost(b,dt)},tick:dashTick},
   {id:11,start(b){b.punch=0;stopCastRun()},tick:barrageTick},
   {id:3,tick:lotusTick}
  ]
 }
}

function previewEmber(g,t,n){
 const fire=(id,x,y,w,h,alpha=1,angle=0)=>fx(id,x,y,w,h,1,alpha,angle,g)
 const time=t-.46,duration=({0:1.42,1:1.18,2:1.66,3:1.85,11:1.7})[n],p=time/duration
 const active=p>=0&&p<1
 const lift=active&&n===1?Math.sin(p*Math.PI)*76:0
 const dx=active&&n===2?-40*Math.sin(p*2*Math.PI):0
 if(n===3&&time>=0)lotusFloor(g,220,247,time-duration*lotus.wind/skillById[3].duration,.69)
 g.save();g.translate(220+dx,247)
 g.fillStyle='#0b090aad';g.beginPath();g.ellipse(0,0,86,10,0,0,7);g.fill()
 g.translate(0,-lift)
 const q=n===0?(p*3)%1:p
 if(active&&n===2&&time>.2)fire(0,-58,-64,258,134,.78)
 let drawn=false
 if(active&&n===1&&p>.49){drawn=drawChase(g,p>.68);$('#skillTitle').textContent='昇龍焰・追尾'}
 else if(active&&n<4)drawn=drawCast({n,time:n===2?time:skillById[n].duration*q,duration:skillById[n].duration},g)
 if(active&&n===11)drawn=drawBarrage(g,p*skillById[11].duration)
 if(!active){emberSprite(g,9);drawn=true}
 if(!drawn&&a.naturalWidth){
  const id=active?[3,5,1,2][n]:0
  const height=164+3*Math.sin(t*5)
  g.drawImage(a,id%3*418+5,Math.floor(id/3)*418+5,408,408,-70,16-height,140,height)
 }
 if(active){
  if(n===0&&q>.28)fire(0,48+(q-.28)*235,-80,100,61,Math.min(1,(1-q)*5))
  if(n===1)fire(1,p>.68?82:38,-75,146,180,Math.sin(p*Math.PI),p>.68?1.4:p-.5)
  if(n===2)fire(1,51,-69,108,155,Math.sin(p*Math.PI),.6)
  if(n===3){
   if(p<.63)fire(3,0,-145,134*p,134*p,.9,p*5)
   else for(let j=-2;j<=2;j++)fire(2,j*66,-72,139,182,.8*Math.sin((p-.63)/.37*Math.PI))
  }
 }
 g.restore()
}

function standardCombo(){return {damage:[6,10,18],rushDuration:.35,chainDuration:.29,refund:6,finish:{push:73,lift:310,rule:"break",flight:73}}}
function selectFighter(id){
 const hero=fighterById.get(id)
 if(!hero)throw RangeError('Unknown fighter '+id)
 player.hero=hero
 return hero
}
function nextFighter(){
 return fighters[(fighters.indexOf(player.hero)+1)%fighters.length]
}

const heroRearBounds=[[16,20,111,135,130],[126,26,262,129,124],[276,60,418,131,126]]
const hurtBounds=[[54,442],[468,1016],[1085,1450]]
let homeOpen=false
let transitioning=false
const captainKO=new Image()
captainKO.src='captain-ko.png'
const $=s=>document.querySelector(s),c=$('canvas').getContext('2d'),a=new Image(),d=$('dialog'),init='KeyW KeyA KeyS KeyD KeyJ KeyK KeyL'.split(' '),names='上 左 下 右 攻擊 跳躍 防禦'.split(' ')
a.src='atlas.png'
const stride=new Image()
stride.src='stride.png'
const body={half:26,height:121,depth:15},post={half:20,height:124,depth:14}
const shieldBody={half:37,height:152,depth:19}
// Standing torso and boots only. Hammer reach is handled by lionZone.
const lionBody={half:50,height:162,depth:23}
const queenBody={half:36,height:162,depth:18}
function foeBox(e){return e?.nefra?queenBody:e?.boss?lionBody:e?.sentinel?shieldBody:post}
const punch={reach:115,depth:27,bottom:52}
const uppercut={reach:74,depth:19,bottom:52}
const impactArt=new Image()
impactArt.src='impact.png'
const hurtArt=new Image()
hurtArt.src='hurt.png'
const freeMP=()=>battle.unlimited&&!battle.duel
function drawHurt(bot,pose){
 const [left,right]=hurtBounds[pose]
 const w=(right-left)*.32
 drawFighterSprite(c,'EMBER',hurtArt,left,bot?512:0,right-left,512,-w/2+(bot?0:[-8,0,-2][pose]),pose===1?-134:bot?-154:-150,w,164)
}
const BLOCK_TIME=.12
const rushBox={reach:102,depth:25,bottom:52}
const kickBox={reach:69,depth:23,bottom:42,height:38}
function attackBox(){return player.isFreezel&&player.z&&!player.rush?kickBox:player.rush?rushBox:!player.isRaika&&player.step===3?uppercut:punch}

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
let keys=readKeys(),bind=-1
const enemyArt=new Image()
enemyArt.src='bandit.png'
const captain=new Image(),gate=new Image()
captain.src='captain.png';gate.src='gate.png'
const checkpoint=()=>0

function focusFoe(e,fn){
 const prev=[battle.enemy,battle.targetX,battle.targetY,battle.shake]
 battle.enemy=e;battle.targetX=e.x;battle.targetY=e.y;battle.shake=e.shake
 try{return fn()}finally{
  e.x=battle.targetX;e.y=battle.targetY;e.shake=battle.shake
  ;[battle.enemy,battle.targetX,battle.targetY,battle.shake]=prev
 }
}
function eachFoe(fn){
 if(!battle.story)return fn()
 for(const e of battle.foes)if(e.hp>0)focusFoe(e,fn)
}
function beginWave(index,carry=false){
 const H=player.hp,M=player.mp
 battle.wave=index;battle.story=battle.duel=true;reset()
 battle.stageTime=0;battle.attackDelay=.6;battle.cleared=false
 const boss=battle.wave===3
 player.x=battle.wave===0||boss?310:600
 if(carry&&!boss){player.hp=Math.min(player.maxHP,H+25);player.mp=Math.min(100,M+20)}
 else player.mp=100
 const max=boss?320:[85,76,70][battle.wave]
 battle.foes=(boss?[[976,562]]:[[[980,562]],[[1080,510],[138,625]],[[1085,470],[130,553],[1140,666]]][battle.wave]).map(([X,Y],i)=>({...battle.enemy,x:X,y:Y,shake:0,face:X>player.x?-1:1,wait:.65+i*.45,hp:max,max,boss,pattern:0,pressure:0}))
 battle.enemy=battle.foes[0];battle.targetX=battle.enemy.x;battle.targetY=battle.enemy.y
 $('#story').textContent='退出闖關';$('#duel').hidden=true
 $('#reset').title='返回存檔點'
 message(['守住市集','左右夾擊','突破包圍','存檔點 · 赤獅關'][battle.wave])
}
function leaveStory(){
 battle.campaignRun=false
 battle.story=battle.duel=false;battle.foes=[];battle.cleared=false
 $('#duel').hidden=false
 $('#duel').textContent='挑戰敵人';$('#story').textContent='第一章';$('#reset').title='重置';reset()
}
function retry(){
 if(battle.campaignRun){
  if(battle.round==='通關'){$('#homeBtn').click();return}
  if(!battle.revives)return campaignStage.start()
 }
 if(!battle.story)return reset()
 if(battle.round==='通關')return leaveStory()
 if(battle.round==='落敗'&&battle.revives){
  const saved=battle.foes;battle.revives--;reset();battle.foes=saved;battle.enemy=battle.foes.find(e=>e.hp)||battle.foes[0]
  player.x=battle.wave===3?310:600;player.mp=100;player.protection=1.6;battle.attackDelay=1.2
  for(const e of battle.foes){if(e.nefra)stopQueen(e);e.wind=e.swing=0;e.wait=.75}
  message('復活 · 短暫無敵');return
 }
 battle.revives=2;beginWave(checkpoint())
}
function chapterTick(dt){
 if(battle.campaignRun)return campaignStage.step(dt)
 battle.stageTime+=dt;battle.attackDelay=dec(battle.attackDelay,dt)
 if(!battle.foes.some(e=>e.hp)){
  if(player.cast?.n===12||player.cast?.n===10&&player.cast.hit)return
  if(battle.wave===3){battle.round='通關';return}
  if(!battle.cleared){
   battle.cleared=true;battle.shots=[];battle.counterReady=false;battle.nextIce=false;battle.clashes=[];player.blooms=[];player.mirror=player.mirrorBurst=player.melt=null;player.cast=null;clearInput();message('區域安全 · 向右前進')

  }
  if(player.x>1150){beginWave(battle.wave+1,true);return}
 }
 battle.enemy=battle.foes.filter(e=>e.hp).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0]||battle.foes[0]
 battle.targetX=battle.enemy.x;battle.targetY=battle.enemy.y;battle.shake=battle.enemy.shake
}
function chapterAI(dt){
 for(let i=0;i<battle.foes.length;i++){
  const a=battle.foes[i];if(!a.hp)continue
  if(battle.campaignRun&&campaignStage.enter(a,dt))continue
  for(const b of battle.foes.slice(i+1)){
   if(!b.hp||Math.abs(a.x-b.x)>38+foeBox(a).half+foeBox(b).half||Math.abs(a.y-b.y)>6+foeBox(a).depth+foeBox(b).depth)continue
   const push=(a.y>b.y?1:-1)*dt*56
   if(!a.iceTime)a.y=clamp(a.y+push,464,680)
   if(!b.iceTime)b.y=clamp(b.y-push,464,680)
  }
  focusFoe(a,()=>{
   bot(dt)
   if(battle.columns.length){
    ;[battle.targetX,battle.targetY]=resolveColumn(battle.targetX,battle.targetY,a.x,a.y,foeBox(a))
   }
   const box=foeBox(a),gap=body.half+box.half
   if(!phasing()&&!returnIntangible()&&!thunderMoving()&&!player.slide&&!player.down&&!a.down&&player.z<48&&a.height<48&&Math.abs(player.y-battle.targetY)<body.depth+box.depth&&Math.abs(player.x-battle.targetX)<gap)player.x=battle.targetX+Math.sign(player.x-battle.targetX||1)*gap
  })
 }
}
function chapterMenu(){
 if(!battle.story&&typeof campaignStage!=='undefined')return homeOpen?launchCampaign():$('#campaign').click()
 if(battle.campaignRun){$('#homeBtn').click();return}
 if(battle.story){leaveStory();return}
 battle.guiding=true;player.held=[];clearInput()
 $('#resume').hidden=!checkpoint()
 $('#chapter').showModal()
}
$('#story').onclick=chapterMenu
$('#chapter').onclose=()=>battle.guiding=false
$('#closeChapter').onclick=()=>$('#chapter').close()
function enterChapter(index){
 $('#chapter').close();battle.guiding=false;battle.revives=2;beginWave(index)
}
$('#fromStart').onclick=()=>enterChapter(0)
$('#resume').onclick=()=>enterChapter(checkpoint())


const actionArt=new Image()
actionArt.src='aerial.png'
const brakes=new Image(),SLIDE=.34
brakes.src='brakes.png'
const depthInput=()=>Number(!!player.held[2])-Number(!!player.held[0])
function slowMove(left,dt,total,speed){
 const h=Math.min(dt,left)
 return speed*h*(left-h/2)/total
}
function startBrake(i){
 if((i!==1&&i!==3)||player.z||player.velocityZ||player.slide||player.dashAirAttack||player.cast||player.atk||player.guard||player.stun||player.down||player.falling)return false
 const old=player.run||(player.releaseTime>0?player.lastRun:0)
 if(!old||i===old)return false
 player.facing=old===3?1:-1;player.held[old]=false
 player.run=player.last=player.releaseTime=0;player.brake=BRAKE;player.moving=false
 player.depthSpeed=depthInput()*170
 return true
}
function stopMotion(){
 player.rising=null
 player.dashBrake=0
 player.brake=player.depthSpeed=player.lastRun=player.releaseTime=0;player.slide=player.airDepth=player.airSpeed=player.dashAirAttack=player.aim=0;player.dashJump=player.dashAirHit=false
}
function actionKey(i){
 if(player.slide||player.dashAirAttack)return true
 if(player.stun||player.broken||player.falling||player.cast||player.down||player.atk)return false
 if(player.dashJump&&i===4&&!(player.isRaika&&(player.held[6]||player.prefix))){
  player.dashAirAttack=(player.isFreezel||player.isRaika) ? .33 : .27;player.dashAirHit=false;return true
 }
 if(player.run&&player.held[player.run]&&!player.z&&!player.velocityZ&&(i===6||i===5)){
  player.facing=player.run===3?1:-1;player.run=player.last=0;clearInput();player.depthSpeed=depthInput()*170
  if(i===6){player.slide=SLIDE;player.protection=Math.max(.2,player.protection)}
  else{player.dashJump=true;player.airDepth=player.depthSpeed;player.airSpeed=player.facing*470;player.velocityZ=650*Math.sqrt(.7)}
  return true
 }
 return false
}
function aerialTick(dt,travel=dt){
 if(player.slide){
  player.x+=slowMove(player.slide,dt,SLIDE,player.facing*740)
  player.y=clamp(player.y+slowMove(player.slide,dt,SLIDE,player.depthSpeed),464,680)
  player.slide=dec(player.slide,dt)
 }
 if(player.brake){
  player.x+=slowMove(player.brake,dt,BRAKE,player.facing*470)
  player.y=clamp(player.y+slowMove(player.brake,dt,BRAKE,player.depthSpeed),464,680)
  player.brake=dec(player.brake,dt)
 }
 if(player.airDepth&&(player.z||player.velocityZ>0))player.y=clamp(player.y+player.airDepth*travel,464,680)
 if(player.airSpeed&&(player.z||player.velocityZ>0))player.x+=player.airSpeed*travel
 if(player.dashAirAttack){
  player.dashAirAttack=dec(player.dashAirAttack,dt)
  if(!player.dashAirHit&&player.dashAirAttack<=AIR_HIT){
   smashArea((d,l)=>d>=0&&d<=105&&l<39&&player.z<180)
   eachFoe(()=>{
    const d=(battle.targetX-player.x)*player.facing
    if(d>=-18&&d<=105&&Math.abs(battle.targetY-player.y)<39&&battle.enemy.height<player.z+108&&!battle.enemy.protect){
     land(player.isFreezel||player.isRaika?24:28,114,390,player.facing,0,false,'break',150);player.dashAirHit=true
    }
   })
  }
 }
}

// Ground-plane footprints sampled where combat actually tests targets.
// Key by projectile or skill. Short dashed echoes keep one-tick events readable.
function traceZone(key,name,X,Y,rx,ry,height,shape='box',mode='hit',dir=1){
 if(battle.debug)battle.skillZones.set(key,{name,X,Y,rx,ry,height,shape,mode,dir,at:battle.zoneClock})
}
function drawSkillZones(){
 const colors={hit:'#ff804b',lock:'#cf95ff',ward:'#63eaff'}
 const labels=[]
 // A live decoy can be inspected even if F2 was enabled after casting.
 const zones=[...battle.skillZones.values()]
 if(player.mirror)zones.push({name:'冰鏡遁・受擊爆裂',X:player.mirror.x,Y:player.mirror.y,...mirrorRange,height:'<'+mirrorRange.height,shape:'oval',mode:'hit',at:battle.zoneClock,preview:true})
 for(const q of zones){
  const age=battle.zoneClock-q.at,color=colors[q.mode]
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
 if(player.cast?.marks&&!player.cast.hit){
  for(const target of battle.story?battle.foes:[battle.enemy]){
   if((!battle.story||target.hp)&&player.cast.marks.get(target)){
    label('◇ 鎖定',battle.story?target.x:battle.targetX,(battle.story?target.y:battle.targetY)-target.height-145,15,colors.lock)
   }
  }
 }
 label('橘：傷害　紫：鎖定　藍：護身　虛線：剛結束',28,161,15,'#fff2d5','left')
}


function message(s){battle.notice=s;battle.noteTime=.85}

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
function emberSprite(g,i,k=1){
 const img=i>=17?jumpArt:i>=13?barrageArt:i<9?emberMotion:emberBasic
 if(!img.naturalWidth)return
 const [sx,sy,w,h,height,shift]=emberFrames[i],size=height*k
 drawFighterSprite(g,'EMBER',img,sx,sy,w,h,shift*k-size*w/h/2,-size,size*w/h,size)
}

const fireArt=new Image(),fallArt=new Image()
fireArt.src='fire.png';fallArt.src='fall.png'
const chaseArt=new Image()
chaseArt.src='chase.png'
function drawChase(g,hit){
 if(!chaseArt.naturalWidth)return false
 const [sx,sy,w,h,dx,dy]=hit?[786,145,978,605,-102,-146]:[53,122,688,660,-94,-153]
 const scale=.219
 drawFighterSprite(g,'EMBER',chaseArt,sx,sy,w,h,dx,dy,w*scale,h*scale)
 return true
}
const poses=['cast.png','charge.png'].map(src=>{const img=new Image();img.src=src;return img})
function drawCast(b,c=gameContext){
 if(b.n===11)return drawBarrage(c,b.time)
 if(b.chase)return drawChase(c,b.time>=chaseHit)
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

function clearInput(){
 player.prefix=player.dirTime=player.finishTime=player.downTap=0;player.dirKey=-1;player.pending=null
}
const dashSpeed={x:648,y:168}
function dashCost(b,dt){
 if(freeMP())return
 b.clock+=dt
 while(b.clock>=skillById[2].interval-1e-9){
  b.clock-=skillById[2].interval
  player.mp=Math.max(0,player.mp-skillById[2].drain)
  if(player.mp<1e-8){player.mp=0;endDash();return}
 }
}

function moveDash(b,dt){
 const [vx,dx]=steer(b.vx,b.dir*dashSpeed.x,dashSpeed.x,dt)
 const [vy,dy]=steer(b.vy,(Number(!!player.held[2])-Number(!!player.held[0]))*dashSpeed.y,dashSpeed.y,dt)
 player.x=clamp(player.x+dx,66,1214);player.y=clamp(player.y+dy,464,680)
 b.vx=(player.x===66&&vx<0||player.x===1214&&vx>0)?0:vx
 b.vy=(player.y===464&&vy<0||player.y===680&&vy>0)?0:vy
 player.facing=Math.sign(b.vx)||b.dir
 dashCost(b,dt)
}
function endDash(manual=false){
 // Visual recovery only. A follow-up action can start immediately.
 if(manual){player.dashBrake=BRAKE;player.dashBrakeFace=player.facing}
 player.cast=null;clearInput();player.run=0;message(player.mp>0?'炎突結束':'MP 耗盡')
}
function barrageTick(b,dt){
 const elapsed=Math.min(b.time,finisherTime)-Math.min(b.time-dt,finisherTime)
 let advance=elapsed*114
 eachFoe(()=>{
  const d=(battle.targetX-player.x)*player.facing
  if(d>=0&&!battle.enemy.down&&Math.abs(battle.targetY-player.y)<39)advance=Math.min(advance,Math.max(0,d-53))
 })
 player.x=clamp(player.x+advance*player.facing,66,1214)
 while(b.punch<punches.length&&b.time+1e-9>=punches[b.punch]){
  const last=++b.punch===punches.length,reach=last?123:104
  if(battle.debug)traceZone(11,'炎獄連打 '+b.punch,player.x+player.facing*reach/2,player.y,reach/2,39,'<105')
  const contact=last?smashArea:tapColumns
  contact((d,l)=>d>=0&&d<=reach+40&&l<63)
  clearProjectiles((d,l,h)=>d>=0&&d<=reach&&l<39&&h<120)
  let nearest=Infinity,target=null
  eachFoe(()=>{
   const d=(battle.targetX-player.x)*player.facing
   if(battle.enemy.hp&&!battle.enemy.protect&&!battle.enemy.down&&battle.enemy.height<105&&Math.abs(battle.targetY-player.y)<39&&d>=0&&d<=reach&&d<nearest){
    nearest=d;target=battle.enemy
   }
  })
  if(target)eachFoe(()=>{
   if(battle.enemy!==target)return
   if(covered(player.x,player.y,battle.targetX,battle.targetY))return
   if(last)land(skillById[11].finisher,145,420,player.facing,0,true,'break',210)
   else{
    land(skillById[11].damage,10,0,player.facing,0,false,'block')
    battle.freeze=Math.min(battle.freeze,.012)
   }
  })
 }
}

function stopCastRun(){player.run=player.last=0;player.rush=false}
function startCast(n,dir){
 const action=actionById.get(n)
 if(!action||action.owner!==player.hero.id||(action.canStart&&!action.canStart()))return
 const {name,cost,duration,onTrigger}=action.data
 if(!freeMP()&&player.mp<cost){message('MP 不足 · '+cost);return}
 const paid=onTrigger||freeMP()?0:cost
 if(battle.campaignRun)campaignStage.skill()
 player.facing=dir;player.mp-=paid;player.cast={n,paid,duration,time:0,hit:false,dir,count:1,extra:0,nextHit:0};player.atk=player.queued=0
 action.start?.(player.cast)
 message(name);player.guard=player.moving=false
}
function advanceCast(dt){
 const b=player.cast
 if(!b)return
 const action=actionById.get(b.n)
 b.time+=dt
 action.tick(b,dt)
 if(player.cast===b&&b.time>=b.duration&&!action.repeat?.(b))player.cast=null
}

function chaseCommand(){
 clearInput()
 const target=player.rising.target
 if(!target||!target.hp||target.down||target.protect||!player.z||player.cast?.chase)return
 if(player.mp<chaseSkill.cost&&!freeMP()){message('MP 不足 · '+chaseSkill.cost);return}
 if(!freeMP())player.mp-=chaseSkill.cost
 if(battle.campaignRun)campaignStage.skill()
 player.cast={n:1,chase:true,target,time:0,duration:chaseSkill.duration,hit:false,dir:player.facing}
 player.rising.target=null
 player.atk=player.queued=player.airSpeed=0
 player.velocityZ=0
 message(chaseSkill.name)
}
function chaseTick(b,dt){
 if(b.hit)return
 eachFoe(()=>{
  if(battle.enemy!==b.target||!battle.enemy.hp||battle.enemy.down||battle.enemy.protect)return
  const dx=battle.targetX-player.x
  if(Math.abs(dx)>4)player.facing=Math.sign(dx)
  player.x=clamp(player.x+clamp(dx-player.facing*74,-1200*dt,1200*dt),66,1214)
  player.y=clamp(player.y+clamp(battle.targetY-player.y,-320*dt,320*dt),464,680)
  player.z+=clamp(Math.max(25,battle.enemy.height)-player.z,-700*dt,700*dt)
  if(battle.debug&&b.time>=chaseHit)traceZone('chase','追尾',player.x+player.facing*63.5,player.y,63.5,42,Math.round(player.z)+'±100')
  if(b.time>=chaseHit)clearProjectiles((d,l,h)=>d>=0&&d<=127&&l<42&&Math.abs(player.z-h)<100)
  if(b.time>=chaseHit&&(battle.targetX-player.x)*player.facing>=0&&(battle.targetX-player.x)*player.facing<=127&&Math.abs(player.y-battle.targetY)<42&&Math.abs(player.z-battle.enemy.height)<100){
   smashArea((d,l)=>d>=0&&d<=167&&l<66)
   b.hit=true
   land(chaseSkill.damage,38,295,player.facing,0,true,'break',170)
  }
 })
}

function fireTick(b){
 if(!b.hit&&b.time>.11){const slope=Number(!!player.held[2])-Number(!!player.held[0])||player.aim;fireShot({x:player.x+player.facing*45,y:player.y,dir:player.facing,slope});player.aim=0;b.hit=true}
}
function repeatFire(b){
 const again=!player.pending&&b.count<3&&(b.extra>0||player.held[4])
 if(again&&(freeMP()||player.mp>=skillById[0].cost)){
  if(battle.campaignRun)campaignStage.skill()
  if(!freeMP())player.mp-=skillById[0].cost;b.count++;b.extra=Math.max(0,b.extra-1)
  b.time-=b.duration;b.hit=false;message('烈焰拳  '+b.count+' / 3')
  return true
 }
 if(again)message('MP 不足 · '+skillById[0].cost)
 return false
}
function risingTick(b,dt){
 if(b.chase)return chaseTick(b,dt)
 if(b.hit||b.time<=.06||b.time>=.27)return
 if(battle.debug)traceZone(1,'昇龍焰',player.x+player.facing*57.5,player.y,57.5,41,'不限')
 smashArea((d,l)=>d>=0&&d<155&&l<65)
 clearProjectiles((d,l)=>d>=0&&d<115&&l<41)
 eachFoe(()=>{
 let dist=(battle.targetX-player.x)*player.facing,lane=Math.abs(player.y-battle.targetY)
 if(dist>=0&&dist<115&&lane<41){const valid=battle.enemy.hp&&!battle.enemy.protect&&!battle.enemy.down&&!(battle.duel&&guardFaces(player.facing))
  land(skillById[1].damage,44,650,player.facing,6,true,skillById[1].rule,158);b.hit=true
  if(valid&&battle.enemy.hp&&!battle.enemy.down&&player.rising&&!player.rising.target){
   player.rising.target=battle.enemy
   player.finishTime=player.downTap=player.prefix=player.dirTime=0
   message('追尾可用')
  }}
 })
}
function dashTick(b,dt){
 const active=Math.min(dt,Math.max(0,b.time-DASH_WIND))
 if(active>1e-9)moveDash(b,active)
 if(b.time>=b.nextHit)b.hit=false
 if(!player.cast||b.hit||b.time+1e-9<DASH_WIND)return
 if(battle.debug)traceZone(2,'炎突',player.x+player.facing*48,player.y,48,36,'<95')
 if(!b.wallUntil||b.time>=b.wallUntil){tapColumns((d,l)=>d>=0&&d<136&&l<60);b.wallUntil=b.time+.12}
 clearProjectiles((d,l,h)=>d>=0&&d<96&&l<36&&h<95)
 eachFoe(()=>{
 let dist=(battle.targetX-player.x)*player.facing,lane=Math.abs(player.y-battle.targetY)
 if(dist>=0&&dist<96&&lane<36&&battle.enemy.height<95){land(skillById[2].damage,165,420,player.facing,0,true,skillById[2].rule,210);b.hit=true;b.nextHit=b.time+.55}
 })
}
function lotusTick(b){
 if(b.hit||b.time+1e-9<lotus.wind)return
 b.hit=true
 if(battle.debug)traceZone(3,'焚天紅蓮破',player.x,player.y,lotus.rx,lotus.ry,'不限','oval')
 player.lotusAfter={x:player.x,y:player.y,start:battle.time}
 smashArea((d,l)=>Math.hypot(d/lotus.rx,l/lotus.ry)<=1)
 clearProjectiles((d,l)=>Math.hypot(d/lotus.rx,l/lotus.ry)<=1)
 eachFoe(()=>{
 let dist=(battle.targetX-player.x)*player.facing,lane=Math.abs(player.y-battle.targetY)
  if(Math.hypot(dist/lotus.rx,lane/lotus.ry)<=1)land(skillById[3].damage,135,650,Math.sign(battle.targetX-player.x)||1,6,true,skillById[3].rule,158)
 })
}

function command(i){
 if(player.air&&i===5&&player.z>10){player.air=player.stun=player.airSpeed=0;player.falling=false;player.velocityZ=190;player.flipTime=.19;message('空中受身');return true}
 if(player.stun||player.down||player.falling)return true
 return player.hero.command(i)
}
function emberCommand(i){
 if(player.cast?.n===2){
  if(i===5||i===6)endDash(true)
  else if(i===1||i===3)player.cast.dir=i===3?1:-1
  return true
 }
 if(i===6){player.aim=0;player.prefix=.4;player.dirTime=player.finishTime=player.downTap=0;return true}
 if(i<4){
  if(player.prefix||player.held[6]||player.dirTime){
   if((i===0||i===2)&&player.dirTime&&(player.dirKey===1||player.dirKey===3))player.aim=i===0?-1:1
   else{player.dirKey=i;player.aim=0}
   player.dirTime=.4;player.finishTime=player.downTap=0
  }
  return !!player.cast
 }
 if(i!==4&&i!==5)return !!player.cast
 const dir=player.dirTime?player.dirKey:player.held[6]?[1,3,2,0].find(k=>player.held[k]):undefined
 let n=-1,face=player.facing
 if(i===4&&player.rising&&(player.held[6]||player.prefix||player.finishTime)){
  if(!player.finishTime)chaseCommand()
  else clearInput()
  return true
 }
 if(i===4&&player.finishTime&&player.downTap===5)n=3
 else if(i===5&&(player.held[6]||player.prefix)&&dir!==1&&dir!==3){
  player.downTap=5;player.finishTime=.4;return true
 }else if(dir===0&&i===4)n=1
 else if(dir===2&&i===4)n=11
 else if(dir===1||dir===3){face=dir===3?1:-1;n=i===4?0:2}
 if(player.cast?.n===0&&i===4&&(n===0||n<0)){
  if(player.cast.count+player.cast.extra<3)player.cast.extra++
  player.dirTime=player.prefix=0
  return true
 }
 if(n<0)return !!(player.held[6]||player.cast)
 if(n!==0||!player.dirTime)player.aim=0
 player.prefix=player.dirTime=player.finishTime=player.downTap=0
 if(player.cast||player.z||player.velocityZ>0){player.pending={n,face,ttl:.8};message('預輸入 · '+skillById[n].name)}
 else startCast(n,face)
 return true
}
function advanceInput(dt){
 player.prefix=dec(player.prefix,dt);player.dirTime=dec(player.dirTime,dt);player.finishTime=dec(player.finishTime,dt)
 if(!player.pending)return
 player.pending.ttl-=dt
 if(player.pending.ttl<=0)player.pending=null
 else if(!player.cast&&!player.stun&&!player.down&&!player.z&&player.velocityZ<=0){
  let {n,face}=player.pending;player.pending=null;startCast(n,face)
 }
}
const FADE_TIME=.85

// Slab intersection in the X/depth plane, normalized to a single update.
function columnTime(p,x,y,dx,dy,w=0,d=0){
 let lo=0,hi=1
 for(const [a,v,r] of [[x-p.x,dx,40+w],[y-p.y,dy,24+d]]){
  if(!v){if(Math.abs(a)>r)return Infinity;continue}
  const t=(-r-a)/v,u=(r-a)/v
  lo=Math.max(lo,Math.min(t,u));hi=Math.min(hi,Math.max(t,u))
 }
 return lo<=hi?lo:Infinity
}
function covered(x,y,x2,y2){
 return battle.columns.some(p=>columnTime(p,x,y,x2-x,y2-y)<Infinity)
}
function destroyColumns(test){
 battle.columns=battle.columns.filter(p=>{
  if(!test(p))return true
  scatter('sandstone',p.x,p.y);return false
 })
}
function smashArea(test){
 destroyColumns(p=>test((p.x-player.x)*player.facing,Math.abs(p.y-player.y),0))
}
function resolveColumn(x,y,oldX,oldY,box){
 const w=40+box.half,d=24+box.depth
 const clear=(a,b)=>battle.columns.every(p=>Math.abs(a-p.x)>=w||Math.abs(b-p.y)>=d)
 x=clamp(x,66,1214);y=clamp(y,464,680)
 if(clear(x,y))return [x,y]
 const options=[]
 for(const p of battle.columns){
  for(const sign of [-1,1])options.push([p.x+w*sign,y],[x,p.y+d*sign])
 }
 const dist=([a,b])=>Math.hypot(a-x,b-y)
 return options.filter(([a,b])=>a>=66&&a<=1214&&b>=464&&b<=680&&clear(a,b))
  .sort((a,b)=>dist(a)-dist(b))[0]||[oldX,oldY]
}
function placeColumn(x,y){
 // Replace only bases touched by the original site, never a neighbour at the fallback.
 const overlaps=p=>Math.abs(p.x-x)<80&&Math.abs(p.y-y)<48
 const keep=battle.columns.filter(p=>!overlaps(p))
 if(keep.length>=3)return
 const obstacles=keep.map(p=>[p,80,48])
 for(const actor of [player,...battle.foes.filter(f=>f.hp)]){
  const box=actor===player?body:foeBox(actor)
  obstacles.push([actor,40+box.half,24+box.depth])
 }
 // The closest point outside axis-aligned boxes lies on a projected edge or corner.
 const xs=[x,108,1172],ys=[y,490,654,521,623]
 for(const [p,w,h] of obstacles){
  xs.push(p.x-w,p.x+w);ys.push(p.y-h,p.y+h)
 }
 let best,dist=Infinity
 for(const b of ys){
  if(b<490||b>654)continue
  if(![464,680].some(side=>Math.abs(b-side)>56&&keep.every(p=>Math.abs(p.y-side)>56)))continue
  for(const a of xs){
   if(a<108||a>1172)continue
   const d=(a-x)**2+(b-y)**2
   if(d>=dist||obstacles.some(([p,w,h])=>Math.abs(a-p.x)<w-1e-8&&Math.abs(b-p.y)<h-1e-8))continue
   best={x:a,y:b,born:battle.time};dist=d
  }
 }
 if(!best)return
 if(keep.length!==battle.columns.length)destroyColumns(overlaps)
 battle.columns.push(best)
}
function shakeColumn(p){p.impact=battle.time}
function tapColumns(test){
 for(const p of battle.columns)if(test((p.x-player.x)*player.facing,Math.abs(p.y-player.y)))shakeColumn(p)
}
function shotWall(s,dt){
 let time=Infinity,wall
 for(const p of battle.columns){
  const t=columnTime(p,s.x,s.y,speedX(s)*dt,speedY(s)*dt,10,6)*dt
  if(t<time&&(!s.arrow||arrowHeight(s.age+t)<=180)){time=t;wall=p}
 }
 return {time,wall}
}

function stopQueen(e){
 e.action=null;e.second=false;e.elapsed=0;e.wait=.38
}
function controlled(){return player.iceTime>0||player.charge.petrified>0}
function cancelAction(){
 clearInput();stopMotion()
 Object.assign(player,{cast:null,held:[],atk:0,queued:0,run:0,step:0,life:0,combo:0,damage:0,
  blockTime:0,guard:false,rush:false,moving:false,air:0,stun:0,broken:0,falling:false})
}
function controlPlayer(stone){
 if(!player.hp||player.down||playerInvulnerable()||controlled())return
 cancelAction()
 player.venom=player.poisonHits=0
 player.velocityZ=Math.min(0,player.velocityZ)
 if(stone){
  player.hp-=Math.floor(player.hp/2)
  player.charge.petrified=2
 }else player.iceTime=ICE_DURATION
}
function controlTick(dt){
 if(!controlled())return
 const stone=player.charge.petrified
 player.iceTime=dec(player.iceTime,dt)
 player.charge.petrified=dec(player.charge.petrified||0,dt)
 if(!controlled())scatter(stone?"stone":"ice",player.x,player.y-player.z,true)
}
// A single hit owns the break. Apply protection before processing the next shot.
function breakControl(amount,toxic=false){
 if(!controlled())return false
 const stone=!!player.charge.petrified
 scatter(stone?"stone":"ice",player.x,player.y-player.z,false,-player.facing)
 player.iceTime=player.charge.petrified=0
 player.hp=Math.max(0,player.hp-(stone?Math.ceil(amount/2):amount))
 player.falling=player.z>0
 player.down=player.falling?0:.66
 player.protection=.88
 if(!player.hp)battle.round='落敗'
 else if(toxic){player.venom=16;player.poisonHits=0}
 return true
}
function throwFrozen(e,dt){
 e.height=Math.max(0,e.height+e.vy*dt-750*dt*dt)
 e.vy=e.height?e.vy-1500*dt:0
}

function playerInvulnerable(){
 return player.protection>0||phasing()||returnIntangible()
}
function defeat(){
 if(battle.enemy.nefra){destroyColumns(()=>true);stopQueen(battle.enemy)}
 if(!battle.enemy.boss){
  battle.enemy.fade=FADE_TIME
  battle.enemy.guard=battle.enemy.broken=battle.enemy.burn=battle.enemy.flash=battle.enemy.wind=battle.enemy.swing=battle.enemy.down=0
 }
 if(!battle.story)battle.round='勝利'
}
function ignite(blocked=false){
 battle.enemy.burn=blocked ? .5 : 1;battle.enemy.ticks=0;battle.enemy.burnTicks=blocked?4:8
}
function status(dt){
 player.burn=dec(player.burn,dt)
 player.blockTime=dec(player.blockTime,dt)
 player.x+=breakSlide(player.broken,dt,player.breakDir);player.broken=dec(player.broken,dt);
 player.down=dec(player.down,dt);player.protection=dec(player.protection,dt)
 eachFoe(()=>{
 if(battle.story)battle.shake=dec(battle.shake,dt)
 if(battle.enemy.recoil>0){
  battle.targetX=clamp(battle.targetX+slowMove(battle.enemy.recoil,dt,.18,battle.enemy.recoilSpeed),70,1210)
  battle.enemy.recoil=dec(battle.enemy.recoil,dt)
  if(!battle.enemy.recoil&&battle.enemy.hp&&battle.duel){
   battle.enemy.down=.66;battle.enemy.protect=.88
   battle.enemy.wind=battle.enemy.swing=battle.enemy.guard=battle.enemy.pressure=0
   battle.enemy.heavy=battle.enemy.quake=battle.enemy.afterSwing=false
  }
 }
 if(battle.enemy.broken)battle.targetX=clamp(battle.targetX+breakSlide(battle.enemy.broken,dt,battle.enemy.breakDir),70,1210)
 chargeTick(battle.enemy,dt)
 battle.enemy.silenceFlash=dec(battle.enemy.silenceFlash||0,dt)
 if(battle.enemy.iceTime&&battle.enemy.iceTime<=dt+1e-9)scatter("ice",battle.targetX,battle.targetY-battle.enemy.height,true)
 battle.enemy.iceTime=dec(battle.enemy.iceTime||0,dt)
 battle.enemy.blockTime=dec(battle.enemy.blockTime||0,dt)
 battle.enemy.broken=dec(battle.enemy.broken,dt);battle.enemy.guard=dec(battle.enemy.guard,dt)
 battle.enemy.down=dec(battle.enemy.down,dt);battle.enemy.protect=dec(battle.enemy.protect,dt)
 battle.enemy.flash=dec(battle.enemy.flash,dt);battle.enemy.interrupt=dec(battle.enemy.interrupt||0,dt)
 if(battle.enemy.burn>0){
  battle.enemy.burn=dec(battle.enemy.burn,dt)
  while(battle.enemy.hp&&battle.enemy.ticks<battle.enemy.burnTicks&&battle.enemy.burn<=(battle.enemy.burnTicks-battle.enemy.ticks-1)*.125+1e-8){
   battle.enemy.ticks++;battle.enemy.flash=.115
   if(player.life)player.damage+=1
   if(battle.duel){battle.enemy.hp=Math.max(0,battle.enemy.hp-1);if(!battle.enemy.hp)defeat()}
  }
 }
 })
 player.bursts=player.bursts.filter(b=>(b.life-=dt)>0)
}
function breakSlide(left,dt,dir){
 return slowMove(Math.max(0,left-BREAK_TIME+.16),dt,.16,600*(dir||0))
}
function guardFaces(dir){return battle.enemy.guard&&((!battle.enemy.sentinel&&!battle.enemy.nefra)||battle.enemy.face!==dir)}
function defend(target,rule,dir=player.facing){
 const botSide=target===battle.enemy
 if(rule==='pierce'||!(botSide?guardFaces(dir):player.guard))return false
 if(botSide)battle.enemy.blockTime=rule==='break'?0:BLOCK_TIME
 else player.blockTime=rule==='break'?0:BLOCK_TIME
 if(rule==='break'){
  if(botSide){
   battle.enemy.guard=battle.enemy.wind=battle.enemy.swing=battle.enemy.charge=0
   battle.enemy.breakDir=dir;battle.enemy.broken=BREAK_TIME;battle.enemy.walk=battle.enemy.heavy=false
  }else{
   player.breakDir=dir;player.broken=BREAK_TIME;player.guard=player.moving=player.rush=false;player.run=player.atk=player.queued=0
   player.cast=null;player.held=[];clearInput()
  }
  if(!botSide)battle.noteTime=0
 }else message(botSide?(battle.enemy.nefra?'蛇后格擋':'盜賊格擋'):'防禦成功')
 return true
}
function land(amount,push,lift=0,dir=player.facing,refund=6,fire=false,rule='block',flight=0,launchIce=false){
 if(battle.enemy.protect||battle.round||!battle.enemy.hp)return
 const interrupt=battle.enemy.boss&&battle.enemy.quake&&battle.enemy.wind&&rule==='break'
 if(interrupt){battle.enemy.wind=0;battle.enemy.quake=battle.enemy.heavy=false;battle.enemy.pressure=0;battle.enemy.interrupt=.55}
 if(battle.enemy.nefra){
  push*=.5
  if(player.atk&&!player.rush&&!player.cast){lift=0;flight=0;rule=rule==='repel'?'block':rule}
 }else if(battle.enemy.boss&&!(launchIce&&battle.enemy.iceTime)){push=push?Math.max(8,push*.38):0;lift=0}
 else if(battle.duel&&push)push=Math.max(12,push)
 if(fire){ignite(battle.duel&&guardFaces(dir)&&rule==='block');player.bursts.push({x:battle.targetX,y:battle.targetY-70-battle.enemy.height,life:.24})}
 if(battle.duel&&defend(battle.enemy,rule,dir)){player.life=.86;return}
 battle.enemy.leap=0
 const shatter=!!battle.enemy.iceTime
 if(shatter){
  scatter("ice",battle.targetX,battle.targetY-battle.enemy.height,false,dir)
  battle.enemy.iceTime=battle.enemy.vy=battle.enemy.flyX=battle.enemy.pressure=0
  if(!launchIce){battle.enemy.down=battle.enemy.height?0:.66;battle.enemy.protect=.88;lift=flight=push=0}
 }
 battle.enemy.rearFace=battle.duel&&dir===battle.enemy.face?battle.enemy.face:0
 player.combo++;player.life=.86;player.damage+=amount;battle.shake=.23;battle.freeze=.05;if(!freeMP()&&player.cast?.n!==2)player.mp=Math.min(100,player.mp+refund)
 if(battle.duel&&lift&&flight){
  // Match horizontal travel to the remaining ballistic flight time.
  const duration=(lift+Math.sqrt(lift*lift+3000*battle.enemy.height))/1500
  battle.enemy.flyX=dir*flight/duration
 }else{
  if(lift)battle.enemy.flyX=0
  if(rule==='repel'&&push){battle.enemy.recoil=.18;battle.enemy.recoilSpeed=dir*push*2/.18}
  else battle.targetX=clamp(battle.targetX+dir*push,70,1210)
 }
 if(battle.duel){
  if(battle.enemy.nefra){
   battle.enemy.pressure++
   if(battle.enemy.action==='gaze'&&!lift&&rule==='block'&&battle.enemy.hp>amount){
    battle.enemy.hp-=amount;battle.shake=0;return
   }
   stopQueen(battle.enemy)
  }
  if(battle.enemy.boss&&battle.enemy.wind&&!lift){battle.enemy.hp=Math.max(0,battle.enemy.hp-amount);battle.shake=0;return}
  battle.enemy.guard=battle.enemy.charge=0;battle.enemy.afterSwing=battle.enemy.heavy=false;battle.enemy.hp=Math.max(0,battle.enemy.hp-amount);battle.enemy.wind=battle.enemy.swing=0;battle.enemy.wait=.38;battle.enemy.walk=false
  if(!shatter&&!battle.enemy.nefra&&battle.enemy.boss&&battle.enemy.hp&&++battle.enemy.pressure>=3){battle.enemy.pressure=0;battle.enemy.wind=.94;battle.enemy.heavy=battle.enemy.quake=true;battle.enemy.face=Math.sign(player.x-battle.targetX)||1;battle.shake=0}
  if(lift){battle.enemy.vy=lift;battle.enemy.collided=false}
  if(!battle.enemy.hp)defeat()
 }
 for(let j=0;j<22;j++)battle.particles.push({x:battle.targetX-dir*22,y:battle.targetY-77-battle.enemy.height,vx:Math.random()*540-270,vy:Math.random()*500-320,l:.29})
}

function fireShot(s){
 battle.shots.push(s)
 if(!battle.counterReady||battle.duel)return
 battle.counterReady=false
 battle.shots.push({x:battle.targetX,y:battle.targetY,dir:-s.dir,slope:0,ice:!s.ice,practice:true})
}

function resolveClashes(dt){
 battle.clashes=battle.clashes.filter(p=>(p.age+=dt)<.28)
 const events=[]
 for(const a of battle.shots){
  const {time,wall}=shotWall(a,dt)
  if(Number.isFinite(time))events.push({a,time,wall})
 }
 for(let i=0;i<battle.shots.length;i++)for(let j=i+1;j<battle.shots.length;j++){
  const a=battle.shots[i],b=battle.shots[j]
  if(a.arrow||b.arrow){if((a.arrow&&b.arrow)||a.hostile||b.hostile)continue}
  else if(!!a.ice===!!b.ice&&(a.ice||!!(a.hostile||a.practice)===!!(b.hostile||b.practice)))continue
  const time=clashTime(a,b,dt)
  if(Number.isFinite(time))events.push({a,b,time})
 }
 if(!events.length)return
 const spent=new Set()
 for(const {a,b,time,wall} of events.sort((l,r)=>l.time-r.time)){
  if(spent.has(a)||spent.has(b))continue
  if(!b){
   shakeColumn(wall)
   spent.add(a)
   battle.clashes.push({x:a.x+speedX(a)*time,y:a.y+speedY(a)*time-78,age:0})
   continue
  }
  const arrow=a.arrow?a:b.arrow?b:null
  if(arrow){
   const h=arrowHeight(arrow.age+time)
   if(h<37||h>122)continue
   snapArrow(arrow,time)
  }
  spent.add(a);spent.add(b)
  battle.clashes.push({x:(a.x+b.x+(speedX(a)+speedX(b))*time)/2,
   y:(a.y+b.y+(speedY(a)+speedY(b))*time)/2-79,age:0})
 }
 battle.shots=battle.shots.filter(s=>!spent.has(s))
}
function clearProjectiles(inside){
 battle.shots=battle.shots.filter(s=>{
  if(!s.arrow&&!s.hostile&&!s.practice)return true
  const h=s.arrow?arrowHeight(s.age):72
  if(!inside((s.x-player.x)*player.facing,Math.abs(s.y-player.y),h))return true
  if(s.arrow)snapArrow(s)
  battle.clashes.push({x:s.x,y:s.y-h,age:0})
  return false
 })
}
function magic(dt){
 advanceCast(dt)
 battle.fragments=battle.fragments.filter(p=>(p.age+=dt)<.42)
 resolveClashes(dt)
 battle.shots=battle.shots.filter(s=>{
  if(s.fang)return fangTick(s,dt)
  if(s.arrow)return flyArrow(s,dt)
  if(s.hostile)return incomingShot(s,dt)
  if(s.practice){s.x+=speedX(s)*dt;return s.x>0&&s.x<1280}
  if(s.ice)return flyStar(s,dt)
  s.x+=speedX(s)*dt;s.y+=speedY(s)*dt
  if(battle.debug)traceZone(s,'烈焰拳',s.x,s.y,46,38,'<96')
  let spent=false;eachFoe(()=>{if(!spent&&Math.abs(battle.targetX-s.x)<26+foeBox(battle.enemy).half&&Math.abs(s.y-battle.targetY)<24+foeBox(battle.enemy).depth&&battle.enemy.height<96){land(skillById[0].damage,52,0,s.dir,6,true,skillById[0].rule);spent=true}});if(spent)return false
  return s.x>0&&s.x<1280&&s.y>422&&s.y<722
 })
}

const queenArt=new Image()
queenArt.src='nefra.webp'
const gazeRange=676,gazeHalf=Math.PI/12
function inGaze(dx,dy){
 return dx>=0&&Math.abs(dy)<=dx*Math.tan(gazeHalf)&&Math.hypot(dx,dy)<=gazeRange
}
const tells={jab:.38,fang:.55,gaze:1.2,pillar:.85,sand:.15}
function queenStart(e,move){
 e.action=move;e.elapsed=0;e.fired=0;e.walk=false
 if(move==='pillar')e.site={x:clamp(player.x,108,1172),y:clamp(player.y,490,654)}
 if(move==='sand'){e.sandX=battle.targetX;e.pressure=0;e.escapeCD=6}
 if(move==='gaze')e.gazeCD=12
}
function queenHit(amount,dir,rule,toxic=false){
 if(player.down||playerInvulnerable())return
 if(breakControl(amount,toxic)||defend(null,rule,dir))return
 if(!stormArmor(amount,rule==='break')){
  cancelAction()
  player.hp=Math.max(0,player.hp-amount)
  player.stun=.2
  if(rule==='break'){
   player.falling=true;player.velocityZ=560;player.airSpeed=dir*165;player.air=.25
  }else if(!toxic)player.x+=18*dir
 }
 if(!player.hp)battle.round='落敗'
 else if(toxic){player.venom=16;player.poisonHits=0}
}
function fangTick(s,dt){
 const old=s.x
 s.x+=speedX(s)*dt
 const crosses=(x,y)=>Math.abs(s.y-y)<34&&(x-old)*s.dir>=-32&&(x-s.x)*s.dir<=32
 const m=player.mirror
 if(m&&crosses(m.x,m.y)){m.hit=true;return false}
 if(player.z<96&&!player.down&&!playerInvulnerable()&&crosses(player.x,player.y)){
  queenHit(10,s.dir,'block',true);return false
 }
 return s.x>0&&s.x<1280
}
function queenRelease(e,move){
 const x=battle.targetX,y=battle.targetY,dir=e.face
 const dx=(player.x-x)*dir,dy=Math.abs(player.y-y)
 if(move==='fang')battle.shots.push({x:x+dir*32,y,dir,slope:0,hostile:true,fang:true})
 if(move==='jab'){
  for(const p of battle.columns)if(columnTime(p,x,y,dir*145,0,0,38)<Infinity)shakeColumn(p)
  const reaches=(a,b)=>Math.abs(y-b)<=38&&(a-x)*dir>=0&&(a-x)*dir<=145&&!covered(x,y,a,b)
  if(player.mirror&&reaches(player.mirror.x,player.mirror.y))player.mirror.hit=true
  if(player.z<64&&reaches(player.x,player.y)&&!playerInvulnerable()&&!triggerReturn(x))queenHit(14,dir,'block')
 }
 if(move==='gaze'&&inGaze(dx,dy)&&player.facing===-dir&&!covered(x,y,player.x,player.y))controlPlayer(true)
 if(move==='pillar'){
  const p=e.site
  if(Math.hypot((player.x-p.x)/75,(player.y-p.y)/42)<=1&&player.z<150)
   queenHit(24,Math.sign(player.x-p.x)||dir,'break')
  placeColumn(p.x,p.y)
 }
}
function queenAction(e,dt){
 const m=e.action
 e.elapsed+=dt
 if(m==='sand'){
  const t=clamp((e.elapsed-.15)/.3,0,1)
  battle.targetX=e.sandX-e.face*280*t
  if(t>0&&t<1)e.protect=.05
  if(e.elapsed<.9)return
 }else{
  const total=m==='fang'?(e.hp<=210?3:2):1
  while(e.fired<total&&e.elapsed>=tells[m]+.22*e.fired){
   queenRelease(e,m);e.fired++
   if(m==='pillar'&&e.hp<=210&&!e.second&&battle.columns.length<3){
    queenStart(e,m);e.second=true;return
   }
  }
  if(e.elapsed<tells[m]+(total-1)*.22+.26)return
 }
 e.action=null;e.second=false;e.wait=.52
}
function queenAI(e,dt){
 e.escapeCD=dec(e.escapeCD||0,dt);e.gazeCD=dec(e.gazeCD||0,dt)
 if(e.action)return queenAction(e,dt)
 if(e.wait||battle.attackDelay)return
 const x=battle.targetX,y=battle.targetY,dx=player.x-x,dy=player.y-y,d=Math.abs(dx)
 e.face=Math.sign(dx)||e.face
 const retreat=x-280*e.face
 if(e.pressure>=4&&!e.escapeCD&&retreat>=70&&retreat<=1210&&
  !battle.columns.some(p=>columnTime(p,x,y,retreat-x,0,36,18)<Infinity))return queenStart(e,'sand')
 if(covered(x,y,player.x,player.y)){
  if(!e.detour)e.detour=battle.columns.every(p=>p.y>520)?464:680
  if(y===e.detour)battle.targetX+=clamp(dx,-175*dt,175*dt)
  else battle.targetY+=clamp(e.detour-y,-170*dt,170*dt)
  e.walk=true;return
 }
 e.detour=0
 if(d<146&&Math.abs(dy)<=38){
  if(Math.random()<.22){e.guard=.45;e.wait=.15;return}
  if(++e.pattern%3)return queenStart(e,'jab')
 }
 if(battle.columns.length<3&&e.pattern%3===0){e.pattern++;return queenStart(e,'pillar')}
 if(inGaze(d,dy)&&!e.gazeCD&&!controlled())return queenStart(e,'gaze')
 if(Math.abs(dy)>25){
  const next=y+Math.sign(dy)*145*dt
  const wall=battle.columns.find(p=>Math.abs(p.x-x)<76&&Math.abs(p.y-next)<42)
  if(wall)battle.targetX+=Math.sign(player.x-wall.x||e.face)*175*dt
  else battle.targetY=next
  e.walk=true;return
 }
 if(d>555){
  battle.targetX+=e.face*185*dt;e.walk=e.running=true;return
 }
 e.pattern++;e.running=false;queenStart(e,'fang')
}

// Source cell, horizontal anchor, ground line and displayed cell size.
const queenAnchors=[
 [226,462,186],[240,460,194],[220,460,195],[240,457,194],[210,460,194],[235,460,190],
 ...Array(6).fill([238,476,180]),...Array(6).fill([245,465,192]),
 ...Array(6).fill([235,465,190]),[240,457,196],[230,457,195],[250,450,196],
 [256,392,210],[256,391,210],[237,414,200],...Array(6).fill([236,459,192]),
 [238,462,194],[211,458,197],[243,464,190],[239,466,190],[225,457,191],
 [271,480,230],[220,450,201],[242,454,211],[209,441,212]
]
function queenPose(e){
 if(!e.hp)return 27
 if(e.iceTime)return e.iceTime>ICE_STILL?30:31
 if(e.down)return e.down<.21?29:e.rearFace?28:27
 if(e.zapTime)return 32
 if(e.lock)return 33
 if(e.height)return 26
 if(e.broken)return 2
 if(battle.shake)return 24
 if(e.guard)return 1
 const t=e.elapsed
 switch(e.action){
  case 'jab':return t<.38?3:t<.54?4:5
  case 'fang':return t<.55?36:37
  case 'gaze':return t<.4?38:t<.97?39:40
  case 'pillar':return t<.85?41:42
  case 'sand':return t<.3?43:44
 }
 return e.walk?(e.running?12+Math.floor(battle.time*12)%6:6+Math.floor(battle.time*9)%4):0
}
function drawQueen(e){
 if(!queenArt.naturalWidth)return
 const i=queenPose(e),[a,b,w]=queenAnchors[i],t=e.elapsed
 c.translate(0,-e.height);c.scale(e.face,1)
 if(e.action==='sand'&&t<.6){
  for(let n=0;n<52;n++)rect(Math.sin(n*7+t*9)*66,-(n*37+t*260)%152,5,5,n%2?'#eab65f':'#af713a')
  c.globalAlpha*=Math.min(1,Math.abs(t-.30)/.15)
 }
 c.drawImage(queenArt,i%8*256,Math.floor(i/8)*256,256,256,-a*w/512,-b*w/512,w,w)
 if(e.hp>0&&e.hp<=210&&i===0){
  c.shadowBlur=8;c.shadowColor='#60ffba'
  for(const [x,y] of [[18,-126],[40,-128],[24,-153]])rect(x,y,4,3,'#91ffcd')
 }
 if(i===40){
  c.shadowBlur=16;c.shadowColor='#40ff98';rect(20,-119,9,4,'#adffdb')
 }
}
function nefraHalo(x,y,w,h,color){
 c.save();c.translate(x,y);c.scale(w,h)
 const glow=c.createRadialGradient(0,0,0,0,0,1)
 glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00')
 c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore()
}
function drawFang(s){
 const t=battle.time*19
 c.save();c.translate(s.x,s.y-75);c.scale(s.dir,1)
 nefraHalo(-9,0,50,26,'#29ff98bc')
 const tail=c.createLinearGradient(-78,0,8,0)
 tail.addColorStop(0,'#08755800');tail.addColorStop(.65,'#1fdb97ba');tail.addColorStop(1,'#efffa8')
 for(const sign of [-1,1]){
  c.save();c.scale(1,sign)
  const bend=8+5*Math.sin(t*sign)
  c.fillStyle=tail;c.beginPath();c.moveTo(6,0)
  c.bezierCurveTo(-16,-25,-36,bend,-78,-bend)
  c.bezierCurveTo(-36,bend+12,-22,-7,-6,4);c.fill()
  c.strokeStyle='#97ffd8';c.lineWidth=1.4;c.beginPath();c.moveTo(-9,-9);c.quadraticCurveTo(-22,-11,-38,-2);c.stroke()
  c.restore()
 }
 // Swept ivory fangs around a dark emerald slit pupil.
 for(const [r,col] of [[1,'#103540'],[.84,'#62ffaf'],[.54,'#fffeb3']]){
  c.fillStyle=col;c.beginPath();c.moveTo(18*r,0);c.lineTo(-3*r,-12*r)
  c.lineTo(-19*r,0);c.lineTo(-3*r,12*r);c.fill()
 }
 c.fillStyle='#133047';c.beginPath();c.ellipse(-2,0,2,6,0,0,7);c.fill()
 for(const sign of [-1,1]){
  c.save();c.scale(1,sign);c.beginPath();c.moveTo(-13,-6);c.quadraticCurveTo(-4,-21,17,-4)
  c.quadraticCurveTo(1,-10,-13,-6);c.fillStyle='#fffbc7';c.fill();c.restore()
 }
 c.restore()
}
function drawGaze(e,t){
 const charge=Math.min(1,t/1.2),flash=Math.max(0,1-Math.abs(t-1.2)/.19)
 c.save()
 c.beginPath();c.rect(66,464,1214-66,680-464);c.clip()
 c.translate(e.x,e.y);c.scale(e.face,1)
 // The warning uses the same arc and ground-level occluders as the hit.
 const r=gazeRange,h=r*Math.sin(gazeHalf)
 c.beginPath();c.moveTo(0,0)
 for(let i=-180;i<=180;i++){
  const theta=i*gazeHalf/180,x=r*Math.cos(theta),y=r*Math.sin(theta)
  let u=1
  for(const p of battle.columns)u=Math.min(u,columnTime(p,e.x,e.y,x*e.face,y))
  c.lineTo(x*u,y*u)
 }
 c.closePath();c.clip()
 const veil=c.createLinearGradient(0,0,r,0)
 veil.addColorStop(0,'#aaffd78a');veil.addColorStop(.6,'#20c89549');veil.addColorStop(1,'#7affd577')
 c.globalAlpha=.55+.45*charge;c.fillStyle=veil;c.fill()
 c.strokeStyle='#c6ffac';c.lineWidth=3;c.stroke()
 c.globalCompositeOperation='lighter'
 for(let i=-6;i<=6;i++){
  const y=i*h/6+3*Math.sin(t*9+i)
  c.globalAlpha=(.13+.22*charge+.48*flash)*(i%2?.55:1)
  c.fillStyle='#6effaf';c.beginPath();c.moveTo(0,0);c.lineTo(r,y-1-flash*6)
  c.lineTo(r,y+1+flash*6);c.fill()
 }
 for(let j=0;j<3;j++){
  const x=(t*390+j*r/3)%r
  c.globalAlpha=.45;nefraHalo(x,0,22,h*1.2,'#85ffb5ad')
 }
 c.globalAlpha=flash*.52;c.fillStyle='#a9ffd0';c.fillRect(0,-h,r,2*h)
 c.restore()
}
function queenWarnings(){
 const e=battle.foes.find(f=>f.nefra&&f.hp)
 if(!e||!e.action)return
 const m=e.action,t=e.elapsed
 if(m==='gaze')drawGaze(e,t)
 if(m==='pillar'&&t<.85){
  c.save();c.translate(e.site.x,e.site.y)
  nefraHalo(0,0,82,48,'#ffb31abf')
  c.strokeStyle='#ffdc79';c.lineWidth=3
  for(const r of [1,t/.85]){
   c.beginPath();c.ellipse(0,0,75*r,42*r,0,0,7);c.stroke()
  }
  c.restore()
 }
}
function drawColumn(p){
 if(!queenArt.naturalWidth)return
 c.save()
 if(player.y<=p.y&&Math.abs(player.x-p.x)<80&&p.y-player.y<190)c.globalAlpha=.45
 c.translate(blockOffset(battle.time-p.impact),0)
 const rising=battle.time-p.born<.105
 const h=rising?92:180
 c.drawImage(queenArt,5*256+79,5*256+9,98,Math.round(233*h/180),p.x-40,p.y-h,80,h)
 if(rising){
  nefraHalo(p.x,p.y-5,88,26,'#ffdf89fc')
  for(let i=-3;i<=3;i++){
   const x=p.x+i*16
   nefraHalo(x,p.y-4-i*i,22,13,'#e1a251dc')
   nefraHalo(x,p.y-23-i*i*3,3,37,'#fff9babd')
  }
 }
 c.restore()
}

function bot(dt){
 let e=battle.enemy
 if(e.scorpion)e.stepHold=dec(e.stepHold||0,dt)
 if(e.iceTime){throwFrozen(e,dt);return}
 if(e.landing)e.landing=dec(e.landing,dt)
 e.jumpCD=dec(e.jumpCD||0,dt)
 let high=e.height
 if(e.sentinel)e.shieldCD=dec(e.shieldCD||0,dt)
 if(e.leap)battle.targetX=clamp(battle.targetX+e.leap*dt,70,1210)
 if(e.flyX){
  const remaining=(e.vy+Math.sqrt(e.vy*e.vy+3000*high))/1500
  const from=battle.targetX
  battle.targetX=clamp(battle.targetX+e.flyX*Math.min(dt,remaining),70,1210)
  if(battle.story&&!e.collided&&battle.targetX!==from)bodyImpact(e,from,battle.targetX)
 }
 e.height=Math.max(0,high+e.vy*dt-750*dt*dt)
 e.vy-=dt*1500
 if(!e.height)e.vy=e.flyX=0
 e.walk=false
 if(e.leap&&!e.height){e.leap=0;e.wait=.16;if(e.scorpion||e.sentinel)e.landing=.15;return}
 if(high>0&&!e.height){e.down=.66;e.protect=.88;e.wait=.25}
 if(e.recoil||e.lock||battle.shake||e.height||battle.round||e.down||e.broken||e.guard)return
 e.wait=dec(e.wait,dt);e.swing=dec(e.swing,dt)
 if(e.nefra)return queenAI(e,dt)
 let dx=player.x-battle.targetX,dy=player.y-battle.targetY
 if(!e.boss&&!e.jumpCD&&!e.wind&&!e.swing&&!e.charge&&battle.shots.some(s=>{
  const gap=(battle.targetX-s.x)*s.dir
  return !s.arrow&&!s.practice&&!s.hostile&&gap>230&&gap<290&&Math.abs(s.y-battle.targetY)<38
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
   battle.targetX=clamp(battle.targetX+e.face*Math.min(dt,e.wind)*450,70,1210)
   dx=player.x-battle.targetX
   if(dx*e.face>=0&&Math.abs(dx)<75&&Math.abs(dy)<37)e.wind=dt
  }
 }
 if(e.scorpion&&!e.wind){
  const startX=battle.targetX,startY=battle.targetY
  scorpAI(e,dx,dy,dt)
  if(e.wind||e.swing||e.leap||e.guard)e.stepHold=0
  else if(e.walk){advanceStride(e,Math.hypot(battle.targetX-startX,battle.targetY-startY));e.stepHold=.11}
  return
 }
 if(e.archer){archerAI(e,dx,dy,dt);return}
 if(e.wind){
  e.wind=dec(e.wind,dt)
  if(!e.wind){
   const toxic=e.scorpion&&e.move===3
   if(toxic){
    battle.targetX=clamp(battle.targetX+e.face*Math.min(115,Math.max(0,dx*e.face-62)),70,1210)
    dx=player.x-battle.targetX
   }
   const damageValue=e.sentinel?[0,10,8,16][e.move]:e.scorpion?(toxic?9:e.move===1?4:5):e.boss?(e.quake?32:25):battle.story?(e.heavy?16:10):(e.heavy?22:16)
   e.swing=e.scorpion&&e.move===1?.09:.19;e.wait=.94;e.afterSwing=true
   if(player.mirror&&attackReaches(e,player.mirror.x-battle.targetX,player.mirror.y-battle.targetY))player.mirror.hit=true
   if(!playerInvulnerable()&&player.z<64&&attackReaches(e,dx,dy)){
    if(breakControl(damageValue,toxic))return
    if(stormArmor(damageValue,e.heavy||e.boss)){if(toxic&&player.hp){player.venom=16;player.poisonHits=0}return}
    if(triggerReturn(battle.targetX)){e.afterSwing=false;e.heavy=e.quake=false;return}
    if(defend(null,e.boss&&e.quake?'pierce':e.heavy?'break':'block',e.face)){if(!player.broken)player.x+=e.face*9}
    else{
     player.rearFace=(Math.sign(dx)||e.face)===player.facing?player.facing:0
     stopMotion();player.hp=Math.max(0,player.hp-damageValue);if(!e.boss&&!e.heavy)player.x+=Math.sign(dx||e.face)*18;clearInput();player.cast=null;player.blockTime=0;player.guard=player.rush=false;player.run=0
     if(toxic&&player.hp){player.venom=16;player.poisonHits=0;message("中毒")}
     if(e.sentinel&&e.move===2){
      player.x+=e.face*76;player.stun=.28;player.air=0
     }else if(e.heavy||e.boss){
      player.falling=true
      player.velocityZ=e.boss?(e.quake?700:525):420
      const flight=(player.velocityZ+Math.sqrt(player.velocityZ*player.velocityZ+3400*player.z))/1700
      player.airSpeed=(Math.sign(dx)||e.face)*(e.boss?(e.quake?185:370):210/flight)
      player.stun=player.air=flight
      message('按跳躍受身')
     }else if(!player.falling){
      player.stun=.22;player.air=0
      if(!player.z)player.velocityZ=0
     }
     player.atk=player.queued=player.life=0
     if(!player.hp)battle.round='落敗'
    }
   }
  }
  return
 }
 if(e.swing)return
 if(e.afterSwing){e.afterSwing=false;e.guard=e.boss?.65:1.18;e.wait=.32;e.heavy=false;return}
 if(player.mirror&&!player.mirror.hit&&Math.hypot(player.mirror.x-battle.targetX,player.mirror.y-battle.targetY)<Math.hypot(dx,dy)){
  dx=player.mirror.x-battle.targetX;dy=player.mirror.y-battle.targetY
 }
 e.face=Math.sign(dx)||e.face
 if(Math.abs(dx)>190&&!e.wait)e.charge=1
 if(Math.abs(dy)>13){battle.targetY+=Math.sign(dy)*dt*128;e.walk=true}
 if(Math.abs(dx)>88){battle.targetX+=e.face*(e.charge?260:175)*dt;e.walk=true}
 if(Math.abs(dx)<(e.boss?145:101)&&Math.abs(dy)<(e.boss?51:23)&&!e.wait&&(!battle.story||!battle.attackDelay)){
  if(battle.story)battle.attackDelay=(battle.campaignRun?battle.foes.length>2:battle.wave===2)?.74:1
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
 const e=battle.enemy
 if(e.wind||e.swing)lionShock(e)
 let txt=e.interrupt?'震地中斷':e.wind?(e.quake?'震地 · 跳躍閃避':' '):e.guard?'防禦':e.broken?'防崩':e.hp<=160?'狂怒':''
 if(txt)label(txt,0,-203,15,'#ffcd83')
 const i=e.leap?1:e.wind?2:e.swing?3:e.walk&&Math.sin(battle.time*14)>0?1:0
 c.scale(e.face,1);if(e.broken||battle.shake)c.rotate(-.14)
 if(captain.naturalWidth){
 const w=captain.naturalWidth/2,h=captain.naturalHeight/2
 c.drawImage(captain,i%2*w,i>1?h:0,w,h,-115,i<2?-200:-207,230,230)
 }
}
const clubArt=new Image()
clubArt.src='club-310.png'
function drawBot(){
 let e=battle.enemy,i=e.leap?1:e.wind?2:e.swing?3:e.walk&&Math.sin(battle.time*16)>0?1:0
 c.translate(0,-e.height)
 if(e.charge)label("衝刺",0,-159,16,"#ffc053")
 if(e.wind&&!e.heavy)label('!',0,-163,18,'#ff845a')
 if(e.guard){
  label('防禦',0,-158,18,'#88f5ff')
  c.strokeStyle='#9deaff';c.lineWidth=5;c.beginPath();c.arc(e.face*14,-69,55,e.face>0?-1:Math.PI-1,e.face>0?1:Math.PI+1);c.stroke()
 }
 c.scale(e.face,1)
 if(battle.shake||e.height)c.rotate(-.28)
 if(enemyArt.naturalWidth){
 let w=enemyArt.naturalWidth/2,h=enemyArt.naturalHeight/2
 c.drawImage(enemyArt,i%2*w,Math.floor(i/2)*h,w,h,-83,-150,166,166)
 }
}
const gameContext=c
const drawFighterSprite=createSpriteRenderer(calibration,gameContext)
function fx(id,X,Y,w,h,dir=1,alpha=1,angle=0,c=gameContext){
 if(!fireArt.naturalWidth)return
 const [sx,sy,W,H]=[[0,105,634,415],[645,0,623,572],[0,546,584,695],[612,578,656,663]][id]
 c.save();c.translate(X,Y);c.scale(dir,1);c.rotate(angle);c.globalAlpha=alpha
 c.drawImage(fireArt,sx,sy,W,H,-w/2,-h/2,w,h);c.restore()
}

function playerStatuses(){
 const q=player.charge
 return [
  ['中毒',player.venom,'#edb2ff'],['燒傷',player.burn,'#ffb444'],
  ['觸電',Math.max(q.pulses*.5-q.clock,q.lock),'#ffed79'],
  ['麻痺',q.lock,'#ffc386'],['冰凍',player.iceTime,'#99eaff'],
  ['石化',q.petrified,'#dedbe7']
 ].filter(([,time])=>time>0)
}
function drawPlayerStatuses(){
 let x=120
 for(const [name,time,color] of playerStatuses()){
  label(name+' '+Math.ceil(time)+'s',x,119,16,color,'left')
  x+=86
 }
}
function drawMagic(){
 drawClashes();drawFragments()
 for(let s of battle.shots){
  if(s.fang){drawFang(s);continue}
  if(s.arrow){drawArrow(s);continue}
  if(s.ice){iceStar(c,s.x,s.y-78,s.dir,battle.time,s.slope);continue}
  for(let j=1;j<=3;j++)fx(0,s.x-s.dir*(38+j*24),s.y-80-s.slope*(38+j*24)*.277,106,60,s.dir,.26/j,s.slope*.27)
  fx(0,s.x-s.dir*36,s.y-80-s.slope*10,121,75+6*Math.sin(battle.time*34),s.dir,1,s.slope*.27)
 }
 if(player.cast){
  let p=player.cast.time/player.cast.duration,u=Math.sin(p*Math.PI)
  if(player.cast.n===0&&p<.45)fx(3,player.x+player.facing*65,player.y-80,80*u,80*u)
  if(player.cast.chase)fx(1,player.x+player.facing*(player.cast.time<chaseHit?8:81),player.y-player.z-68,135,160,player.facing,u,1.4)
  else if(player.cast.n===1)fx(1,player.x+player.facing*40,player.y-player.z-73,145+u*75,180+u*110,player.facing,u,-.5+p)
  if(player.cast.n===2&&player.cast.time<DASH_WIND){
   const size=player.cast.time/DASH_WIND*75;fx(3,player.x+player.facing*25,player.y-32,size,size,player.facing)
  }else if(player.cast.n===2){
   fx(0,player.x-player.facing*70,player.y-57,300,145,player.facing,.82)
   fx(1,player.x+player.facing*48,player.y-70,116,165,player.facing,u,.55)
  }
  if(player.cast.n===3){
   if(player.cast.time<lotus.wind){
    const charge=player.cast.time/lotus.wind
    fx(3,player.x,player.y-146,116*charge,116*charge,1,.9,charge*3)
    rect(player.x-53,player.y-201,106,6,'#241525');rect(player.x-53,player.y-201,106*charge,6,'#ffc870')
   }else{
   p=(player.cast.time-lotus.wind)/(player.cast.duration-lotus.wind);u=Math.sin(p*Math.PI)
   rect(0,0,1280,720,'rgba(35,5,28,'+(.36*u)+')')
   const r=lotus.rx
   for(let j=-3;j<=3;j++){
    const power=Math.max(0,Math.sin(Math.PI*(p*1.18-Math.abs(j)*.06)))
    const h=power*(350-42*Math.abs(j))
    if(h>1)fx(2,player.x+j*r/3,player.y-h*.45,165,h,j%2?-1:1,power)
   }
   fx(3,player.x,player.y-85,400*u,340*u,1,.8*u,p)
   }
  }
 }
 for(let b of player.bursts){let k=b.life/.24;fx(3,b.x,b.y,180-115*k,180-115*k,1,k)}
 if(!battle.story)burnFX()
 if(battle.noteTime){
  if(['守住市集','左右夾擊','突破包圍','存檔點 · 赤獅關','區域安全 · 向右前進'].includes(battle.notice))label(battle.notice,640,142,22)
  else if(!player.broken)label(battle.notice,clamp(player.x,86,1194),player.y-player.z-167,15,'#ffda85')
 }
 drawPlayerStatuses()
 if(battle.story)chapterHud()
 else if(battle.duel){
  rect(907,60,344,19,'#221227');rect(911,64,336*battle.enemy.hp/(battle.enemy.sentinel?135:battle.enemy.scorpion?75:160),11,'#c57af5')
  label((battle.enemy.sentinel?'沙盾衛士   ':battle.enemy.scorpion?'毒蠍刺客   ':battle.enemy.archer?'弓手山賊   ':'夜巡盜   ')+battle.enemy.hp+(battle.enemy.sentinel?' / 135':battle.enemy.scorpion?' / 75':' / 160'),1249,46,21,'#ffe4ff','right')
 }
 if(battle.round&&battle.campaignRun)return campaignStage.result()
 if(battle.round){rect(0,0,1280,720,'#170e23af');label(battle.round,640,326,55,'#ffd286');label(!battle.story?'Enter  再戰一次':battle.round==='通關'?'赤獅關已解放  ·  Enter 返回練習場':battle.revives?'Enter  本波復活  ×'+battle.revives:'Enter  從存檔點再戰',640,390,23)}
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
$('#settings').onclick=()=>{player.held=[];clearInput();bind=-1;ui();d.showModal()}
$('#done').onclick=()=>d.close()
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
function toggle(){if(battle.round){retry();return}if(battle.paused&&!player.hp){reset();return}battle.paused=!battle.paused;clearInput();player.held=[];$('#pause path').setAttribute('d',battle.paused?'M6 4L19 12 6 20Z':'M8 4v16M16 4v16')}
$('#pause').onclick=toggle
$('#duel').onclick=()=>{
 if(battle.duel){challenge(false,false);return}
 battle.guiding=true;player.held=[];clearInput()
 opponentPortraits()
 $('#opponents').showModal()
}
function challenge(enabled,bow,scorp=false,sentinel=false){
 battle.sentinelChallenge=sentinel
 battle.scorpChallenge=scorp
 battle.duel=enabled;battle.bowChallenge=bow
 $('#duel').textContent=battle.duel?'返回木樁':'挑戰敵人'
 reset()
}
$('#opponents').onclose=()=>battle.guiding=false
$('#cancelEnemy').onclick=()=>$('#opponents').close()
for(const id of ['patrol','bowman','scorpion','sentinel'])$('#'+id).onclick=()=>{
 $('#opponents').close();challenge(true,id==='bowman',id==='scorpion',id==='sentinel')
}
$('#book').onclick=()=>{
 battle.guiding=true;player.held=[];clearInput()
 const key=i=>'<kbd>'+keys[i].replace(/^Key|^Digit|^Arrow/,'')+'</kbd>'
 const front=key(1)+' 或 '+key(3)
 const who=player.hero.name
 $('#guide h2').textContent=who+' · 招式表'
 $('#guide p').textContent='依序按鍵，指令間隔 0.4 秒內。左右方向可替換。'
 const row=(entry,i,sheet)=>{
  const skill=sheet===specials
  const move=skill?entry[0]:null
  let [name,cost,keys,rule,detail]=skill
   ?[move.name,skillCost(move),...entry.slice(1)]
   :entry
  const dmg=skill?skillDamage(move):[player.hero.basic.damage.join('·'),'24','依連段','—','—','—',player.isFreezel||player.isRaika?'24':'28'][i]
  const element=!skill&&i>=3&&i<=5?'—':!skill||player.isRaika&&i===1?'⚔️ 物理':player.isRaika?'⚡ 雷':player.isFreezel?'❄️ 冰':'🔥 火'
  if(skill)rule+=player.isRaika?([0,2,3].includes(i)?' · 觸電':''):player.isFreezel?' · 凍結':rule.includes('燒傷')?'':' · 燒傷'
  return '<section><div><strong>'+name+'</strong><span>'+cost+' MP</span><b aria-label="傷害 '+dmg+'">'+dmg+'</b><small>'+element+'</small></div><div><span class="inputs">'+keys+'</span><em>'+rule+'</em></div><p>'+detail+'</p></section>'
 }
 const cmd=(dir,last)=>[key(6),dir,key(last)].join(' → ')
 const air='衝刺跳 → '+key(4)
 const base=[
 player.isRaika?['五連斬',0,Array(5).fill(key(4)).join(' → '),'全段可防','拔刀、回斬、上挑、低掃、終斬。各造成 5、5、6、6、14 傷害，第五刀命中時水平擊退後倒地。']:['三段連擊',0,[4,4,4].map(key).join(' → '),'第三段防崩','各造成 6、10、18 傷害。'+(player.isFreezel?'掌擊、刺杖、上挑。末段擊飛。':'連續出拳，第三拳擊飛。')],
 ['衝刺重擊',0,'奔跑 → '+key(4),'防崩','造成 24 傷害並擊飛。'],
 ['跳躍攻擊',0,'跳躍 → '+key(4),'依連段判定','可斜向起跳，離地後方向固定，出招保留慣性。'],
 ['滑行',0,'奔跑 → '+key(6),'無敵 0.2 秒','減速滑行，可穿越敵人。'],
 ['衝刺跳',0,'奔跑 → '+key(5),'位移','維持跑速，跳高為一般跳躍的 70%。'],
 ['空中受身',0,'被擊飛 → '+key(5),'受身','在空中恢復控制。']
 ]
 if(player.isRaika||player.isFreezel)base.push([player.isRaika?'空中下劈':'錫杖下劈',0,air,'防崩','下劈時造成 24 傷害並擊飛。'])
 else base.push(['衝刺跳攻',0,air,'防崩','維持跳躍慣性向前俯衝出拳，造成 28 點物理傷害並擊飛。'])
 const specials=player.isRaika||player.isFreezel?[]:[
 [skillById[0],cmd(front,4),'可擋 · 格擋燒傷減半','每發 21 傷害，按住或連點攻擊最多三發。發射前按上下調整方向。'],
 [skillById[1],cmd(key(0),4),'防崩','向前斜躍，造成 32 傷害、燒傷及斜上擊飛。'],
 [chaseSkill,key(6)+' → '+key(4),'防崩','昇龍焰命中後、落地前可追擊一次，造成 20 傷害並燒傷。'],
 [skillById[2],cmd(front,5),'可擋 · 格擋燒傷減半','蓄力 0.2 秒後持續衝刺，每次命中 25 傷害。每 0.2 秒消耗 2 MP，按跳躍或防禦中斷。'],
 [skillById[11],cmd(key(2),4),'末拳防崩・燒傷','向前踏步打出五記可格擋的快拳，最後以火焰重拳水平擊飛敵人。連打期間受擊會中斷。'],
 [skillById[3],cmd(key(5),4),'無視防禦','地面蓄力 0.75 秒，造成 78 範圍傷害、燒傷與擊飛。'],
 ]
 if(player.isRaika)specials.unshift([skillById[8],cmd(front,4),'可防，仍穿越','蓄力 0.18 秒後穿越敵人。收刀造成 24 傷害與 4 秒觸電，格擋成功可免疫兩者。'])
 if(player.isRaika)specials.splice(1,0,[skillById[9],cmd(key(2),4),'防崩・無屬性','閉眼納刀 1.5 秒，受非彈道攻擊時穿梭反擊。消失 0.2 秒後範圍雙斬，每刀 22 傷害，第二刀命中擊倒。彈道可命中並中斷架勢。'])
 if(player.isRaika)specials.push(
 [skillById[13],cmd(key(0),4),'防崩','蓄勢 0.15 秒，向前方 60° 扇形上挑並躍起。即使揮空也能起跳，按住防禦再按攻擊可接落霞。'],
 [skillById[14],'空中 '+key(6)+' → '+key(4),'俯衝可防 · 落地防崩','空中停留 0.12 秒後斜向下斬，將空中敵人帶向地面。落地震波以身前為中心擊倒敵人，每次滯空限用一次。'])
 if(player.isRaika)specials.push([skillById[10],cmd(key(5),4),'無視防禦 · 觸電增傷','蓄力 0.65 秒，重擊可打斷。拔刀鎖定周圍敵人，於 1.15 秒歸鞘時造成 45 傷害並斜上擊飛。若目標仍在觸電，追加 45 傷害並保留觸電。'])
 if(player.isFreezel)specials.unshift(
 [skillById[4],cmd(key(0),5),'無視防禦','造成 26 範圍傷害並凍結。護身寒風持續 3 秒，第一名進入者受到 2 傷害並凍結，可格擋。'],
 [skillById[5],cmd(front,4),'可格擋','首名敵人受到 12 傷害並凍結。出掌前按上下調整彈道。'],
 [skillById[6],cmd(key(2),4),'防崩','造成 20 範圍傷害並凍結。破冰時改為 36 傷害、斜上擊飛，每次施放僅返還一次 '+skillById[6].refund+' MP。'],
 [skillById[7],cmd(front,5),'可格擋','穿越三個身位，無敵 0.25 秒。按跳後 0.14 秒內按反方向，改為面朝原方向後撤。分身持續 2 秒，受擊爆裂造成 12 傷害並凍結。'],
 [skillById[12],cmd(key(5),4),'末段防崩','蓄力 0.6 秒後吸引周圍敵人 1.5 秒，格擋仍會被拉近。每 0.3 秒命中一次，未擋住的每段都會刷新凍結。末段每擊中一名未格擋敵人回復 5 MP，上限 20 MP。施法時無法移動，重擊可中斷。'])
 $('#moves').innerHTML='<h3>專屬動作</h3>'+specials.map(row).join('')+(player.isFreezel?'<p>凍結持續 1.75 秒。凝霜俱寂可刷新凍結，其他攻擊會破冰。</p>':'')+'<details><summary>基礎操作</summary>'+base.map(row).join('')+'</details>'
 $('#guide').showModal();$('#guide').scrollTop=0
}
$('#guide').onclose=()=>battle.guiding=false
$('#back').onclick=()=>$('#guide').close()
globalThis.onblur=()=>{player.held=[];if(!homeOpen&&!battle.paused&&!d.open&&!battle.guiding&&!battle.round)toggle()}

function skillDamage(move){
 const {damage,hits,finisher,perShot,wardDamage,shatter,charged,shockwave}=move
 if(perShot)return damage+'／發'
 if(wardDamage)return damage+' + '+wardDamage
 if(shatter||charged)return damage+' / '+(shatter||charged)
 if(shockwave)return damage+' ＋ '+shockwave
 if(hits)return damage+' × '+hits+(finisher?' ＋ '+finisher:'')
 return damage
}

function skillCost(move){
 if(move.onTrigger)return '觸發才扣 '+move.cost
 if(move.perShot)return move.cost+'／發'
 if(move.drain)return move.cost+' ＋ 每秒 '+move.drain/move.interval
 return move.cost
}

function reset(){
 resetCombatState(battle,player)
 $('#swap').hidden=battle.duel
 if(battle.paused)toggle()
}
reset();$('#reset').onclick=()=>{if(battle.campaignRun){if(battle.paused)toggle();return campaignStage.start()}if(battle.story){battle.revives=2;beginWave(checkpoint())}else reset()}
function strike(){
 player.rush=!!(player.run&&player.held[player.run]&&!player.z)
 if(player.rush){player.facing=player.run===3?1:-1;player.run=0}
 const basic=player.hero.basic
 player.step=player.rush?0:player.life>0?player.step%basic.damage.length+1:1
 player.atk=player.rush?basic.rushDuration:!player.z&&player.step<basic.damage.length?basic.chainDuration:.29
 player.queued=Math.max(0,player.queued-1)}
globalThis.onkeydown=e=>{
 let i=keys.indexOf(e.code)
 if(d.open){
 if(bind>=0){e.preventDefault();if(e.code!='Escape'&&e.code!='F2'&&e.code!='F6'&&e.code!='F7'&&e.code!='F8'&&e.code!='F9'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){if(i>=0)keys[i]=keys[bind];keys[bind]=e.code;bind=-1;ui()}else if(e.code=='Escape'){bind=-1;ui()}}
 return}
 if(homeOpen||transitioning)return
 if(i>=0||e.code=='F2'||e.code==='F6')e.preventDefault()
 if(e.repeat)return
 if(battle.guiding&&$('#opponents').open)return
 if(battle.guiding){if($('#sheets').open)return;if(e.code==='Escape')($('#chapter').open?$('#chapter'):$('#guide')).close();return}
 if(battle.round){if(e.code==='Enter'){e.preventDefault();retry()};return}
 if(e.code=='Escape')toggle()
 if(e.code=='F2'){battle.debug=!battle.debug;battle.skillZones.clear()}
 if(e.code==='F6'){if(!battle.duel){battle.unlimited=!battle.unlimited;message(freeMP()?'無限 MP 開啟':'無限 MP 關閉')}return}
 if(e.code==='F9'&&!battle.duel){e.preventDefault();if(!battle.paused&&!player.iceTime&&!player.charge.lock)electrify();return}
 if(e.code==='F8'&&!battle.duel){e.preventDefault();if(!battle.paused){if(player.isRaika)practiceShot();else battle.counterReady=!battle.counterReady};return}
 if(e.code==='F7'){e.preventDefault();previewIce();return}
 if(battle.paused||player.charge.lock||controlled()||player.broken||i<0)return
 player.held[i]=true
 if(player.brake||startBrake(i))return
 if(!player.z&&!player.velocityZ&&!player.held[6]&&!player.prefix&&!player.cast&&(i==1||i==3)){if(player.last==i&&performance.now()-player.tap<285)player.run=i;player.last=i;player.tap=performance.now()}
 if(actionKey(i)||command(i))return
 if(i==5&&!player.z&&!player.velocityZ&&!player.atk){player.airDepth=depthInput()*170;player.airSpeed=(Number(!!player.held[3])-Number(!!player.held[1]))*235;if(player.airSpeed)player.facing=Math.sign(player.airSpeed);player.velocityZ=650}
 if(i==4){if(player.atk)player.queued=Math.min(2,Number(player.queued)+1);else strike()}
}
globalThis.onkeyup=e=>{let i=keys.indexOf(e.code);player.held[i]=false;if(player.run&&i===player.run){player.lastRun=player.run;player.releaseTime=.075;player.run=0}}
const dec=(n,t)=>Math.max(0,n-t)
let prev=0,fps=60
function update(dt){
 if(battle.duel)for(const e of battle.story?battle.foes:[battle.enemy])if(e.fade)e.fade=dec(e.fade,dt)
 if(battle.round||battle.guiding)return
 if(battle.campaignRun)campaignStage.time(dt)
 poisonTick(dt);if(battle.round)return
 chargeTick(player.charge,dt)
 battle.chips=battle.chips.filter(f=>(f.age+=dt)<f.duration)
 controlTick(dt)
 player.dashBrake=dec(player.dashBrake,dt)
 player.flipTime=dec(player.flipTime,dt);player.landingTime=dec(player.landingTime,dt)
 if(battle.debug){
  battle.zoneClock+=dt
  for(const [key,q] of battle.skillZones)if(battle.zoneClock-q.at>=.12)battle.skillZones.delete(key)
 }
 status(dt);frostTick(dt);if(battle.story)chapterTick(dt);if(battle.round)return;player.air=dec(player.air,dt);battle.noteTime=dec(battle.noteTime,dt)
 if(battle.freeze){actionById.get(player.cast?.n)?.hitStop?.(player.cast,dt);battle.freeze=dec(battle.freeze,dt);return}
 player.releaseTime=dec(player.releaseTime,dt);if(!controlled())advanceInput(dt);battle.time+=dt;player.life=dec(player.life,dt);if(!player.life)player.combo=player.damage=0
 battle.shake=dec(battle.shake,dt);player.stun=dec(player.stun,dt);if(!freeMP()&&!actionById.get(player.cast?.n)?.blocksRegen)player.mp=Math.min(100,player.mp+dt*(player.hp<player.maxHP*.4?4:2))
 player.breath+=dt*5*(player.hp<player.maxHP*.4?1.5:1)
 player.guard=!controlled()&&!player.charge.lock&&!player.brake&&!player.slide&&!player.dashAirAttack&&!player.broken&&!player.down&&!player.cast&&player.held[6]&&!player.z&&!player.stun&&!player.atk
 let dx=(player.held[3]?1:0)-(player.held[1]?1:0),dy=(player.held[2]?1:0)-(player.held[0]?1:0)
 player.moving=!controlled()&&!player.charge.lock&&!player.brake&&!player.slide&&!player.dashAirAttack&&!player.dashJump&&!player.airSpeed&&!player.velocityZ&&!player.broken&&!player.down&&!player.cast&&(dx||dy)&&!player.guard&&!player.atk&&!player.stun
 if(player.atk||player.cast||player.z||player.velocityZ||player.slide||player.stun||player.broken||player.down||player.brake||player.falling)player.dashBrake=0
 player.gait=player.moving&&!player.z?(player.gait+dt*(player.run?9:6))%2:0
 const beforeTravel=player.x
 if(player.moving){if(dx)player.facing=dx;player.x+=dx*dt*(player.run?470:235);player.y=clamp(player.y+dy*dt*170,464,680)}
 const travel=dt
 aerialTick(dt,travel)
 if(player.z>0&&!player.falling&&player.z+(player.velocityZ-travel*1700)*travel<=0)player.landingTime=.09
 if(!actionById.get(player.cast?.n)?.motion?.(player.cast,dt)){
  player.velocityZ-=travel*1700;player.z=Math.max(0,player.z+player.velocityZ*travel)
 }
 if(!player.z){player.spentDive=false;player.rising=null;player.velocityZ=player.airDepth=player.airSpeed=0;player.dashJump=false;if(player.falling){player.falling=false;player.air=player.stun=0;player.down=.66;player.protection=.88;clearInput()}}
 magic(dt)
 if(player.atk){
 let before=player.atk;player.atk=dec(player.atk,dt)
 const basic=player.hero.basic,advance=player.rush&&basic.advance
 if(advance){
  player.x+=player.facing*(advance(player.atk)-advance(before))
 }else if(player.rush&&before>.20)player.x+=player.facing*245*Math.min(dt,before-.20)
 if(before>.20&&player.atk<=.20){
 if(!advance&&!player.z)player.x+=player.facing*16
 const hit=attackBox()
 if(player.z+hit.bottom<180){
  const contact=player.rush?smashArea:tapColumns
  contact((d,l)=>d>=0&&d<hit.reach+40&&l<hit.depth+24)
 }
 const targets=battle.story?battle.foes.filter(e=>e.hp&&!e.protect&&!e.down).sort((a,b)=>(a.x-b.x)*player.facing||Math.abs(a.y-player.y)-Math.abs(b.y-player.y)):[battle.enemy]
 const strikeTarget=()=>{if(covered(player.x,player.y,battle.targetX,battle.targetY))return false
 if((battle.targetX-player.x)*player.facing>=0&&(battle.targetX-player.x)*player.facing<hit.reach+foeBox(battle.enemy).half&&Math.abs(player.y-battle.targetY)<hit.depth+foeBox(battle.enemy).depth&&player.z+hit.bottom<foeBox(battle.enemy).height+battle.enemy.height&&player.z+hit.bottom+(hit.height||60)>battle.enemy.height){
 if(player.rush)land(24,145,420,player.facing,6,false,'break',210)
 else{
  const end=player.step===basic.damage.length?basic.finish:null
  land(basic.damage[player.step-1],end?.push??9,end?.lift,player.facing,basic.refund,false,end?.rule,end?.flight)
 }
 return true
 }}
 for(const target of targets)if(battle.story?focusFoe(target,strikeTarget):strikeTarget())break
 }
 if(!player.atk){player.rush=false;if(player.queued)strike()}
 }
 if(battle.columns.length&&!phasing()&&!thunderMoving()){
  ;[player.x,player.y]=resolveColumn(player.x,player.y,player.x,player.y,body)
 }
 if(battle.story)chapterAI(dt)
 else if(battle.duel&&battle.enemy.hp)bot(dt)
 if(player.mirror?.hit)burstMirror()
 const gap=body.half+foeBox(battle.enemy).half
 if(!phasing()&&!returnIntangible()&&!thunderMoving()&&!player.slide&&!battle.story&&(!battle.duel||battle.enemy.hp)&&Math.abs(player.y-battle.targetY)<body.depth+foeBox(battle.enemy).depth&&Math.abs(battle.targetX-player.x)<gap&&player.z<48&&battle.enemy.height<48)player.x=battle.targetX+Math.sign(player.x-battle.targetX||1)*gap
 if(battle.campaignRun)campaignStage.follow(dt,player.x-beforeTravel)
 if(battle.columns.length&&!phasing()&&!thunderMoving()){
  ;[player.x,player.y]=resolveColumn(player.x,player.y,player.x,player.y,body)
 }
 player.x=clamp(player.x,66,1214)
 battle.particles=battle.particles.filter(p=>(p.l-=dt)>0);for(let p of battle.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt}
}

// Two side arcs and an intermittent spark. Each travels only a short sector.
function electricArcs(dummy){
 const boss=dummy&&battle.enemy.boss,h=boss?198:144,r=boss?49:35,frame=Math.floor(battle.time*21)
 c.save();c.translate(dummy?battle.targetX:player.x,dummy?battle.targetY-battle.enemy.height:player.y-player.z)
 c.lineJoin='round';c.lineCap='round'
 const count=Math.sin(battle.time*7)>.1?3:2
 for(let j=0;j<count;j++){
  const side=j===1?-1:1
  const center=[.68,.41,.19][j]+.06*Math.sin(battle.time*5+2*j)
  const angle=(j===2?1.2:.45)+.4*Math.sin(battle.time*4+j)
  c.beginPath()
  for(let k=0;k<=8;k++){
   const u=k/8-.5,theta=angle+u*1.15
   const jitter=Math.sin(k*41+j*17+frame*7)*Math.sin(k*Math.PI/8)
   const px=side*((r+5*jitter)*Math.cos(theta)+5)
   const py=-h*center+h*u*(j===2?.12:.23)+6*Math.sin(theta)+3*jitter
   if(k)c.lineTo(px,py);else c.moveTo(px,py)
  }
  c.shadowColor='#9853ff';c.shadowBlur=5;c.strokeStyle='#8535db';c.lineWidth=3.5;c.stroke()
  c.shadowBlur=0;c.strokeStyle='#f6eaff';c.lineWidth=1.35;c.stroke()
 }
 c.restore()
}
function drawCharge(dummy,opacity=1){
 const q=dummy?battle.enemy:player.charge
 if(dummy&&battle.enemy.nefra)return false
 if(!q.lock&&!q.pulses&&!q.zapTime)return false
 if(dummy?(!battle.duel||!battle.enemy.hp||battle.enemy.down||battle.enemy.iceTime):(!player.hp||player.down||player.iceTime))return false
 const id=dummy?(battle.enemy.boss?3:2):(player.isFreezel?0:1)
 const pose=q.zapTime||q.lock&&!(dummy?battle.enemy.height||battle.enemy.broken:player.falling||player.broken)
 if(!pose){
  drawActor(dummy,opacity);electricArcs(dummy)
  return true
 }
 c.save();c.translate(dummy?battle.targetX:player.x,dummy?battle.targetY-battle.enemy.height:player.y-player.z)
 const height=id===3?220:172
 if(pose){
  c.save();c.scale(dummy?battle.enemy.face:player.facing,1)
  if(opacity<1)c.globalAlpha=opacity
  if(dummy&&battle.enemy.sentinel)sentinelSprite(c,q.zapTime?26:27)
  else if(dummy&&battle.enemy.scorpion)scorpSprite(c,q.zapTime?26:27)
  else if(dummy&&battle.enemy.archer)bowSprite(c,q.zapTime?21:20)
  else if(!dummy&&player.isRaika)raiSprite(c,q.zapTime?33:32)
  else sprite(c,(q.zapTime?61:57)+id)
  c.restore()
 }
 if(q.lock&&!q.zapTime)label('麻痺',0,-height-8,15,'#ffdf74')
 c.restore()
 return true
}

function frostFX(){
 paintChips()
 if(player.mirrorBurst)mirrorBlast(c,player.mirrorBurst.x,player.mirrorBurst.y,1-player.mirrorBurst.life/.34)
 for(const b of player.blooms)iceLotus(c,b.x,b.y,b.dir,b.time)
 c.save();c.translate(player.x,player.y-player.z)
 if(player.ward)snow(c,battle.time,76,.76)
 if(player.cast?.n===4){
  const p=player.cast.time/skillById[4].duration
  snow(c,player.cast.time,55+95*Math.min(1,p*2),Math.sin(Math.PI*p))
 }
 c.restore()
}

// Age is advanced by the simulation. Rendering only samples the trajectory.
const chipColors={
 ice:['#92eaff','#edffff','#48bddd'],
 stone:['#777782','#b6b5bc','#51515d'],
 sandstone:['#bc7537','#ffc676','#895027']
}
function scatter(kind,x,y,soft=false,dir=0){
 const pillar=kind==='sandstone',n=pillar?40:soft?10:20
 for(let i=0;i<n;i++){
  const a=i*2.4,speed=(soft?50:160)+i%5*13
  const color=pillar&&i%20>=17?(i%20===19?'#ffcc54':'#253873'):chipColors[kind][i%3]
  battle.chips.push({seed:i,floor:y,x,y:y-12-(i*29%(pillar?166:120)),kind,color,
   vx:Math.cos(a)*speed+dir*70,vy:Math.sin(a)*speed-55,
   r:(pillar?5:3)+i%5,age:0,duration:pillar?.65:kind==='ice'?.35:.4})
 }
}
function paintChips(){
 for(const f of battle.chips){
  const t=f.age,p=t/f.duration,r=f.r
  if(f.kind!=='ice'){paintRock(f,t,p);continue}
  c.save();c.translate(f.x+f.vx*t,f.y+f.vy*t+440*t*t)
  c.globalAlpha=1-p*p;c.rotate(t*8+r);c.fillStyle=f.color
  c.beginPath();c.moveTo(-r,-r*.5);c.lineTo(r,-r)
  if(f.kind!=='ice')c.lineTo(r*.75,r*.6)
  c.lineTo(-r*.4,r);c.fill()
  c.globalAlpha=.14*(1-p);c.fillRect(-2*r,-2*r,4*r,4*r)
  c.restore()
 }
}
function paintRock(f,t,p){
 const i=f.seed,r=f.r*(i%3===0?1.42:.83),sand=f.kind==='sandstone'
 const x=f.x+f.vx*t,y=Math.min(f.floor+(i%5-2)*3,f.y+f.vy*t+600*t*t)
 const [mid,light,dark]=chipColors[f.kind]
 c.save();c.globalAlpha=1-p*p
 if(i%3===0)nefraHalo(x,y,2*r+34*p,r+24*p,sand?'#eec28194':'#c1c1cb87')
 c.translate(x,y);c.rotate(i*2.4+t*(i%2?7:-10))
 c.scale(r,r*(.64+i%4*.16))
 function facet(color,...xy){
  c.fillStyle=color;c.beginPath();c.moveTo(xy[0],xy[1])
  for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1])
  c.closePath();c.fill()
 }
 facet(sand?'#492843':'#303040',-1,-.5,-.2,-1,1,-.4,.68,.72,-.42,1,-1,.4)
 facet(i%20>=17&&sand?f.color:mid,-.86,-.43,-.12,-.83,.87,-.35,.53,.56,-.4,.84,-.86,.32)
 facet(light,-.86,-.43,-.12,-.83,.87,-.35,-.13,-.07)
 facet(dark,-.13,-.07,.87,-.35,.53,.56,-.4,.84)
 facet(sand?'#fff2ae':'#e5e4ee',-.86,-.43,-.12,-.83,.29,-.62,-.18,-.56)
 c.restore()
}

function label(s,x,y,size,color='#fff2d5',align='center'){
 c.font='900 '+size+'px monospace';c.textAlign=align;c.lineWidth=5;c.strokeStyle='#211226';c.strokeText(s,x,y);c.fillStyle=color;c.fillText(s,x,y)
}
function blockOffset(age){
 const phase=age/BLOCK_TIME
 return phase>=0&&phase<1?Math.round(2.5*(1-phase)*Math.cos(phase*4*Math.PI)):0
}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
const rearArt=new Image()
const rearURL='back-hit-039.png'
let retryAt=0,retries=0
rearArt.onerror=()=>{retryAt=performance.now()+Math.min(8000,500*2**retries)}
rearArt.src=rearURL
function drawRear(dummy,pose,dir){
 const row=dummy?(battle.enemy.boss?2:1):0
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
function actor(dummy){
 if(!dummy&&returnHidden(player.cast))return
 if(!dummy&&player.cast?.n===9)returnFX(c,player.x,player.y,player.cast)
 if(!dummy){
  if(player.cast?.n===8)thunderFX(raiSprite,c,player.x,player.y,player.cast.dir,player.cast.time,Math.abs(player.x-player.cast.origin))
  if(player.melt)drawMelt(c,player.melt)
  if(player.mirror)drawMirror(c,player.mirror.x,player.mirror.y,player.mirror.dir)
  if(phasing())mist(c,player.cast.origin,player.x,player.y,player.cast.time)
 }
 const protectedBody=dummy?battle.duel&&battle.enemy.hp>0&&battle.enemy.protect>0:player.hp>0&&playerInvulnerable()
 const proneTime=dummy?battle.enemy.down:player.down
 const risingPose=proneTime<.21&&(dummy?battle.enemy.archer||(!battle.enemy.boss&&!battle.enemy.rearFace):player.isFreezel||player.isRaika||!player.rearFace)
 const opacity=protectedBody&&(!proneTime||risingPose) ? .73 : 1
 if(!dummy&&player.charge.petrified){
  c.save();c.translate(player.x,player.y-player.z);c.scale(player.facing,1)
  if(player.isRaika)raiSprite(c,34);else sprite(c,player.isFreezel?53:54)
  c.restore()
 }else if(!dummy&&player.venom&&!player.iceTime){
  c.save();c.shadowBlur=16+6*Math.sin(battle.time*4);c.shadowColor='#a421ff'
  if(!drawCharge(false,opacity))drawActor(false,opacity)
  c.restore();poisonFX()
 }else if(!drawCharge(dummy,opacity))drawActor(dummy,opacity)
 if(!dummy&&(player.cast?.n===13||player.cast?.n===14))moonFX(c,player.x,player.y-player.z,player.facing,player.cast)
 if(dummy&&battle.enemy.silenceFlash)label('−'+battle.enemy.silenceDamage,battle.targetX,battle.targetY-(battle.enemy.boss?248:202)+battle.enemy.silenceFlash*65,17,'#ffdd92')
 if(!battle.debug||(!dummy&&returnIntangible())||!(dummy?battle.enemy.hp:player.hp))return
 c.save()
 c.translate(dummy?battle.targetX:player.x,dummy?battle.targetY:player.y)
 c.strokeStyle='#60ffff';c.lineWidth=2
 const box=dummy?foeBox(battle.enemy):body
 const elevation=dummy?battle.enemy.height:player.z
 c.strokeRect(-box.half,-box.height-elevation,box.half*2,box.height)
 c.save()
 c.strokeStyle='#ffef86';c.lineWidth=1.5;c.setLineDash([5,4])
 c.beginPath();c.moveTo(0,-elevation-box.height-28);c.lineTo(0,-elevation);c.stroke()
 c.fillStyle='#ffef86';c.fillRect(-3,-elevation-3,6,6);c.restore()
 c.strokeStyle='#ffad53'
 if(!dummy&&player.atk){
  const hit=attackBox()
  c.strokeRect(0,-hit.bottom-(hit.height||60)-player.z,player.facing*hit.reach,hit.height||60)
 }
 if(!dummy&&player.dashAirAttack&&player.dashAirAttack<=AIR_HIT)c.strokeRect(-18*player.facing,-108-player.z,123*player.facing,108+player.z)
 c.restore()
}
function drawActor(dummy,opacity=1){
 const fading=dummy&&battle.duel&&!battle.enemy.hp&&!battle.enemy.boss
 if(fading&&!battle.enemy.fade)return
 let X=dummy?battle.targetX:player.x,Y=dummy?battle.targetY:player.y
 c.save();if(fading)c.globalAlpha=battle.enemy.fade/FADE_TIME;c.translate(X,Y);c.fillStyle='#150e24a8';c.beginPath();c.ellipse(0,0,59,10,0,0,7);c.fill()
 if(opacity<1)c.globalAlpha=opacity
 const block=dummy?battle.enemy.blockTime:player.blockTime
 if(block&&(dummy?battle.enemy.guard:player.guard)){
  c.translate(blockOffset(BLOCK_TIME-block),0)
 }
 if(dummy&&battle.enemy.nefra){drawQueen(battle.enemy);c.restore();return}
 if(dummy&&battle.enemy.sentinel){drawSentinel(battle.enemy);c.restore();return}
 if(dummy&&battle.enemy.scorpion){drawScorp(battle.enemy);c.restore();return}
 if(dummy&&battle.enemy.archer){drawArcher(battle.enemy);c.restore();return}
 if(dummy&&battle.duel&&battle.enemy.hp&&battle.enemy.iceTime){c.translate(0,-battle.enemy.height);c.scale(battle.enemy.face,1);sprite(c,(battle.enemy.boss?34:33)+(battle.enemy.iceTime>ICE_STILL?0:4));c.restore();return}
 if(!dummy&&(player.isRaika||player.isFreezel||player.iceTime)){
  const pose=player.iceTime?(player.isFreezel?31:32)+(player.iceTime>ICE_STILL?0:4):fighterFrame(player)
  c.translate(0,-player.z);c.scale((player.stun||player.down||player.falling||!player.hp)&&player.rearFace||player.facing,1)
  if(player.isRaika&&player.cast?.n===9&&!player.iceTime)drawReturn(c,player.cast)
  else if(player.isRaika)raiSprite(c,player.iceTime?(player.iceTime>ICE_STILL?36:37):pose===39?31:pose)
  else sprite(c,pose,player.iceTime?1:1.07)
  if(pose===102)silenceFX(c,0,0,player.cast.time,1,true)
  if(player.broken){c.save();c.scale(player.facing,1);label('防崩',0,-173,15,'#ffb545');c.restore()}
  c.restore()
  if(!battle.noteTime&&player.hp&&!player.down&&!player.broken)label('P1',player.x,player.y-player.z-185,17,'#adebff')
  return
 }
 const rear=dummy?battle.enemy.rearFace:player.rearFace
 const prone=dummy?battle.enemy.down:player.down
 if(rear){
  const high=dummy?battle.enemy.height:player.z
  const dead=!(dummy?battle.enemy.hp:player.hp)
  const flying=dummy?high>0:player.falling&&high>0
  const pose=dead||prone?2:flying?1:(dummy?battle.shake:player.stun)?0:-1
  if(pose>=0){
   if(pose!==2)c.translate(0,-high)
   drawRear(dummy,pose,rear);c.restore();return
  }
 }
 if(dummy&&battle.enemy.boss&&(prone||!battle.enemy.hp)){
  c.scale(battle.enemy.face,1)
  if(captainKO.naturalWidth)c.drawImage(captainKO,-123,-105,246,124)
  else drawRear(true,2,1)
  c.restore();return
 }
 if(prone||!(dummy?battle.enemy.hp:player.hp)){
  let up=prone>0&&prone<.21&&!!(dummy?battle.enemy.hp:player.hp)
  c.scale(dummy?battle.enemy.face:player.facing,1)
  if(fallArt.naturalWidth){
   const w=fallArt.naturalWidth/2,h=fallArt.naturalHeight/2
   drawFighterSprite(c,'EMBER',fallArt,up?w:0,dummy?h:0,w,h,!dummy&&up?-99:-88,up?(dummy?-151:-148):-139,176,176)
  }
  c.restore();return
 }
 if(dummy&&battle.enemy.boss){if(battle.enemy.height){c.translate(0,-battle.enemy.height);c.rotate(battle.enemy.face*.42)}drawCaptain();c.restore();return}
 const brakeFrame=player.brake||player.dashBrake
 if(!dummy&&brakeFrame&&!player.atk&&!player.cast&&!player.velocityZ&&brakes.naturalWidth){
  const w=brakes.naturalWidth/2,h=brakes.naturalHeight/2
  c.scale(player.dashBrake?player.dashBrakeFace:player.facing,1)
  drawFighterSprite(c,'EMBER',brakes,brakeFrame>BRAKE/2?0:w,0,w,h,brakeFrame>BRAKE/2?-85:-92,-151,170,170)
  for(let j=0;j<6;j++)rect(15-j*10-(BRAKE-brakeFrame)*140,-4-j%3*4,6,3,'#f5ce9f99')
  c.restore();return
 }
 if(!dummy&&(player.slide||player.dashAirAttack||player.dashJump)&&actionArt.naturalWidth){
  const i=player.slide?0:player.dashAirAttack?2:1,w=actionArt.naturalWidth/2,h=actionArt.naturalHeight/2
  c.translate(0,-player.z);c.scale(player.facing,1)
  if(!player.slide&&jumpArt.naturalWidth)emberSprite(c,player.dashAirAttack?(player.dashAirAttack<=AIR_HIT?19:18):17)
  else drawFighterSprite(c,'EMBER',actionArt,i%2*w,i>1?h:0,w,h,[-86,-88,-86,-89][i],[-145,-140,-149,-153][i],180,180)
  c.restore();return
 }
 const airborne=dummy?!battle.enemy.leap&&battle.enemy.height>0:player.falling&&player.z>0
 const recoil=dummy?battle.duel&&battle.shake:player.stun
 if(hurtArt.naturalWidth&&(airborne||recoil)){
  c.translate(0,-(dummy?battle.enemy.height:player.z));c.scale(dummy?battle.enemy.face:player.facing,1)
  drawHurt(dummy,airborne?1:0);c.restore();return
 }
 if(dummy&&battle.enemy.heavy&&(battle.enemy.wind||battle.enemy.swing)&&!battle.enemy.broken&&clubArt.naturalWidth){
  c.scale(battle.enemy.face,1)
  const w=clubArt.naturalWidth/2,h=clubArt.naturalHeight
  c.drawImage(clubArt,battle.enemy.wind?0:w,0,w,h,battle.enemy.wind?-95:-58,-178,192,192)
  c.restore();return
 }
 const lock=dummy?battle.enemy.broken:player.broken
 const heavy=dummy?battle.enemy.heavy&&battle.enemy.swing:player.rush&&player.atk
 if((lock||heavy)&&impactArt.naturalWidth){
  const w=impactArt.naturalWidth/2,h=impactArt.naturalHeight/2
  if(lock){label('防崩',0,-174,15,'#ffb545');rect(-36,-167,72*lock/BREAK_TIME,4,'#ffb545')}
  c.scale(dummy?battle.enemy.face:player.facing,1)
  if(!dummy&&heavy&&!lock){
   emberSprite(c,heavyFrame(player.atk))
   c.restore();return
  }
  if(lock&&lock<=BREAK_TIME/2&&hurtArt.naturalWidth)drawHurt(dummy,2)
  else drawFighterSprite(c,'EMBER',impactArt,lock?0:w,dummy?h:0,w,h,-88,dummy?-164:-153,176,176)
  c.restore();return
 }
 if(!dummy&&!player.cast&&emberMotion.naturalWidth&&emberBasic.naturalWidth){
  let pose=-1
  if(player.flipTime&&player.z)pose=4
  else if(player.atk&&player.z)pose=7
  else if(player.atk&&player.atk<=.23&&player.atk>.07&&player.step>1)pose=player.step===2?10:11
  else if(!player.atk&&!player.z){
   if(player.guard)pose=8
   else if(player.landingTime)pose=5
   else if(!player.moving)pose=player.hp<player.maxHP*.4?6:9
  }
  if(pose>=0){
   c.translate(0,-player.z);c.scale(player.facing,1)
   if(pose===9||pose===6)c.scale(1,1+Math.sin(player.breath)*(pose===6?.024:.012))
   if(pose===4)c.rotate((.095-player.flipTime)*7)
   emberSprite(c,pose);c.restore()
   if(!battle.noteTime&&player.hp&&!player.down&&!player.broken){label('P1',player.x,player.y-player.z-166,18,'#ffcf65');label('▼',player.x,player.y-player.z-151,13,'#ffbd43')}
   return
  }
 }
 let id=dummy?8:player.stun?2:player.atk>.23?2:player.atk>.07?(player.step==3?5:3):player.guard?2:player.z?7:0
 if(dummy&&battle.duel){drawBot();c.restore();return}
 if(!dummy&&player.cast)id=[3,5,1,2][player.cast.n]
 if(dummy){if(battle.shake)c.rotate(Math.sin(battle.shake*32)*.16)}
 else{c.translate(0,-player.z);c.scale(player.facing,1);if(!player.cast&&(!player.moving||player.atk||player.z))c.translate(id===0?-5:id===2?-3:id===7?-5:0,0);if(!player.cast&&((id===0&&!player.moving)||id===2||id===3||id===5))c.scale(.84,1);if(player.stun)c.rotate(-.25);if(!player.moving&&!player.atk&&!player.cast&&!player.z&&!player.guard&&!player.stun)c.scale(1,1+.018*Math.sin(player.breath))}
 if(!dummy&&player.cast&&drawCast(player.cast)){/* Skill pose replaces locomotion. */}
 else if(!dummy&&!id&&player.moving&&!player.atk&&stride.naturalWidth){
  const i=strideIndex(player), size=161
  drawFighterSprite(c,'EMBER',stride,(i%2)*627,Math.floor(i/2)*627,627,627,[-85,-82,-81,-85][i],[-148,-148,-141,-148][i],size,size)
 }else if(a.naturalWidth)drawFighterSprite(c,'EMBER',a,id%3*418+5,Math.floor(id/3)*418+5,408,408,-82,-148,164,164)
 c.restore()

 if(!dummy&&!battle.noteTime){label('P1',player.x,player.y-player.z-166,18,'#ffcf65');label('▼',player.x,player.y-player.z-151,13,'#ffbd43')}
}
function fistWind(){
 const t=(.265-player.atk)/.26
 if(t<0||t>1)return
 const kick=!player.isRaika&&player.z,up=!kick&&player.step===3,reach=attackBox().reach
 c.save();c.translate(player.x,player.y-player.z);c.scale(player.facing,1)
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
   rect(-dx-len,lift,len,2,player.isRaika?'#f9f6ff':kick&&player.isFreezel?'#e2fbff':'#ffe3a2')
   if(dx<27)rect(-dx-len,lift+2,len,1,player.isRaika?'#c596ff':kick&&player.isFreezel?'#62d2ff':'#ff993e')
  }
  rect(-42+Math.round(t*12),5,15,1,'#fff4ce')
  c.restore()
 }
 c.restore()
}

function lightning(){
 if(battle.campaignRun)return campaignStage.scenery()
 if(battle.story&&battle.wave===3)return
 const phase=battle.time%3.8
 const intensity=.22+.12*Math.cos(battle.time*6)+(phase<.45?Math.pow(Math.cos(phase*20),4)*.64:0)
 const path=[[846,0],[872,12],[904,16],[932,41],[990,65],[989,74],[1017,95],[1033,104],[1106,98]]
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=intensity;c.shadowColor='#27ecff';c.shadowBlur=14
 c.strokeStyle='#62ecff';c.lineWidth=3;c.beginPath()
 for(let j=0;j<path.length;j++){
  const [X,Y]=path[j]
  if(j){const [px,py]=path[j-1];for(let k=1;k<7;k++)c.lineTo(px+(X-px)*k/7,py+(Y-py)*k/7+4*Math.sin(k*31+j*12+Math.floor(battle.time*19)))}
  c.lineTo(X,Y)
 }
 c.stroke()
 if(phase<.45){c.lineWidth=1.5;c.beginPath();c.moveTo(933,41);c.lineTo(918,48);c.lineTo(923,54);c.lineTo(891,65);c.moveTo(990,65);c.lineTo(987,51);c.lineTo(999,42);c.lineTo(994,32);c.stroke()}
 c.restore()
}

function drawClashes(){
 for(const p of battle.clashes){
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

// Rendering may temporarily select an actor, but must never commit its coordinates.
function withVisibleFoe(target,paint){
 const previous=[battle.enemy,battle.targetX,battle.targetY,battle.shake]
 battle.enemy=target;battle.targetX=target.x;battle.targetY=target.y;battle.shake=target.shake
 try{paint()}finally{[battle.enemy,battle.targetX,battle.targetY,battle.shake]=previous}
}
function chapterDraw(){
 queenWarnings()
 const list=battle.foes.filter(e=>e.hp||e.fade||e.boss)
 for(const target of [...list,...battle.columns,{player:true,y:player.y}].sort((a,b)=>a.y-b.y)){
  if(battle.columns.includes(target)){drawColumn(target);continue}
  if(target.player){actor(false);continue}
  withVisibleFoe(target,()=>{
   actor(true);if(!target.hp)return;burnFX()
   if(!target.boss){const overhead=target.sentinel?174:145;rect(battle.targetX-37,battle.targetY-overhead-target.height,74,7,'#160f22');rect(battle.targetX-35,battle.targetY-overhead+2-target.height,70*battle.enemy.hp/target.max,3,'#ff735e')}
  })
 }
 if(battle.cleared&&!battle.campaignRun)label('向右前進  ▶',1152,412,24,'#ffdf71')
}
function chapterHud(){
 if(battle.campaignRun)return campaignStage.hud()
 rect(898,18,360,96,'#130e23da');rect(898,18,4,96,'#fbb357')
 label('1-1  '+(battle.wave===3?'赤獅關':'黃昏市集')+'  ·  復活 ×'+battle.revives,1078,45,19)
 if(battle.wave===3){
  label('傭兵團長 · 赤獅   '+battle.enemy.hp+' / 320',1078,77,19,'#ffc477')
  rect(920,88,316,10,'#4c2844');rect(920,88,316*battle.enemy.hp/320,10,'#f0644c')
 }else label('第 '+(battle.wave+1)+' / 3 波    剩餘 '+battle.foes.filter(e=>e.hp).length+' 人',1078,88,22,'#ffcf7d')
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
 for(const p of battle.fragments)for(const sign of [-1,1]){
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
 if(battle.shake||e.recoil)return e.rearFace?9:6
 if(e.guard)return 13
 if(e.wind)return e.wind>.38?3:4
 if(e.swing)return 5
 if(e.retreat)return e.retreat>.1?16:17
 if(e.walk)return (e.running?24:1)+(Math.sin(battle.time*15)>0?0:1)
 return e.hp<64&&Math.sin(battle.time*5)>0?26:0
}
function drawArcher(e){
 const pose=archerPose(e)
 c.translate(0,-e.height)
 if(e.wind){label('瞄準',0,-165,15,'#ffd27d');rect(-26,-157,52,3,'#392129');rect(-26,-157,52*(1-e.wind/.64),3,'#ffca61')}
 if(e.broken)label('防崩',0,-164,15,'#ffb545')
 const rear=pose>=9&&pose<=11
 c.scale(rear?e.rearFace:e.face,1);bowSprite(c,pose)
}

function drawBarrage(g,time){
 const {strike,age,pose}=barragePose(time)
 g.save()
 if(strike&&strike<punches.length&&time<.61){
  for(let j=0;j<3;j++){
   const p=(age*9+j/3)%1
   g.save();g.translate(12+p*40,(j-1)*15);g.globalAlpha=.23*(1-p)
   emberSprite(g,14+(strike+j)%2);g.restore()
   g.globalAlpha=.8*(1-p);g.fillStyle=j%2?'#ff7631':'#ffcf77'
   g.fillRect(48+p*51,-82+(j-1)*16,25*(1-p),3)
  }
 }
 g.globalAlpha=1;emberSprite(g,pose)
 if(strike===punches.length)barrageFlame(g,age)
 g.restore()
 return true
}

function draw(){
 c.clearRect(0,0,1280,720)
 for(let i=0;i<35;i++)rect((i*379+28*battle.time)%1280,460-(i*43+battle.time*24)%290,3,3,'#ffbe68bf')
 lightning()
 if(player.cast?.n===10){stormVeil(c,player.cast.time);stormRing(c,player.x,player.y,player.cast.time)}
 if(battle.story&&!battle.campaignRun&&battle.wave===3&&gate.naturalWidth)c.drawImage(gate,0,0,1280,720)
 if(player.cast?.n===3&&!player.cast.hit)lotusFloor(c,player.x,player.y,player.cast.time-lotus.wind)
 if(player.lotusAfter)lotusFloor(c,player.lotusAfter.x,player.lotusAfter.y,battle.time-player.lotusAfter.start)
 if(player.cast?.n===12)silenceFX(c,player.x,player.y,player.cast.time)
 if(battle.story)chapterDraw();else{actor(player.y>battle.targetY);actor(player.y<=battle.targetY)}
 if(player.atk&&!player.rush&&!player.cast&&!player.stun&&!player.broken&&!player.down&&player.hp)fistWind()
 frostFX()
 if(player.cast?.n===10){
  stormFX(c,player.x,player.y,player.cast)
  if(player.cast.time>=stormLock&&player.cast.time<.73)rect(0,0,1280,720,'rgba(255,248,229,'+(.73-player.cast.time)*5+')')
 }
 for(let p of battle.particles)rect(p.x,p.y,6,5,p.l>.18?'#fff6ae':'#ff8727')
 if(!battle.duel&&player.life)label(player.combo+' HIT  '+player.damage+' DMG',clamp(battle.targetX,120,1160),battle.targetY-191-battle.enemy.height,22,'#ffcd61')
 drawHud()
 drawMagic()
 if(battle.debug)drawSkillZones()
 drawOverlay()
}
function drawHud(){
 rect(24,22,82,82,'#ffcb7b');rect(27,25,76,76,'#382838')
 if(player.isRaika)raiFace(c,27,25,76,76)
 else if(player.isFreezel)monkFace(c,27,25,76,76)
 else if(a.naturalWidth)c.drawImage(a,117,20,225,200,27,25,76,76)
 label(player.isRaika?'RAIKA':player.isFreezel?'FREEZEL':'EMBER',119,46,25,'#fff2cf','left')
 ;[player.hp,player.mp].forEach((v,i)=>{let Y=55+i*25;rect(116,Y,249,21,'#211528');rect(156,Y+4,204*(i&&freeMP()?1:v/(i?100:player.maxHP)),13,i?'#43c9ff':'#f3484f');rect(156,Y+4,204*(i&&freeMP()?1:v/(i?100:player.maxHP)),3,'#ffffff66');label(i?'MP':'HP',135,Y+16,16);label(i&&freeMP()?'∞':Math.floor(v),353,Y+16,14,'white','right')})
 if(!battle.duel){rect(1028,24,228,46,'#170f24df');rect(1028,24,5,46,'#ffa249');label('黃昏市集  /  練習場',1143,54,18)}
 if(!battle.duel)label('F9  觸電測試',1247,170,16,'#dec0ff','right')
 if(!battle.duel)label(player.isRaika?'F8  測試 · '+(battle.nextIce?'寒星掌':'烈焰拳'):battle.counterReady?'F8  下次對射 · 已就緒':'F8  單次對射',1247,146,16,battle.counterReady?'#ffcb71':'#ffe4c1','right')
 if(!battle.duel)label('F7  凍結預覽',1247,122,16,'#99eaff','right')
 if(!battle.duel)label(freeMP()?'F6  無限 MP · 開':'F6  無限 MP · 關',1247,98,16,freeMP()?'#63efff':'#ffe4c1','right')
 if(player.hp<player.maxHP*.4&&!freeMP())label('回氣 ×2',376,96,16,'#ffd285','left')
 if(battle.debug)label(Math.round(fps)+' FPS  X '+Math.round(player.x)+' Y '+Math.round(player.y)+' Z '+Math.round(player.z),28,137,18,'cyan','left')
}
function drawOverlay(){
 if(battle.paused&&!battle.round){rect(0,0,1280,720,'#110c21a1');label(player.hp?'暫停  ·  ESC 繼續':'倒下了  ·  按重置再試',640,360,36)}
}
function drawLoading(){
 loadingScreen?.waitFor?.("actions",player.hero)
}

const loadingScreen=$("#loading")
function frame(now){
 const elapsed=now-prev
 prev=now
 if(homeOpen||rearArt.naturalWidth)loadingScreen?.finish?.("actions")
 if(!homeOpen){
  if(rearArt.naturalWidth){
   const dt=Math.max(0,Math.min(.04,elapsed/1000))
   fps=.93*fps+.07/(dt||.016)
   runFrame(dt,!battle.paused&&!d.open&&!transitioning,update,draw)
  }else{
   if(retryAt&&now>=retryAt){
    retryAt=0
    rearArt.src=rearURL+'?retry='+ ++retries
   }
   drawLoading()
  }
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

function burnFX(){
 if(battle.enemy.burn>0){
  const Y=battle.targetY-battle.enemy.height-(battle.enemy.down?22:47)
  for(let j=-1;j<=1;j++)fx(2,battle.targetX+j*21,Y,53,85+26*Math.sin(battle.time*29+j*2),j?-1:1,.78)
  label('燒傷',battle.targetX,battle.targetY-battle.enemy.height-145,16,'#ffb444')
 }
 if(battle.enemy.flash)label('−1',battle.targetX+36,battle.targetY-battle.enemy.height-114+battle.enemy.flash*130,21,'#ff9646')
}

// Only a launched foe can start a collision. A secondary knockdown carries no launch velocity.
function bodyImpact(source,from,to){
 const dir=Math.sign(to-from)
 if(source.height>118)return
 let hit=null,nearest=Infinity
 for(const other of battle.foes){
  if(other===source||!other.hp||other.down||other.protect||other.height||other.vy||other.recoil)continue
  const dist=(other.x-from)*dir
  if(dist<0||dist>Math.abs(to-from)+2+foeBox(source).half+foeBox(other).half||Math.abs(other.y-battle.targetY)>2+foeBox(source).depth+foeBox(other).depth||dist>=nearest)continue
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
   battle.shots.push({arrow:true,owner:e,x:battle.targetX+e.face*34,y:battle.targetY,dir:e.face,slope:0,age:0})
  }
  return
 }
 if(e.swing)return
 e.face=Math.sign(dx)||e.face
 const range=Math.abs(dx)
 if(Math.abs(dy)>12){battle.targetY=clamp(battle.targetY+Math.sign(dy)*126*dt,464,680);e.walk=true}
 const retreat=range<265&&battle.targetX-e.face*35>70&&battle.targetX-e.face*35<1210
 if(retreat&&!e.wasRetreating)e.retreat=.26
 e.wasRetreating=retreat;e.running=range>510
 if(retreat||range>510){
  battle.targetX=clamp(battle.targetX+e.face*(retreat?-168:152)*dt,70,1210);e.walk=true
 }
 if(!e.wait&&Math.abs(dy)<24&&range<=515&&(!retreat||range>190)){
  e.wind=.64;e.walk=false
 }
}
function arrowHeight(age){return 82+110*age-220*age*age}
function snapArrow(s,dt=0){
 battle.fragments.push({x:s.x+speedX(s)*dt,y:s.y-arrowHeight(s.age+dt),dir:s.dir,age:0})
}
function flyArrow(s,dt){
 const prev=s.x
 s.x+=speedX(s)*dt;s.age+=dt
 const h=arrowHeight(s.age)
 if(h<=0||s.x<0||s.x>1280)return false
 const crosses=(X,Y,r)=>Math.abs(Y-s.y)<26&&(X-prev)*s.dir>=-r&&(X-s.x)*s.dir<=r
 if(battle.story&&battle.foes.some(e=>e!==s.owner&&e.hp&&!e.down&&crosses(e.x,e.y,foeBox(e).half)&&h>=e.height&&h<e.height+foeBox(e).height)){
  snapArrow(s);return false
 }
 if(player.mirror&&crosses(player.mirror.x,player.mirror.y,26)){player.mirror.hit=true;snapArrow(s);return false}
 if(playerInvulnerable()||player.down||h<player.z||h>player.z+body.height||!crosses(player.x,player.y,body.half))return true
 if(defend(null,'block',s.dir)){snapArrow(s);return false}
 if(breakControl(14)||stormArmor(14)){snapArrow(s);return false}
 // Projectiles interrupt the stance without triggering the counter.
 player.cast=null;clearInput();stopMotion();player.atk=player.queued=player.run=0;player.guard=player.rush=false
 player.rearFace=s.dir===player.facing?player.facing:0
 player.hp=Math.max(0,player.hp-14);player.stun=.22;player.x=clamp(player.x+s.dir*14,66,1214)
 if(!player.hp)battle.round='落敗'
 return false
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
 if(battle.shake||e.recoil)return e.rearFace?12:e.hp<20?23:5
 if(e.guard)return 1
 if(e.wind)return e.move===2?3:e.wind>.4?9:30
 if(e.swing)return e.move===3?33:e.move===1?31:32
 if(e.landing)return e.escape?35:11
 if((e.walk||e.stepHold)&&e.scorpion){
  const frames=e.running?runSteps:walkSteps
  return frames[Math.floor((e.stride||0)*frames.length)%frames.length]
 }
 if(e.walk)return e.running?[2,6,8,7][Math.floor(battle.time*15)%4]:[6,0,7,0][Math.floor(battle.time*10)%4]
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
  if(e.move===3&&battle.targetX-e.face*155>70&&battle.targetX-e.face*155<1210){
   e.escape=true;e.leap=-e.face*300;e.height=1;e.vy=395
  }else e.guard=.38
  return
 }
 const dist=Math.abs(dx),lane=Math.abs(dy),poison=!(e.pattern%2),reach=poison?175:85
 if(dist>6)e.face=Math.sign(dx)
 if(e.wait&&dist<120)return
 // Separate start/stop thresholds so crowd separation cannot toggle gait every frame.
 e.align=lane>(e.align?8:16)
 if(e.align){battle.targetY=clamp(battle.targetY+Math.sign(dy)*Math.min(lane,dt*145),464,680);e.walk=true}
 if(dist>reach){
  e.running=dist>(e.running?154:210)
  battle.targetX=clamp(battle.targetX+e.face*Math.min(dist-reach,dt*(e.running?304:173)),70,1210);e.walk=true
 }else if(lane<26&&!e.wait&&(!battle.story||!battle.attackDelay)){
  e.move=poison?3:1;e.pattern=(e.pattern||0)+1;e.wind=poison?.48:.31
  if(battle.story)battle.attackDelay=.88
 }else if(!e.wait&&!e.jumpCD&&dist<95&&battle.targetX+e.face*175>70&&battle.targetX+e.face*175<1210){
  e.escape=false;e.leap=e.face*275;e.vy=470;e.height=1;e.jumpCD=3
 }
}
function poisonTick(dt){
 if(player.iceTime||player.charge.petrified){player.venom=0;return}
 if(!player.venom)return
 player.venom=dec(player.venom,dt)
 while(player.poisonHits<8&&player.venom<=14-player.poisonHits*2+1e-8){
  player.poisonHits++;player.hp=Math.max(0,player.hp-1)
  if(!player.hp){battle.round='落敗';player.venom=0;break}
 }
}
function poisonFX(){
 c.save();c.translate(player.x,player.y-player.z)
 for(let n=0;n<10;n++){
  const u=((16-player.venom)/2+n*.37)%1,r=4+n%4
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
 await Promise.all([ready(queenArt,'nefra.webp'),ready(sentinelArt,'guard-v2.webp','guard-fallback.png'),ready(scorpArt,'scorpion-v3.webp'),ready(strideArt,'scorpion-steps.webp')])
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
 if(!e.shieldCD&&lane<42&&dist<235&&(player.atk||battle.shots.some(s=>!s.arrow&&Math.abs(s.x-battle.targetX)<175))){
  e.guard=1.5;e.shieldCD=4;return
 }
 const charge=dist>152&&dist<280&&!e.wait&&(!battle.story||!battle.attackDelay)
 if(lane>12){battle.targetY=clamp(battle.targetY+Math.sign(dy)*dt*95,464,680);e.walk=true}
 if(dist>93&&!charge){battle.targetX=clamp(battle.targetX+e.face*dt*109,70,1210);e.walk=true}
 if((dist<104||charge)&&lane<26&&!e.wait&&(!battle.story||!battle.attackDelay)){
  e.pattern=(e.pattern||0)+1
  e.move=charge?3:e.pattern%2?1:2
  e.heavy=e.move!==1;e.wind=[0,.54,.43,.99][e.move]
  if(battle.story)battle.attackDelay=1
 }
}

function createPicker(back){
 const pane=$('#pick'),g=$('#demo').getContext('2d'),avatar=$('#faceIcon').getContext('2d')
 const axes=['控場','單體','群攻','遠程','近戰']
 const stats=$('#stats')
 function point(i,r){const a=i*Math.PI*.4;return [r*Math.sin(a),-r*Math.cos(a)]}
 const poly=rs=>rs.map((r,i)=>point(i,r).join(',')).join(' ')
 let names=[]
 function setHero(id){
  const hero=selectFighter(id)
  const {scores}=hero
  names=hero.moves.map(id=>skillById[id].name)
  for(const entry of fighters){
   if(entry.theme)pane.classList.toggle(entry.theme,entry===hero)
   $('#'+entry.slot).setAttribute('aria-pressed',String(entry===hero))
  }
  $('#fighterName').innerHTML='<b>'+hero.name+'</b> '+hero.key.toUpperCase()
  $('#demo').setAttribute('aria-label',hero.name+'的'+(hero.previewLabel||'招式')+'展示')
  slot=0;change(0)
 const values=scores.map(s=>s*18)
 stats.setAttribute('aria-label',axes.map((n,i)=>n+scores[i]+' / 5').join('，'))
 stats.innerHTML=[1,2,3,4,5].map(n=>'<polygon points="'+poly(axes.map(()=>18*n))+'" fill="none" stroke="#a08b7866" stroke-width="1"/>').join('')+
 axes.map((n,i)=>{
  const [x,y]=point(i,90),[u,v]=point(i,i===0?114:124)
  return '<path d="M0 0L'+x+' '+y+'" stroke="#a08b7866" stroke-width="1"/><text x="'+u+'" y="'+(v+6)+'" text-anchor="middle" font-size="17" fill="#ffe5c7">'+n+'</text>'
 }).join('')+'<polygon points="'+poly(values)+'" stroke="#ff9a51" stroke-width="3" fill="#f6682b66"/>'+values.map((r,i)=>{
  const [x,y]=point(i,r);return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="#ffcc83"/>'
 }).join('')
 }
 let slot=0,n=0,start=0,frameId,ready=false,raiReady=false
 function change(step){
  slot=(slot+step+names.length)%names.length
  n=player.hero.moves[slot]
  start=performance.now()
  $('#skillTitle').textContent=names[slot]
 }
 function preview(now){
  if(pane.hidden)return
  frameId=requestAnimationFrame(preview)
  if(!raiReady&&raiPortrait.naturalWidth){raiFace($('#raiIcon').getContext('2d'),0,0,225,200);raiReady=true}
  if(!ready&&a.naturalWidth&&sheets[0].naturalWidth){monkFace($('#monkIcon').getContext('2d'),0,0,225,200);avatar.drawImage(a,117,20,225,200,0,0,225,200);ready=true}
  if(now-start>=3000)change(1)
  const t=Math.max(0,(now-start)/1000)
  $('#progress').style.setProperty('--pct',t*100/3+'%')
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,440,280)
  player.hero.preview(g,t,n)
 }
 $('#prevSkill').onclick=()=>change(-1)
 $('#nextSkill').onclick=()=>change(1)
 for(const hero of fighters)$('#'+hero.slot).onclick=()=>setHero(hero.id)
 $('#pickBack').onclick=back
 $('#confirmPick').onclick=chapterMenu
 return {
  get active(){return !pane.hidden},
  open(){pane.hidden=false;setHero(player.hero.id);frameId=requestAnimationFrame(preview)},
  close(){pane.hidden=true;if(frameId)cancelAnimationFrame(frameId)},
  key(e){
   if(e.repeat)return
   if((e.code==='Enter'||e.code==='Space')&&pane.contains?.(e.target)&&e.target.matches('button:focus-visible'))return
   const hero=/^Digit[1-9]$/.test(e.code)&&fighters[Number(e.code[5])-1]
   const action=hero?()=>setHero(hero.id):{ArrowLeft:()=>change(-1),ArrowRight:()=>change(1),Escape:back,Enter:chapterMenu,Space:chapterMenu}[e.code]
   if(action){e.preventDefault();action()}
  }
 }
}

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
  const speed=battle.sandRun?.6:.42
  const first=route.find(r=>r.stage===id)
  const origin=first.at-(id===4?0:first.span*(battle.sandRun?.84:.72))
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
  // Include the reflected strip while the arena is sliding in.
  const left=plateOffset(4)
  c.fillRect(-left,0,1280,720)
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
  const area=route[battle.wave],next=route[battle.wave+1],i=area.stage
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
 // Enemy type and entry point for each encounter, ending with Nefra alone.
 const patrol=[1080,552,80],blade=[144,637,75,'blade'],shield=[974,548,135,'shield'],bow=[1130,481,65,true]
 const groups=[
  [patrol,[170,640,75,'blade']],[[1050,494,75,'blade'],[140,612,80]],
  [shield,[120,628,78]],[[120,515,135,'shield'],patrol],
  [blade,bow],[[1030,618,75,'blade'],[115,485,65,true]],
  [shield,blade,bow],[[136,518,80],[1020,629,75,'blade'],bow],
  [[990,562,420,'nefra']]
 ]
 const sandRoute=['風蝕古道','斷輪沙丘','巨角隘口','白骨長廊','泉水渡口','棕櫚河岸','浮城之影','方尖碑','蛇后・奈芙菈'].map((name,i)=>({
  name,stage:Math.floor(i/2),span:i===0?0:i===8?320:i%2?590:460,
  boss:i===8,units:groups[i]
 }))
 let route=cityRoute,names=cityNames,end=0
 function chooseRoute(){
  route=battle.sandRun?sandRoute:cityRoute
  names=battle.sandRun?desert.titles:cityNames
  end=0
  for(const area of route)area.at=end+=area.span
 }
 chooseRoute()
 const slot='riftbound.campaign.v1'
 function saved(){
  try{
   const v=JSON.parse(readSave(slot))
   if(v?.chapter===1&&fighterById.has(v.hero)&&Number.isFinite(v.best)&&v.best>0)return v
  }catch{}
  return null
 }
 let camera=0,elapsed=0,base,noticeTime=0,kills=0,casts=0,best=0,saveFailed=false
 function finish(){
  if(battle.round)return
  battle.round='通關';player.held=[];clearInput()
  best=Math.min(best||Infinity,elapsed)
  if(battle.sandRun)return
  const data=JSON.stringify({chapter:1,hero:player.hero.id,best})
  writeSave(slot,data)
  saveFailed=readSave(slot)!==data
 }
 const art=src=>{const a=new Image();a.src=src;return a}
 const scenes=['sunset','avenue','bamboo','outpost'].map(n=>art(n+'.webp')).concat(gate)
 function unit([sx,sy,max,kind=false],k,boss=false){
  return {...base,boss,nefra:kind==="nefra",scorpion:kind==="blade",sentinel:kind==="shield",x:sx>640?1360+k*45:-84,y:sy,entry:sx,max,hp:max,archer:kind===true,
   face:sx>player.x?-1:1,wait:.72+k*.38,shake:0,pattern:0,pressure:0}
 }
 function spawn(i){
  if(battle.sandRun&&route[i].stage===4)eclipseStart=elapsed
  battle.wave=i;battle.cleared=false;battle.attackDelay=.8;noticeTime=1.45
  battle.foes=route[i].units.map((entry,k)=>unit(entry,k,!!route[i].boss))
  target()
 }
 function target(){
  battle.enemy=battle.foes.find(e=>e.hp)||battle.foes[0]
  battle.targetX=battle.enemy.x;battle.targetY=battle.enemy.y;battle.shake=battle.enemy.shake
 }
 function start(){
  chooseRoute()
  battle.story=battle.duel=true;reset();base={...battle.enemy};camera=elapsed=battle.stageTime=0;battle.revives=2;player.x=284;player.mp=100
  $('#story').textContent='退出闖關';$('#duel').hidden=true;$('#reset').title=battle.sandRun?'重新挑戰砂海殘照':'重新挑戰第一章'
  kills=casts=0;best=battle.sandRun?0:saved()?.best||0;saveFailed=false;spawn(0)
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
  const boss=battle.foes[0]
  if(boss?.boss&&!boss.nefra&&!boss.summoned&&boss.hp>0&&boss.hp<boss.max/2){
   boss.summoned=true
   battle.foes.push(unit([146,630,76],0),unit([1110,490,62,true],1))
   message('赤獅召來援軍')
  }
  for(const e of battle.foes)if(!e.hp&&!e.counted){e.counted=true;kills++}
  battle.stageTime+=dt;battle.attackDelay=dec(battle.attackDelay,dt);noticeTime=dec(noticeTime,dt)
  if(!battle.cleared&&!battle.foes.some(e=>e.hp)){
   battle.cleared=true;battle.shots=[];noticeTime=0
   if(battle.wave===route.length-1){finish();return}
   if(battle.wave<route.length-1){player.hp=Math.min(200,player.hp+25);player.mp=Math.min(100,player.mp+20)}
  }
  target()
 }
 function follow(dt,forward){
  if(!battle.cleared||battle.round||forward<=0)return
  const next=route[battle.wave+1],limit=next?.at??end
  // Track only actual travel. Ease a far-right start back into the shot while walking.
  const remaining=limit-camera
  const gate=next?.boss
  const share=gate?clamp(.66+(player.x-560)*.00055,.66,1.25):1
  // Reserve screen space for forward movement, even at the last fixed backdrop.
  // Account for the remaining runway so the player reaches the edge only at the exit.
  const room=Math.max(0,1194-(player.x-forward))
  const sandShare=Math.max(next?.stage===4 ? .48 : .66,remaining/(remaining+room*.8||1))
  const speed=battle.sandRun?sandShare:share+clamp((player.x-890)/520,0,.55)
  const followStep=Math.min(forward*speed,Math.max(0,player.x-530)*Math.min(1,dt*10))
  const dx=Math.min(remaining,Math.max(battle.sandRun?player.x-1214:0,followStep))
  if(dx>0){
   camera+=dx;player.x-=dx;battle.targetX-=dx
   for(const obj of [...battle.foes,...battle.shots,...battle.particles,...player.bursts,...battle.clashes,...battle.fragments,...battle.chips,...player.blooms,player.mirror,player.mirrorBurst,player.melt,player.lotusAfter,...battle.skillZones.values()]){
    if(obj&&Number.isFinite(obj.x))obj.x-=dx
    if(obj&&Number.isFinite(obj.X))obj.X-=dx
   }
   if(Number.isFinite(player.cast?.origin))player.cast.origin-=dx
  }
  if(camera>=limit&&(battle.sandRun||player.x>=550)){
   if(battle.wave+1<route.length)spawn(battle.wave+1)
   else finish()
  }
 }
 function lantern(px,py,size,phase){
  c.save();c.translate(px,py);c.scale(size,size);c.rotate(.105*Math.sin(battle.time*2+phase))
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
  if(battle.sandRun)return desert.paint()
  const area=route[battle.wave],next=route[battle.wave+1]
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
    const p=(battle.time*.023+i*.163)%1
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
    const X=(i*415+Math.sin(battle.time*.27+i)*170+300)%1850-250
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
    c.globalAlpha=.69+.14*Math.cos(battle.time*15)+.12*Math.sin(battle.time*22)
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
   const u=(battle.time*(.042+.006*(i%4))+i*.371)%1
   const sway=battle.time*1.6+i*7.8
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
   const px=((i*319+24000+battle.time*(i%2?23:-14)-camera*1.13)%2160+2160)%2160-440
   const py=666+24*Math.sin(i*5+battle.time*.59)+i%3*12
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
  const area=route[battle.wave],next=route[battle.wave+1]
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
   const u=(battle.time*(.062+i%4*.009)+i*.347)%1
   const px=((i*191-camera*(i%3===0?1.28:.62)+u*480+Math.sin(i+u*19)*48)%1430+1430)%1430-75
   c.save();c.translate(px,stage>=3?745-u*805:u*820-70);c.rotate(i+battle.time*2.2);c.scale(.4+Math.abs(Math.cos(i+battle.time*2)),1)
   c.globalAlpha=.82;c.fillStyle=[['#ffaa54','#e04e40','#ff8060'],['#ffadc3','#e585ab','#ffd9bb'],['#66aa7e','#acd088','#81d4b0'],['#ff7c35','#ffcd70','#fc4436'],['#ffb446','#ff5c25','#ffdb86']][stage][i%3]
   const n=stage>=3?1:i%3===0?4:2
   c.fillRect(-n*2,-n*.5,n*4,n);c.fillRect(-n,-1.5*n,n*2,n);c.restore()
  }
  c.restore()
 }
 function hud(){
  if(!battle.sandRun)leaves()
  const area=route[battle.wave],alive=battle.foes.filter(e=>e.hp).length
  c.save()
  c.translate(1254,22);c.scale(.7,.7);c.translate(-1254,-22)
  rect(896,22,358,86,'#161127ed');rect(896,22,4,86,'#fdb865')
  label((battle.sandRun?'2-':'1-')+(area.stage+1)+'　'+names[area.stage],916,49,21,'#ffe5af','left')
  label('復活 × '+battle.revives,1233,49,18,'#fbc384','right')
  label(area.name,916,79,18,'#fff2df','left')
  label(area.boss?(battle.foes[0].hp?'HP '+battle.foes[0].hp:'援軍 × '+alive):battle.cleared?'區域安全':'敵人 × '+alive,1233,79,18,battle.cleared?'#84f7d3':'#ffb58d','right')
  rect(918,91,312,4,'#645064')
  const progress=area.boss?battle.foes[0].hp/battle.foes[0].max:clamp(camera/end,0,1)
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
  if(battle.cleared&&!battle.round){
   const upcoming=route[battle.wave+1]
   const dest=upcoming.boss?names[upcoming.stage]:upcoming.name
   c.font='900 18px monospace'
   const width=Math.max(84,Math.ceil(c.measureText(dest).width))
   c.translate(1244+7*Math.sin(battle.time*5),357)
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
  const won=battle.round==='通關'
  rect(0,0,1280,720,'#120e2399')
  rect(444,234,392,252,'#191426f5');rect(444,234,392,3,'#ffb55a')
  label(won?battle.sandRun?'第二章・通關':'第一章・通關':'倒下了',640,279,28,'#ffe1a4')
  const rows=[['總殺敵數',kills],['使用技能次數',casts],['消耗時間',clock(elapsed)],[battle.sandRun?'關卡':'最佳紀錄',battle.sandRun?'砂海殘照':best?clock(best):'—']]
  rows.forEach(([k,v],i)=>{
   label(k,483,316+i*31,17,'#d5cbdf','left');label(String(v),796,316+i*31,19,'#ffe4b1','right')
  })
  rect(480,429,320,1,'#6b5161')
  label(won?battle.sandRun?'Enter 返回主畫面':(saveFailed?'存檔失敗 · Enter 返回':'已存檔　·　Enter 返回主畫面'):battle.revives?'Enter　復活 × '+battle.revives:battle.sandRun?'Enter　重新挑戰砂海殘照':'Enter　重新挑戰第一章',640,464,17,'#ffb461')
 }
 return {start,enter,step,follow,scenery,hud,result,saved,skill(){casts++},time(dt){elapsed+=dt},
  get camera(){return camera},get end(){return end},get stats(){return {kills,casts,elapsed,best}}}
})()

let launchCampaign
;(()=>{
 const home=$('#home'),game=$('main'),city=$('#city'),sky=$('#weather').getContext('2d')
 const buttons=[...document.querySelectorAll('#choices button:enabled')]
 let index=0
 function select(i){
  index=(i+buttons.length)%buttons.length
  buttons.forEach((b,j)=>b.classList.toggle('current',index===j))
 }
 buttons.forEach((b,i)=>b.onpointerenter=b.onfocus=()=>select(i))
 function screen(menu){
  picker.close();homeOpen=menu;home.hidden=!menu;game.hidden=menu
  player.held=[];clearInput();prev=performance.now()
  if(menu){battle.sandRun=false;select(0);requestAnimationFrame(animate)}
 }
 $('#homeBtn').onclick=()=>{
  if(battle.story)leaveStory()
  else{battle.duel=false;reset();$('#duel').textContent='挑戰敵人'}
  screen(true)
 }
 $('#swap').onclick=()=>{if(!battle.duel){selectFighter(nextFighter().id);reset()}}
 $('#gallery').onclick=()=>{
  battle.guiding=true;player.held=[];clearInput()
  const dialog=$('#sheets')
  dialog.showModal()
  dialog.onclose=()=>{battle.guiding=false}
  $('#dismiss').onclick=()=>dialog.close()
  showSprites()
 }
 $('#controls').onclick=()=>$('#settings').click()
 const picker=createPicker(()=>screen(true))
 $('#campaign').onclick=()=>{home.hidden=true;picker.open()}
 $('#practice').onclick=()=>{battle.duel=false;reset();screen(false)}
 $('#fromStart').onclick=()=>{screen(false);enterChapter(0)}
 $('#resume').onclick=()=>{screen(false);enterChapter(checkpoint())}
 window.addEventListener('keydown',e=>{
  if(transitioning||e.defaultPrevented||!homeOpen||d.open||battle.guiding||e.isComposing)return
  if(picker.active){picker.key(e);return}
  if(['ArrowUp','ArrowDown','KeyW','KeyS','Enter','Space'].includes(e.code)){
   e.preventDefault()
   if(e.repeat)return
   if(e.code==='Enter'||e.code==='Space')buttons[index].click()
   else select(index+(['ArrowUp','KeyW'].includes(e.code)?-1:1))
  }
 })
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 function light(x,y,r,color){
  const g=sky.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  sky.fillStyle=g;sky.fillRect(x-r,y-r,2*r,2*r)
 }
 function scarf(t){
  // Anchor both tails at the knot. Wind waves travel toward the loose ends.
  sky.save()
  sky.filter='contrast(1.045) saturate(1.05)'
  for(let x=1368;x<1672;x+=2){
   const u=(x-1368)/304,wind=t*3.1-7*u
   const seam=Math.round(240-15*Math.sin(u*3.4))
   const offset=u*(10*Math.sin(wind)+4*Math.sin(1.7*wind))
   const offset2=u*(12*Math.sin(wind-.7)+4*Math.sin(1.4*wind))
   const top=Math.round(218-108*Math.min(1,u*1.8)),bottom=Math.round(255+100*Math.min(1,u*1.6))
   const y1=seam+Math.round((offset+offset2)/2)
   sky.drawImage(city,x,top,2,seam-top,x,top+Math.round(offset),2,y1-top-Math.round(offset))
   sky.drawImage(city,x,seam,2,bottom-seam,x,y1,2,bottom+Math.round(offset2)-y1)
  }
  sky.restore()
 }
 function arc(t){
  const phase=t%6.7
  const strength=Math.exp(-phase*5)+.42*Math.exp(-Math.abs(phase-.42)*17)
  if(strength<.01)return
  sky.save();sky.globalAlpha=strength;sky.shadowColor='#31f8ff';sky.shadowBlur=14
  sky.strokeStyle='#e0ffff';sky.lineWidth=2
  const points=[[465,444],[564,387],[621,336],[765,277],[795,251],[888,229],[1000,143],[1021,113],[1100,90],[1250,12]]
  sky.beginPath();sky.moveTo(...points[0])
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[a,b]=points[i]
   for(let j=1;j<=14;j++)sky.lineTo(x+(a-x)*j/14,y+(b-y)*j/14+6*Math.sin(j*35+i*78+Math.floor(t*10)))
  }
  sky.stroke();sky.restore()
 }
 let lastFrame=-100
 function animate(ms){
  if(!homeOpen||home.hidden||still)return
  requestAnimationFrame(animate)
  if(!city.naturalWidth||ms-lastFrame<32)return
  lastFrame=ms
  const t=ms/1000
  sky.clearRect(0,0,1672,941)
  scarf(t)
  sky.globalCompositeOperation='lighter'
  sky.globalAlpha=.28+.12*Math.sin(t*1.3)
  light(1012,504,155,'#ff7632')
  for(const [x,y] of [[1571,497],[1589,685],[655,816]])light(x,y,49,'#ff9f3a')
  sky.globalAlpha=1;arc(t)
  for(let i=0;i<32;i++){
   const q=(i*.618+t*.06)%1
   sky.fillStyle='rgba(255,160,118,'+(.55*Math.sin(q*Math.PI))+')'
   sky.fillRect(490+(i*197)%1130+q*50,930-q*380,3+i%4,2)
  }
  sky.globalCompositeOperation='source-over'
 }
 screen(true)
 if(typeof campaignStage!=='undefined'){
  const panel=$('#chapter'),veil=$('#curtain')
  $("#sand").onclick=()=>{battle.sandRun=true;choose()}
  const choose=()=>{home.hidden=true;picker.open()}
  const fade=async (a,b)=>{
   if(veil.animate){
    const anim=veil.animate([{opacity:a},{opacity:b}],{duration:still?80:350,easing:'ease-in-out'})
    await anim.finished
   }
   veil.style.opacity=b
  }
  launchCampaign=async ()=>{
   if(transitioning)return
   transitioning=true;player.held=[];veil.hidden=false
   try{
    await fade(0,1)
    if(battle.sandRun){
     loadingScreen?.waitFor?.("chapter",player.hero)
     try{await prepareSandSprites()}
     catch(error){
      loadingScreen?.finish?.("chapter")
      console.error(error)
      veil.style.opacity=0
      alert('沙漠敵人圖像未載入完成，請再按一次確認選角。')
      return
     }
    }
    loadingScreen?.finish?.("chapter")
    screen(false);battle.campaignRun=true;campaignStage.start();draw()
    await fade(1,0)
   }finally{veil.hidden=true;transitioning=false;prev=performance.now()}
  }
  $('#campaign').onclick=()=>{
   if(!homeOpen){if(battle.duel)challenge(false,false);screen(true)}
   battle.sandRun=false;const save=campaignStage.saved()
   if(!save)return choose()
   battle.guiding=true
   const hero=fighterById.get(save.hero).name
   $('#recordInfo').textContent='第一章已通關。沿用「'+hero+'」從 1-1 黃昏市集重新挑戰，或重新選角。通關前會保留上次紀錄。'
   $('#resume').textContent='是　沿用「'+hero+'」'
   panel.showModal()
  }
  $('#resume').onclick=()=>{
   battle.sandRun=false;const save=campaignStage.saved()
   panel.close();battle.guiding=false
   if(!save)return choose()
   selectFighter(save.hero);launchCampaign()
  }
  $('#fromStart').onclick=()=>{panel.close();battle.guiding=false;choose()}
 }
})()

 // @stage-tools
}
