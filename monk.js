const ICE_DURATION=1.75, ICE_STILL=ICE_DURATION-.2
let monk=false,flipTime=0,landingTime=0,iceTime=0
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
function monkFrame(){
 if(!hp||down)return hp&&down<.21?24:rearFace?23:20
 if(falling||stun)return (rearFace?21:18)+(falling&&z?1:0)
 if(broken)return broken>BREAK_TIME/2?25:26
 if(brake)return brake>BRAKE/2?27:28
 if(slide)return 17
 if(dashAirAttack)return dashAirAttack>AIR_HIT?16:39
 if(cast?.n===13||cast?.n===14)return moonPose(cast)
 if(cast?.backstep&&cast.time>=mirrorWind&&cast.time<.25)return 104
 if(cast)return cast.n===10?stormPose(cast.time):cast.n===9?returnPose(cast):cast.n===8?thunderPose(cast.time):icePose(cast.n,cast.time)
 if(flipTime&&z)return 29
 if(dashJump)return 8
 if(atk)return rush?13+rushPose(atk):z?15:raika?raiSlashes[step-1]:8+step
 if(z||v>0)return 5
 if(guard)return 12
 if(landingTime)return 30
 if(moving)return [3,4,6,7][strideIndex()]
 return Math.sin(breath)>0?0:hp<maxHP*.4?2:1
}
function previewIce(){
 if(duel||round||z||v||down||cast||atk||slide||brake||paused)return
 iceTime=ICE_DURATION;held=[];clearInput();run=0;guard=moving=false
}
function showSprites(){
 $('#sheets h2').textContent=raika?'霆 · RAIKA':monk?'凜 · FREEZEL':'燼 · EMBER'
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
 if(!monk&&!raika){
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
  tiles(poses[1],2,2,['炎突一','炎突二','紅蓮爆破一','紅蓮爆破二'])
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
  if(base&&!raika)return
  const grid=base?moves:i<34?electricity:i<36?states:ice
  const [,,w,h]=raiRects[i]
  card(grid,base?name:'RAIKA · '+name,raiImage(i),g=>raiSprite(g,i,Math.min(1.04,Math.min(184*h/(w*raiHeights[i]),112/(w*raiHeights[i]/(2*h)+Math.abs(raiShift[i]||0))))))
 })
 if(raika)['昇月・蓄勢','昇月・上挑','落霞・舉刀','落霞・俯衝'].forEach((name,i)=>card(moves,name,moonArt,g=>raiSprite(g,54+i)))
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
 if(monk)['持杖','合十','凝霜','立掌'].forEach((name,i)=>card(moves,'凝霜俱寂 · '+name,silenceArt,g=>sprite(g,100+i)))
 frameNames.forEach((name,i)=>{
  if(monk&&i===49)card(moves,"冰鏡後撤",backstepArt,g=>sprite(g,104,.94))
  const frozen=i>=31&&i<39
  if(i>=53){
   const state=['石化','麻痺','雷殛','睡眠'][Math.floor((i-53)/4)]
   card(i>=57&&i<65?electricity:states,name+' · '+state,frameSheet(i),g=>sprite(g,i,.91))
   return
  }
  if(!frozen&&!monk)return
  const img=frameSheet(i)
  card(frozen?ice:moves,frozen?name+(i<35?' · 命中':' · 凍結'):name,img,g=>sprite(g,i,frozen?.94:1.1))
 })
}
// Hold the impact art for the first 200 ms only.
function freezeFoe(target){
 if(!target.hp||target.down||target.protect)return
 target.iceTime=ICE_DURATION
 target.leap=target.broken=target.height=target.vy=target.flyX=target.blockTime=0
 target.quake=false
 target.wind=target.swing=target.guard=target.charge=0
 target.afterSwing=target.heavy=target.walk=false
}

const iceSkills=[
 ['霜輪結界',40,.58,'pierce',.24],
 ['寒星掌',18,.43,'block',.16],
 ['冰蓮破',25,.62,'break',.29],
 ['冰鏡遁',25,.38,'block',0],
 ['奧義・凝霜俱寂',70,2.55,'break',.6]
]
function icePose(n,time){
 if(n===12)return time<.3||time>=2.35?100:time<.6?101:time<1.88?102:103
 if(n===7)return time<mirrorWind?47:time<.25?48:49
 const charging=time<iceSkills[n-4][4]
 if(n===4)return time<.12?40:charging?41:42
 return (n===5?43:45)+(charging?0:1)
}
let ward=0,insideWard=new Set(),shards=[],blooms=[]
function frostCommand(i){
 if(cast?.n===7&&(i===1||i===3)){
  if(cast.time<mirrorWind&&(i===1?-1:1)===-cast.dir)cast.backstep=true
  dirTime=prefix=finishTime=0
  return true
 }
 if(cast?.n===5&&!cast.hit&&(i===0||i===2)){
  cast.aim=i===0?-1:1
  return true
 }
 if(i===6){prefix=.4;finishTime=dirTime=0;return true}
 if(i<4&&(prefix||held[6])){dirTime=.4;dirKey=i;return !!cast}
 const dir=dirTime?dirKey:held[6]?[0,2,1,3].find(k=>held[k]):undefined
 if(i===5&&(prefix||held[6])&&dir===undefined){finishTime=.4;return true}
 const n=i===4&&finishTime?12:i===5&&(dir===1||dir===3)?7:i===5&&dir===0?4:i===4&&dir===2?6:i===4&&(dir===1||dir===3)?5:0
 if(!n)return !!cast
 prefix=dirTime=finishTime=0
 const face=(n===5||n===7)?(dir===1?-1:1):f
 if(cast||z||v>0)pending={n,face,ttl:.8}
 else startCast(n,face)
 return true
}
function releaseIce(b){
 if(b.n===7){
  if(b.landed)return
  b.landed=b.time>=.25
  x=clamp(b.origin+(b.backstep?-1:1)*b.dir*228*mirrorProgress(b.time),66,1214)
  return
 }
 if(b.hit||b.time<iceSkills[b.n-4][4])return
 b.hit=true
 if(b.n===4)return storm()
 if(b.n===5){fireShot({ice:true,x:x+42*f,y,dir:f,slope:b.aim??depthInput()});return}
 const center=x+f*113
 if(debug)traceZone(6,'冰蓮破',center,y,110,49,'<152','oval')
 clearProjectiles((d,l,h)=>h<152&&Math.hypot((d-113)/110,l/49)<=1)
 blooms.push({x:center,y,dir:f,time:0})
 let shattered=false
 eachFoe(()=>{
  if(!enemy.hp||enemy.protect||enemy.down||round||enemy.height>=152||Math.hypot((tx-center)/110,(ty-y)/49)>1)return
  if(enemy.iceTime){
   land(36,0,610,f,0,false,'break',162,true)
   shattered=true
  }else{
   const guarded=guardFaces(f)
   land(20,0,0,f,0,false,'break')
   if(duel&&!guarded)freezeFoe(enemy)
  }
 })
 if(shattered&&b.paid){
  mp=Math.min(100,mp+b.paid)
  message('破冰 · MP +'+b.paid)
 }
}
function flyStar(s,dt){
 const prev=s.x
 s.x+=speedX(s)*dt;s.y+=speedY(s)*dt
 if(debug)traceZone(s,'寒星掌',prev+s.dir*360*dt,s.y,36+360*dt,34,'<106')
 let nearest=Infinity,target=null
 eachFoe(()=>{
  const d=(tx-prev)*s.dir
  if(!enemy.down&&!enemy.protect&&enemy.height<106&&Math.abs(ty-s.y)<20+foeBox(enemy).depth&&d>=-16-foeBox(enemy).half&&d<=16+foeBox(enemy).half+720*dt&&d<nearest){
   nearest=d;target=enemy
  }
 })
 if(target)eachFoe(()=>{if(enemy===target)iceStrike(12,false,s.dir)})
 return !target&&s.x>0&&s.x<1280&&s.y>420&&s.y<725
}
function inWard(){return Math.hypot((tx-x)/76,(ty-y)/34)<=1&&Math.abs(z-enemy.height)<100}
function iceStrike(amount,pierce,dir=Math.sign(tx-x)||f){
 if(enemy.protect||enemy.down||!enemy.hp||round)return
 const blocked=duel&&!pierce&&guardFaces(dir),wasIce=enemy.iceTime
 land(amount,0,0,dir,0,false,pierce?'pierce':'block')
 if(duel&&!blocked&&!wasIce)freezeFoe(enemy)
}
function storm(){
 if(debug)traceZone(4,'霜輪結界',x,y,146,58,'<150','oval')
 ward=3;insideWard.clear()
 eachFoe(()=>{
  if(inWard())insideWard.add(enemy)
  if(Math.hypot((tx-x)/146,(ty-y)/58)<=1&&enemy.height<150)iceStrike(26,true)
 })
}
function frostTick(dt){
 if(melt&&(melt.age+=dt)>=.36)melt=null
 if(mirror&&(mirror.life-=dt)<=0){
  melt={x:mirror.x,y:mirror.y,dir:mirror.dir,age:-mirror.life}
  mirror=null
 }
 if(mirrorBurst&&(mirrorBurst.life-=dt)<=0)mirrorBurst=null
 blooms=blooms.filter(b=>(b.time+=dt)<.48)
 shards=shards.filter(s=>(s.life-=dt)>0)
 if(!ward)return
 ward=dec(ward,dt)
 if(!ward)return
 if(debug)traceZone('ward','寒風',x,y,76,34,Math.round(z)+'±100','oval','ward')
 eachFoe(()=>{
  if(!inWard()){insideWard.delete(enemy);return}
  if(!ward||insideWard.has(enemy)||enemy.down||enemy.protect||enemy.iceTime)return
  ward=0;iceStrike(2,false)
 })
}
function snow(g,clock,radius,opacity){
 g.save()
 for(let i=0;i<19;i++){
  const phase=clock*8+i*2.4,r=radius*(.72+.28*(i%4)/3)
  const h=-14-(i*29+clock*87)%124
  g.globalAlpha=opacity*(.42+.15*(i%4))
  g.strokeStyle=i%2?'#8aeaff':'#eaffff';g.lineWidth=i%3+1
  g.beginPath();g.ellipse(0,h,r,r*.19,-.16,phase,phase+.3+i%3*.41);g.stroke()
  const u=r*Math.cos(phase),v=h+r*.19*Math.sin(phase)-u*.16
  g.fillStyle='#eaffff';g.fillRect(u-2,v-2,4,4)
  if(i%3===0){g.fillRect(u-5,v-1,10,2);g.fillRect(u-1,v-5,2,10)}
 }
 g.restore()
}
function frostFX(){
 if(mirrorBurst)mirrorBlast(c,mirrorBurst.x,mirrorBurst.y,1-mirrorBurst.life/.34)
 for(const b of blooms)iceLotus(c,b.x,b.y,b.dir,b.time)
 c.save();c.translate(x,y-z)
 if(ward)snow(c,t,76,.76)
 if(cast?.n===4){
  const p=cast.time/.58
  snow(c,cast.time,55+95*Math.min(1,p*2),Math.sin(Math.PI*p))
 }
 c.restore()
 for(const s of shards){
  const p=1-s.life/.32
  for(let i=0;i<22;i++){
   const a=i*2.4,r=(38+i%6*15)*p
   rect(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r+58*p*p,3+i%5,3+i%7,i%2?'#94ecff':'#ebffff')
  }
 }
}

// Shared crystal geometry for the arena and the character selector.
function facet(g,color,...points){
 g.fillStyle=color;g.beginPath();g.moveTo(points[0],points[1])
 for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
 g.closePath();g.fill()
}
function crystal(g,w,h){
 facet(g,'#63eaff',-w,-h*.36,0,-h,w,-h*.36,0,0)
 facet(g,'#297acb',-w,-h*.36,0,-h*.5,0,0)
 facet(g,'#aafaff',0,-h*.5,w,-h*.36,0,0)
 facet(g,'#eaffff',-w,-h*.36,0,-h,0,-h*.5)
 facet(g,'#ffffff',0,-h,w,-h*.36,w*.28,-h*.59)
}
function iceStar(g,X,Y,dir,time,slope=0){
 g.save();g.translate(X,Y);g.scale(dir,1);g.rotate(Math.atan(.3*slope))
 for(let i=0;i<10;i++){
  const u=(time*3+i*.17)%1,h=Math.sin(i*27)*(6+u*12)
  g.globalAlpha=1-u;g.fillStyle=i%2?'#85faff':'#d0ffff'
  g.fillRect(-u*87,h,4+16*(1-u),3)
 }
 g.globalAlpha=1;g.shadowBlur=13;g.shadowColor='#29deff'
 g.translate(-24,0);g.rotate(Math.PI/2);crystal(g,13+2*Math.sin(time*21),54)
 g.restore()
}
function lotusPetal(g,w,h,front){
 const a=-h*.32,b=-h*.68
 facet(g,'#245aaa',0,0,-w,a,-w*.69,b,0,-h,w*.69,b,w,a)
 facet(g,front?'#80efff':'#49baf2',0,0,-w,a,-w*.69,b,0,-h,0,a)
 facet(g,'#f1ffff',-w,a,-w*.69,b,0,-h,-w*.43,b)
 facet(g,'#abfaff',0,-h,w*.69,b,w,a,0,a)
 facet(g,'#439fe1',0,a,w*.69,b,w,a,0,0)
 facet(g,'#3168bf',0,a,w,a,0,0)
 facet(g,'#d7ffff',-w,a,0,a,0,0)
 facet(g,'#ffffff',0,-h,w*.16,b,0,a,-w*.09,b)
 facet(g,'#edffff',-w*.5,b,0,-h*.54,w*.69,b,0,-h*.6)
}
function iceLotus(g,X,Y,dir,age){
 g.save();g.translate(X,Y);g.scale(dir,1)
 g.globalAlpha=Math.min(1,(.48-age)*6)
 const radius=110*Math.min(1,.5+age*6)
 g.fillStyle='#61dfff55';g.strokeStyle='#a3fcff';g.lineWidth=1.5
 g.beginPath();g.ellipse(0,0,radius,radius*.2,0,0,7);g.fill();g.stroke()
 for(let j=0;j<12;j++){
  g.save();g.scale(1,.2);g.rotate(j*Math.PI/6)
  facet(g,'#d8ffff',30,0,78,-3,radius,0,78,3);g.restore()
 }
 for(const front of [false,true]){
  for(const i of [-3,3,-2,2,-1,1,0]){
   const k=Math.abs(i),p=Math.min(1,Math.max(0,(age-k*.009-(front?.048:0))/.125))
   if(!p)continue
   const open=1-(1-p)**3
   g.save();g.translate(i*8,front?11-k*2:0)
   g.rotate(i*(front?.42:.31)*open)
   g.scale(open,open)
   lotusPetal(g,front?17:22,front?64+k*6:152-k*18,front)
   g.restore()
  }
 }
 g.shadowBlur=7;g.shadowColor='#4fdfff'
 for(let i=1;i<=24;i++){
  g.save();g.translate(Math.sin(i*37)*(44+age*168),-age*(245+i*15)+age*age*480)
  if(i%3===0){
   const r=4+4*Math.sin(i+age*25)
   facet(g,'#ffffff',-r,0,-1,-1,0,-r*1.6,1,-1,r,0,1,1,0,r*1.6,-1,1)
  }else{g.rotate(i+age*5);crystal(g,2+i%3,8+i%9)}
  g.restore()
 }
 g.restore()
}

let mirror=null,mirrorBurst=null,melt=null
const meltFrame=age=>age<.16?51:52
const mirrorWind=.14
const phasing=()=>cast?.n===7&&cast.time<.25
function mirrorProgress(time){
 const p=Math.min(1,Math.max(0,(time-mirrorWind)/(.25-mirrorWind)))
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
 const m=mirror
 if(debug)traceZone(7,'冰鏡遁',m.x,m.y,mirrorRange.rx,mirrorRange.ry,'<'+mirrorRange.height,'oval')
 mirror=null;mirrorBurst={x:m.x,y:m.y,life:.34}
 eachFoe(()=>{
  if(enemy.height<mirrorRange.height&&Math.hypot((tx-m.x)/mirrorRange.rx,(ty-m.y)/mirrorRange.ry)<=1)
   iceStrike(12,false,Math.sign(tx-m.x)||m.dir)
 })
}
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
function mist(g,from,to,Y,time){
 g.save();g.translate(from,Y)
 for(let i=0;i<30;i++){
  const p=(i*.381+time*2)%1
  g.globalAlpha=.7*Math.sin(Math.PI*p)
  g.fillStyle=i%2?'#70deff':'#e5fcff'
  g.fillRect((to-from)*p,-18-i*37%107+10*Math.sin(time*30+i),12+i%8*4,2+i%4)
 }
 g.restore()
}
function mirrorBlast(g,X,Y,p){
 g.save();g.translate(X,Y-70);g.globalAlpha=1-p
 for(let i=0;i<32;i++){
  g.save();g.rotate(i*2.4);g.translate(0,-(28+Math.sqrt(p)*(45+i%7*13)))
  crystal(g,3+i%6,12+i%5*5);g.restore()
 }
 g.restore()
}

// Electricity is independent from hit stun. Only successful rolls cancel actions.
const playerCharge={}
function electrify(target=playerCharge){
 Object.assign(target,{pulses:6,clock:0,lock:0})
}
// Only call on a confirmed lightning hit, independently of electrification.
function lightningHit(target=playerCharge){target.zapTime=.1}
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
  if(target===playerCharge){
   cast=null;clearInput();stopMotion()
   run=atk=queued=last=0;guard=rush=moving=false
  }else{
   target.wind=target.swing=target.charge=target.guard=0
   target.walk=target.heavy=target.afterSwing=target.quake=false
  }
 }
}
// Two side arcs and an intermittent spark. Each travels only a short sector.
function electricArcs(dummy){
 const boss=dummy&&enemy.boss,h=boss?198:144,r=boss?49:35,frame=Math.floor(t*21)
 c.save();c.translate(dummy?tx:x,dummy?ty-enemy.height:y-z)
 c.lineJoin='round';c.lineCap='round'
 const count=Math.sin(t*7)>.1?3:2
 for(let j=0;j<count;j++){
  const side=j===1?-1:1
  const center=[.68,.41,.19][j]+.06*Math.sin(t*5+2*j)
  const angle=(j===2?1.2:.45)+.4*Math.sin(t*4+j)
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
 const q=dummy?enemy:playerCharge
 if(!q.lock&&!q.pulses&&!q.zapTime)return false
 if(dummy?(!duel||!enemy.hp||enemy.down||enemy.iceTime):(!hp||down||iceTime))return false
 const id=dummy?(enemy.boss?3:2):(monk?0:1)
 const pose=q.zapTime||q.lock&&!(dummy?enemy.height||enemy.broken:falling||broken)
 if(!pose){
  drawActor(dummy,opacity);electricArcs(dummy)
  return true
 }
 c.save();c.translate(dummy?tx:x,dummy?ty-enemy.height:y-z)
 const height=id===3?220:172
 if(pose){
  c.save();c.scale(dummy?enemy.face:f,1)
  if(opacity<1)c.globalAlpha=opacity
  if(dummy&&enemy.sentinel)sentinelSprite(c,q.zapTime?26:27)
  else if(dummy&&enemy.scorpion)scorpSprite(c,q.zapTime?26:27)
  else if(dummy&&enemy.archer)bowSprite(c,q.zapTime?21:20)
  else if(!dummy&&raika)raiSprite(c,q.zapTime?33:32)
  else sprite(c,(q.zapTime?61:57)+id)
  c.restore()
 }
 if(q.lock&&!q.zapTime)label('麻痺',0,-height-8,15,'#ffdf74')
 c.restore()
 return true
}

let raika=false
function selectFighter(i){monk=i===1;raika=i===2}
const raiSlashes=[9,10,11,40,41]
const raiDamage=[5,5,6,6,14]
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

// The guard check belongs to the crossing, not the delayed hit.
const thunderSkill=['居合・迅雷',20,.63]
const thunderMoving=()=>cast?.n===8&&cast.time>=.18&&cast.time<.25
const thunderPose=age=>age<.18?42:age<.29?43:age<.46?44:45
function thunderCommand(i){
 // Accept an early follow-up during hit-stop, but never fire it on the ground.
 if(cast?.n===13&&i===4&&(held[6]||prefix)&&!z){
  cast.follow=true
  return true
 }
 if(z>0&&i===4&&(held[6]||prefix)&&!finishTime){
  if(!cast||cast.n===13){
   clearInput()
   startCast(14,f)
  }
  return true
 }
 if(i===6){prefix=.4;dirTime=finishTime=0;return true}
 if(i===5&&(prefix||held[6])){finishTime=.4;prefix=dirTime=0;return true}
 if(i===4&&finishTime){
  finishTime=prefix=dirTime=0
  if(cast||z||v>0)pending={n:10,face:f,ttl:.8}
  else startCast(10,f)
  return true
 }
 if(i<4&&(prefix||held[6])){
  dirTime=.4;dirKey=i;return !!cast
 }
 const side=dirTime?dirKey:held[6]?[0,2,1,3].find(k=>held[k]):undefined
 if(i!==4||side===undefined)return !!cast
 prefix=dirTime=0
 const n=side===0?13:side===2?9:8,face=n===8?(side===3?1:-1):f
 if(cast||z||v>0)pending={n,face,ttl:.8}
 else startCast(n,face)
 return true
}
function thunderTick(b){
 if(b.time<.18||b.hit)return
 if(!b.finished){
  const from=x
  x=clamp(b.origin+b.dir*250*Math.min(1,(b.time-.18)/.06),66,1214)
  if(debug)traceZone(8,'迅雷',(b.origin+x)/2,y,Math.abs(x-b.origin)/2+foeBox(enemy).half,36,'<105','box','lock')
  eachFoe(()=>{
   if(!enemy.hp||enemy.down||enemy.protect||enemy.height>=105||Math.abs(ty-y)>=36||b.marks.has(enemy))return
   if((tx-from)*b.dir<-foeBox(enemy).half||(tx-x)*b.dir>foeBox(enemy).half)return
   b.marks.set(enemy,!(duel&&defend(enemy,'block',b.dir)))
  })
  b.finished=b.time>=.24
 }
 if(b.time<.46)return
 b.hit=true
 eachFoe(()=>{
  if(!b.marks.get(enemy)||!enemy.hp||enemy.down||enemy.protect)return
  if(debug)traceZone(enemy,'迅雷命中',tx,ty,foeBox(enemy).half,foeBox(enemy).depth,'鎖定','oval')
  land(24,15,0,b.dir,0,false,'pierce')
  if(enemy.hp){lightningHit(enemy);electrify(enemy)}
 })
}
function thunderFX(g,X,Y,dir,age,distance){
 g.save();g.translate(X,Y-67);g.scale(dir,1)
 const dash=age>=.18,flash=age>=.46
 if(dash&&!flash)for(let i=1;i<=3;i++){
  g.save();g.globalAlpha=.26/i;g.translate(-distance*i/4,67);raiSprite(g,43);g.restore()
 }
 const fade=flash?Math.max(0,(.63-age)/.17):1
 const length=dash?distance+60:18+age*160,tip=dash?53:29
 const beat=Math.floor(age*36),pulse=flash?fade*fade:0
 g.globalCompositeOperation='lighter'
 // A shallow rising sweep curls back down at the leading edge.
 const sweep=u=>{
  if(!dash)return [tip+length*(u-1),-5*Math.sin(Math.PI*u)]
  const h=Math.min(44,length*.144)
  if(u<=.8){
   const t=u/.8
   return [tip-length+length*.91*t,h*(.45-1.76*t+.76*t*t)]
  }
  const t=(u-.8)*5,r=1-t
  return [tip+length*(-.09*r*r*r+.18*r*r*t+.06*r*t*t-.16*t*t*t),
          h*(-.55*r*r*r-1.65*r*r*t-.69*r*t*t+.58*t*t*t)]
 }
 thunderTrail(g,sweep,beat,fade,pulse,dash)
 g.restore()
}
// Shared tapered blade core, gold filaments, forked discharges and tip flare.
function thunderTrail(g,sweep,beat,fade,pulse,dash=true,thickness=1){
 g.save()
 const path=Array.from({length:65},(_,j)=>sweep(j/64))
 for(const [width,offset,color,opacity] of [[13,0,'#7027ff',.25],[6,0,'#9d56ff',.58],[1.6,0,'#fff7d1',1],[.65,-9,'#dcb6ff',.8],[.5,7,'#ffda76',.85]]){
  g.globalAlpha=opacity*fade;g.fillStyle=color;g.beginPath()
  for(const side of [1,-1])for(let j=0;j<=64;j++){
   const i=side===1?j:64-j,u=i/64,[px,py]=path[i]
   const [ax,ay]=path[Math.max(0,i-1)],[bx,by]=path[Math.min(64,i+1)]
   const k=dash?Math.pow(u,.78)*Math.min(1,(1-u)*6)*1.35:Math.sin(Math.PI*u)
   const d=k*(offset+side*width*thickness*(1+pulse*.55))/Math.hypot(bx-ax,by-ay)
   const X=px-(by-ay)*d,Y=py+(bx-ax)*d
   if(!j&&side===1)g.moveTo(X,Y);else g.lineTo(X,Y)
  }
  g.fill()
 }
 if(dash)for(let i=0;i<7;i++){
  const u=(i+.5)/7,[X,Y]=sweep(u),[ax,ay]=sweep(u-.046),[bx,by]=sweep(u+.046),sign=i%2?1:-1
  const h=sign*(9+7*Math.sin(i*31+beat))
  g.globalAlpha=fade*.85;g.strokeStyle=i%3?'#d2b5ff':'#ffe891';g.lineWidth=1.2
  g.beginPath();g.moveTo(ax,ay);g.lineTo(X,Y+h);g.lineTo(X-5,Y+h+sign*3);g.lineTo(bx,by+h*1.45);g.stroke()
 }
 g.translate(...sweep(dash?1:.72))
 g.globalAlpha=fade;g.fillStyle='#fff2ab'
 for(let i=0;i<8;i++){
  g.rotate(Math.PI/4)
  const ray=(i%2?6:14)*(1+2*pulse)
  g.beginPath();g.moveTo(0,-1.6);g.lineTo(ray,0);g.lineTo(0,1.6);g.fill()
 }
 g.restore()
}

const returnSkill=['居合・閃雙返',40,1.5]
const returnDuration=.86
const cutTimes=[.20,.42]
const flipStart=.27
const returnIntangible=()=>cast?.n===9&&cast.active&&cast.time<cutTimes[1]
const returnHidden=()=>cast?.n===9&&cast.active&&cast.time<.2
function returnPose(b){
 if(!b.active)return Math.floor(b.time*3)%2?47:46
 return b.time<flipStart?48:b.time<cutTimes[1]?29:b.time<.58?48:b.time<.74?44:45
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
function triggerReturn(sourceX){
 if(cast?.n!==9||cast.active||cast.time>=returnSkill[2])return false
 const cost=freeMP()?0:returnSkill[1]
 if(mp<cost)return false
 mp-=cost
 const dir=Math.sign(sourceX-x)||f,origin=x
 Object.assign(cast,{active:true,paid:cost,time:0,duration:returnDuration,origin,dir,cuts:0})
 clearInput();x=clamp(origin+dir*300,66,1214)
 f=Math.sign(sourceX-x)||-dir
 message('閃雙返')
 return true
}
function returnTick(b){
 if(!b.active)return
 while(b.cuts<2&&b.time+1e-9>=cutTimes[b.cuts]){
  if(debug)traceZone(9,'閃雙返 '+(b.cuts+1),(b.origin+x)/2,y,Math.abs(b.origin-x)/2+44,90,'≤135')
  b.cuts++
  eachFoe(()=>{
   if(tx<Math.min(b.origin,x)-44||tx>Math.max(b.origin,x)+44||Math.abs(ty-y)>90||enemy.height>135||enemy.down)return
   const before=enemy.hp
   land(22,0,0,f,0,false,'break')
   // A guarded hit only breaks guard. KO and practice targets keep their own states.
   if(b.cuts===2&&duel&&enemy.hp>0&&enemy.hp<before){
    enemy.down=.66;enemy.protect=.88
    enemy.height=enemy.vy=enemy.flyX=enemy.recoil=enemy.broken=0
    enemy.wind=enemy.swing=enemy.charge=enemy.pressure=0
    enemy.walk=enemy.heavy=enemy.quake=enemy.afterSwing=false
   }
  })
 }
}
function returnFX(g,X,Y,b){
 if(!b.active||b.time<.2||b.time>.64)return
 g.save();g.translate((b.origin+X)/2,Y-70)
 const span=Math.abs(b.origin-X)/2+44
 for(let i=0;i<2;i++){
  const p=(b.time-cutTimes[i])/.22
  if(p<0||p>=1)continue
  g.save();g.scale(b.dir,i?-1:1);g.globalAlpha=1-p
  for(const width of [14,4]){
   g.fillStyle=width===14?'#f4a646':'#fffbe3'
   g.beginPath();g.moveTo(-span,-62)
   g.quadraticCurveTo(0,40+width,span,55)
   g.quadraticCurveTo(0,40-width,-span,-62);g.fill()
  }
  g.restore()
 }
 g.restore()
}
function practiceShot(){
 const dir=Math.sign(x-tx)||-f
 shots.push({hostile:true,ice:nextIce,x:tx,y:ty,dir,slope:0})
 nextIce=!nextIce
}
function incomingShot(s,dt){
 const prev=s.x
 s.x+=speedX(s)*dt;s.y+=speedY(s)*dt
 if(!playerInvulnerable()&&!down&&z<96&&Math.abs(y-s.y)<34&&
    (x-prev)*s.dir>=-34&&(x-s.x)*s.dir<=34){
  if(defend(null,'block',s.dir))return false
  if(stormArmor(s.ice?12:21))return false
  cast=null;clearInput();stopMotion();atk=queued=run=0;guard=rush=false
  hp=Math.max(0,hp-(s.ice?12:21));stun=.2
  if(s.ice){iceTime=ICE_DURATION;held=[]}
  if(!hp)round='落敗'
  return false
 }
 return s.x>0&&s.x<1280
}

// The draw fixes the target list. Charge is consumed only at the sheath click.
const stormArt=new Image()
stormArt.src='raika-storm.png'
const stormSkill=['奧義・千雷一瞬',65,1.48]
const stormRange={rx:190,ry:70}
const stormPose=a=>a<.65?50:a<.95?51:a<1.15?52:53
function stormArmor(amount,heavy=false){
 if(cast?.n===12){
  if(heavy||cast.time>=2.1)return false
 }else if(cast?.n!==10||cast.hit||(heavy&&!cast.marks))return false
 hp=Math.max(0,hp-amount)
 if(!hp){cast=null;round='落敗'}
 return true
}
function stormTick(b){
 const {rx,ry}=stormRange
 const inside=(dx,dy)=>Math.hypot(dx/rx,dy/ry)<=1
 if(!b.marks&&b.time>=.65-1e-9){
  if(debug)traceZone(10,'千雷一瞬',x,y,rx,ry,'<152','oval','lock')
  b.marks=new Map()
  clearProjectiles(inside)
  eachFoe(()=>{
   if(enemy.hp&&!enemy.protect&&!enemy.down&&enemy.height<152&&inside(tx-x,ty-y))
    b.marks.set(enemy,{x:tx,y:ty-enemy.height})
  })
 }
 if(!b.marks||b.hit)return
 const click=b.time>=1.15-1e-9
 eachFoe(()=>{
  const mark=b.marks.get(enemy)
  if(!mark||!enemy.hp)return
  mark.x=tx;mark.y=ty-enemy.height
  if(!click||enemy.protect||enemy.down)return
  if(debug)traceZone(enemy,'千雷命中',tx,ty,foeBox(enemy).half,foeBox(enemy).depth,'鎖定','oval')
  mark.bolt=enemy.pulses>0
  land(mark.bolt?90:45,110,620,Math.sign(tx-x)||b.dir,0,false,'pierce',164)
  lightningHit(enemy)
 })
 if(click)b.hit=true
}
function stormVeil(g,a){
 g.save()
 g.fillStyle='#10072c'
 g.globalAlpha=.56*Math.min(1,a/.35,Math.max(0,(1.42-a)/.32))
 g.fillRect(0,0,1280,720)
 g.restore()
}
function stormRing(g,X,Y,a,scale=1){
 if(a>=.96)return
 const {rx,ry}=stormRange
 g.save();g.translate(X,Y);g.scale(scale,scale)
 g.globalAlpha=Math.min(1,a*4,(.96-a)*4)
 function stroke([p,q],w,color){
  g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke()
 }
  for(let j=0;j<2;j++){
   g.beginPath();g.ellipse(0,0,rx-j*8,ry-j*3,0,0,7)
   g.strokeStyle=j?'#ffc45b':'#8656f3';g.lineWidth=j?1:3;g.stroke()
  }
  for(const dir of [-1,1]){
   const head=dir*a*26+(dir<0?Math.PI:0),beat=Math.floor(a*32)
   let last
   for(let i=0;i<=38;i++){
    const u=i/38,angle=head-dir*1.95*u
    const r=(dir>0?.98:.86)+.042*Math.sin(i*13.7+beat)*Math.sin(u*Math.PI)
    const pt=[rx*r*Math.cos(angle),ry*r*Math.sin(angle)]
    if(last){
     stroke([last,pt],8*(1-u)+.2,'#8656f39c')
     stroke([last,pt],3*(1-u)+.2,'#b891ff')
    }
    last=pt
   }
  }
  for(let i=0;i<24;i++){
   const angle=i*Math.PI/12+a*1.5
   stroke([[rx*Math.cos(angle),ry*Math.sin(angle)],[(rx-14)*Math.cos(angle),(ry-5)*Math.sin(angle)]],2,'#d09aff')
  }
 g.restore()
}
function stormFX(g,X,Y,b,scale=1){
 const a=b.time,frame=Math.floor(a*26),{rx,ry}=stormRange
 g.save();g.translate(X,Y);g.scale(scale,scale)
 g.globalCompositeOperation='lighter'
 function stroke(points,width,color){
  g.beginPath();g.moveTo(...points[0])
  for(let j=1;j<points.length;j++)g.lineTo(...points[j])
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function blade(x,y,r,len,w){
  g.save();g.translate(x,y);g.rotate(r)
  for(const [k,color] of [[4,'#5325b8'],[1.6,'#ffb639'],[.7,'#fffbea']]){
   g.fillStyle=color;g.beginPath();g.moveTo(-len,0);g.lineTo(0,-w*k);g.lineTo(len,0);g.lineTo(0,w*k);g.fill()
  }
  g.restore()
 }
 if(a<.96){
  g.globalAlpha=Math.min(1,a*4,(.96-a)*4)
  if(a<.65){
   const h=(g===c?21:25)*b.dir
   for(let i=0;i<10;i++){
    const r=(1-(a*2+i*.317)%1),angle=i*2.4
    const dx=Math.cos(angle)*r*rx,dy=Math.sin(angle)*r*ry
    blade(h+dx,-43+dy,Math.atan2(dy,dx),10+r*12,1)
    if(a>.35&&i%3===0){
     const path=[[h,-43]]
     for(let j=1;j<=7;j++)path.push([h+dx*j/7,-43+dy*j/7+Math.sin(j*35+frame+i)*8])
     stroke(path,3,'#4e1969');stroke(path,1.5,'#ffc44c')
    }
   }
   blade(h,-43,0,15+44*a,2);blade(h,-43,1.57,26*a,1.5)
  }else blade(0,-54,-.035*b.dir,rx,2.5*(.96-a)*4)
 }
 for(const mark of b.marks?.values()||[]){
  const u=(mark.x-X)/scale,v=(mark.y-Y)/scale
  if(a<1.15){
   for(let j=0;j<3;j++){
    const k=clamp((a-.65-j*.11)*12,0,1)
    if(!k)continue
    g.globalAlpha=.95-.4*k
    blade(u,v-78+13*j,[-.83,.69,-.23][j],k*92,2)
   }
  }else{
   g.globalAlpha=clamp((1.48-a)*3,0,1)
   for(let j=0;j<8;j++){
    const angle=j*.7854,r=18+(a-1.15)*248
    blade(u+Math.cos(angle)*r,v-65+Math.sin(angle)*r,angle,23,2)
   }
   if(mark.bolt){
    const path=[]
    for(let j=0;j<=18;j++)path.push([u+(j===18?0:Math.sin(j*67+frame)*20),v-35-(18-j)*43])
    stroke(path,21,'#391278');stroke(path,8,'#a668ff');stroke(path,3,'#fffad1')
   }
  }
 }
 if(a>=1.15){g.globalAlpha=Math.max(0,1-(a-1.15)*5);blade((g===c?22:32)*b.dir,-57,0,87,2);blade((g===c?22:32)*b.dir,-57,1.57,47,2)}
 g.restore()
}

// 凝霜俱寂: cast time includes the windup and the return to idle.
const silenceArt=new Image()
silenceArt.src='frost-silence.png'
const silenceRadiusY=126
function silenceTick(b,dt){
 const elapsed=b.time-.6
 if(elapsed< -1e-8)return
 const pull=Math.max(0,Math.min(elapsed,1.5)-Math.max(0,elapsed-dt))
 const due=Math.min(6,Math.floor((elapsed+1e-8)/.3)+1)
 const first=b.nextHit
 b.nextHit=due
 if(debug&&first<due)traceZone(12,'凝霜俱寂 '+due,x,y,340,silenceRadiusY,'<152','oval')
 if(!pull&&first>=due)return
 eachFoe(()=>{
  if(round||!enemy.hp||enemy.protect||enemy.down||enemy.height>=152)return
  const dx=tx-x,dy=ty-y
  if(Math.hypot(dx/340,dy/silenceRadiusY)>1)return
  if(duel&&pull){
   const d=Math.hypot(dx,dy)
   if(d>60){
    const fraction=Math.min(d-60,116*pull)/d
    tx-=dx*fraction;ty-=dy*fraction
   }
  }
  for(let j=first;j<due&&enemy.hp;j++){
   const blocked=duel&&guardFaces(Math.sign(dx)||f),final=j===5
   // Only this attack may hit a frozen target without shattering it.
   if(!blocked)enemy.iceTime=0
   const pause=freeze // No hit-stop between scheduled pulses.
   const refund=final&&!blocked&&(b.refunded||0)<20?5:0
   b.refunded=(b.refunded||0)+refund
   land(final?25:3,0,0,Math.sign(dx)||f,refund,false,final?'break':'block')
   freeze=pause
   if(duel&&!blocked){
    enemy.recoil=0
    freezeFoe(enemy)
    enemy.silenceDamage=final?25:3
    enemy.silenceFlash=.2
   }
  }
 })
}
function silenceFX(ctx,X,Y,time,scale=1,staff=false,preview=false){
 const pi=Math.PI,clamp=n=>Math.max(0,Math.min(1,n))
 ctx.save();ctx.translate(X,Y);ctx.scale(scale,scale)
 if(staff)chill(81,-114,time+.4)
 else magic(time-.6)
 ctx.restore()
 function ring(x,y,r,h,c,w=1){ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,pi*2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 function poly(points,fill,stroke,width=1){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 }
 function hex(y,r,angle=0){
  const pts=Array.from({length:6},(_,j)=>[r*Math.sin(j*pi/3+angle),y-r*Math.cos(j*pi/3+angle)])
  poly(pts,'#57bcff20','#93edffcc',2)
  for(let j=0;j<6;j++)poly([[0,y],pts[j],pts[(j+1)%6]],j%2?'#9deaff20':'#1264bf33','#79ceff88')
 }
 function flake(k){
  ctx.save()
  for(let i=0;i<6;i++){
  ctx.rotate(pi/3)
  const end=[249,300,267,300,244,288][k]
  poly([[-13,-36],[-6,-end],[0,-end-24],[6,-end],[13,-36]],'#50aaff66','#ccfaff',2)
  for(let sign of [-1,1]){
  ctx.save();ctx.scale(sign,1)
  for(let j=0;j<[1,4,2,3,1,3][k];j++){
  let y=90+j*42,w=[52,48+j*6,73,80-j*18,95,36][k]
  poly([[0,-y],[w,-y-w],[w-6,-y-w+24],[0,-y+16]],'#92eeff73','#89ddffc9',2)
  if(k===3||k===5){ctx.save();ctx.translate(w,-y-w);hex(0,k===3?15:24);ctx.restore()}
  }
  ctx.restore()
  }
  hex(-end,[78,27,60,23,84,40][k],k%2*pi/6)
  if(k===4||k===2||k===0)hex(-end,40,pi/6)
  }
  hex(0,102,pi/6);hex(0,70);ctx.restore()
 }
 function lotus(s){
  let b=clamp((s-1.22)/.28),age=s-1.5
  if(!b)return
  ctx.save();ctx.globalCompositeOperation='source-over'
  for(let layer=0;layer<3;layer++){
  let n=6-layer,p=1-(1-clamp((b-layer*.12)/(1-layer*.12)))**3
  if(!p)continue
  for(let i=-n;i<=n;i++){
  ctx.save();ctx.rotate((i+(layer===1?.35:0))*(.13+p*.12))
  const h=p*(271-layer*62-Math.abs(i)*8+(i%2===0?9:-7)),w=p*(42-layer*5)
  const root=[0,0],tip=[0,-h],mid=[0,-h*.62],L=[-w,-h*.57],R=[w,-h*.57],a=[-w*.59,-h*.81],z=[w*.59,-h*.81]
  const grad=ctx.createLinearGradient(0,0,0,-h);grad.addColorStop(0,'#143593');grad.addColorStop(.48,'#167ddc');grad.addColorStop(.8,'#68e4ff');grad.addColorStop(1,'#f4ffff')
  poly([root,L,a,tip,z,R],grad,'#acffff',1.6)
  poly([root,L,mid],'#635fff77','#9fcfff88');poly([root,R,mid],'#9afaff66','#daffff88')
  poly([L,a,mid],'#e1ffff66');poly([a,tip,mid],'#ffffff99');poly([mid,tip,z],'#1c86e480');poly([mid,z,R],'#aafaff77')
  poly([root,[2,-h*.7],tip,[-1,-h*.75]],'#efffff')
  for(let side of [-1,1])poly([[0,-h*.47],[side*w*.82,-h*.68],[0,-h*.51]],'#ddffff88')
  ctx.restore()
  }}
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<46;i++){
  let a=i*2.4,r=(110+i*23%140)*b+Math.max(0,age)*156
  ctx.save();ctx.translate(Math.sin(a)*r,-Math.abs(Math.cos(a))*r);ctx.rotate(a)
  let h=3+5*Math.sin(i*7+s*14)**2
  poly([[0,-h],[2,0],[0,h],[-2,0]],'#a4f3ff');ctx.restore()
  }
  ctx.restore()
 }
 function magic(s){
  ctx.save();ctx.globalAlpha=clamp((s+.6)*3)*clamp((2.05-s)*2);ctx.globalCompositeOperation='lighter'
  ctx.save();ctx.scale(1,(preview?38.5:silenceRadiusY)/340);ctx.rotate(s*.72)
  ring(0,0,340,340,'#569ed477',2)
  let phase=Math.max(0,s/.3),k=Math.min(5,Math.floor(phase)),mix=k===5?0:clamp((phase-k-.65)/.35),alpha=ctx.globalAlpha
  ctx.globalAlpha=alpha*(1-mix)*.83;flake(k)
  if(mix){ctx.globalAlpha=alpha*mix*.83;flake(k+1)}
  ctx.restore()
  for(let i=0;i<85;i++){let r=330*(1-((s+2+i*.317)%1)),a=i*5+s*3;ctx.fillStyle='#9fdeff99';ctx.fillRect(Math.cos(a)*r,Math.sin(a)*r*(preview ? .105 : silenceRadiusY/340)-100*(1-r/330),3,3)}
  lotus(s)
  if(s>=1.5){
   const p=clamp((s-1.5)/.45)
   ctx.save();ctx.globalAlpha=.31*Math.sin(Math.PI*Math.sqrt(p))
   for(let j=0;j<32;j++){
    const a=j*2.4,r=(.25+.66*Math.sqrt((j+1)/32))*(.44+.65*Math.sqrt(p))
    const px=Math.cos(a)*r*320,py=Math.sin(a)*r*(preview?38:silenceRadiusY)-p*(24+j%5*14)
    ctx.save();ctx.translate(px,py);ctx.scale(1,.34+p*.33)
    const w=32+42*p+j%4*7,mist=ctx.createRadialGradient(0,0,0,0,0,w)
    mist.addColorStop(0,'#e5ffff');mist.addColorStop(.48,'#96eaff70');mist.addColorStop(1,'#76bdff00')
    ctx.fillStyle=mist;ctx.fillRect(-w,-w,w*2,w*2);ctx.restore()
   }
   ctx.restore()
  }
  ctx.restore()
 }

 function chill(x,y,t){
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter'
  const glow=ctx.createRadialGradient(0,0,0,0,0,25)
  glow.addColorStop(0,'#b0ffff99');glow.addColorStop(1,'#179eff00');ctx.fillStyle=glow;ctx.fillRect(-26,-26,52,52)
  for(let j=0;j<3;j++){
  ctx.beginPath()
  for(let n=0;n<=36;n++){
  const q=n/36,a=q*5+t*5+j*2.1,dx=Math.sin(a)*(6+q*15)+q*9,dy=-q*47+Math.cos(a)*4
  if(n)ctx.lineTo(dx,dy);else ctx.moveTo(dx,dy)
  }
  ctx.strokeStyle='#8adfff26';ctx.lineWidth=5;ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle='#dfffff85';ctx.stroke()
  }
  for(let j=0;j<17;j++){
  let u=(t*1.3+j*.618)%1
  ctx.globalAlpha=Math.sin(Math.PI*u);ctx.fillStyle='#bcffff';ctx.fillRect(Math.cos(j*7+u*3)*(7+22*u),9-u*53,2,2)
  }
  ctx.restore()
 }
}

// 雷鳴：昇月 and its airborne follow-up share the same four approved frames.
const moonArt=new Image()
moonArt.src='rai-moon.png'
const moonSkills=[['雷鳴・昇月',15,.39],['雷鳴・落霞',25,Infinity]] // 落霞 ends on landing plus recovery.
const moonRange={radius:140,half:Math.PI/6}
const waveRange={offset:48,rx:135,ry:65}
const diveSlope=Math.tan(55*Math.PI/180)
let spentDive=false
function moonPose(b){
 if(b.n===13)return b.time<.15?54:55
 return b.landed?54:b.time<.12?56:57
}
function moonContact(amount,rule,lift=0,flight=0){
 const blocked=duel&&guardFaces(f)
 land(amount,0,lift,f,0,false,rule,flight)
 if(blocked||!enemy.hp)return false
 lightningHit(enemy);electrify(enemy)
 return true
}
function risingMoon(b){
 if(b.follow&&b.hit&&z>=48){
  b.follow=false;clearInput();startCast(14,b.dir)
  return
 }
 if(b.hit||b.time<.15-1e-8)return
 b.hit=true;v=655;airSpeed=f*125
 const sector=(d,l,h)=>d>=0&&Math.hypot(d,l)<=moonRange.radius&&l<=d*Math.tan(moonRange.half)+1e-8&&h<150
 if(debug)traceZone(13,'昇月',x,y,moonRange.radius,moonRange.radius*Math.sin(moonRange.half),'<150','sector','hit',f)
 clearProjectiles(sector)
 eachFoe(()=>{
  if(enemy.hp&&!enemy.down&&!enemy.protect&&sector((tx-x)*f,Math.abs(ty-y),enemy.height))
   moonContact(22,'break',605,90)
 })
}
// Use the portion of this frame after the hover. Clamp travel to the actual floor intersection.
function diveMotion(b,dt){
 const drop=Math.min(z,Math.min(dt,Math.max(0,b.time+dt-.12))*910)
 x=clamp(x+f*drop/diveSlope,66,1214)
 z-=drop
}
function sunset(b){
 if(b.landed||b.time<.12-1e-8)return
 const slash=(d,l,h)=>d>=-25&&d<=111&&l<=44&&h>=z-104&&h<=z+92
 if(debug)traceZone(14,'落霞',x+43*f,y,68,44,Math.max(0,Math.ceil(z-104))+'–'+Math.floor(z+92))
 clearProjectiles(slash)
 eachFoe(()=>{
  if(!enemy.hp||enemy.down||enemy.protect)return
  if(!b.struck.has(enemy)&&slash((tx-x)*f,Math.abs(ty-y),enemy.height)){
   b.struck.add(enemy)
   if(moonContact(16,'block')&&duel&&enemy.height>0&&!enemy.down){
    b.drag.add(enemy);enemy.flyX=0
   }
  }
  if(b.drag.has(enemy)&&enemy.hp&&!enemy.down){
   // Bring airborne victims down with the blade before the normal landing protection begins.
   enemy.height=z;enemy.vy=z?30:0
  }
 })
 if(z)return
 b.landed=true;b.impact=b.time;b.duration=b.time+.23
 const wave=(d,l,h)=>Math.hypot((d-waveRange.offset)/waveRange.rx,l/waveRange.ry)<=1&&h<=110
 if(debug)traceZone('wave','落霞震波',x+f*waveRange.offset,y,waveRange.rx,waveRange.ry,'≤110','oval')
 clearProjectiles(wave)
 eachFoe(()=>{
  if(!enemy.hp||enemy.down||enemy.protect||!wave((tx-x)*f,ty-y,enemy.height))return
  if(moonContact(14,'break')&&duel&&!enemy.down){
   enemy.height=enemy.vy=enemy.flyX=enemy.recoil=0
   enemy.down=.66;enemy.protect=.88
  }
 })
}
function moonFX(g,X,Y,dir,b){
 g.save();g.translate(X,Y);g.scale(dir,1)
 const age=b.time
 function stroke(points,color,width){
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
  g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function bolt(points){
  stroke(points,'#8127ec99',7);stroke(points,'#e4bdff',3);stroke(points,'#fff9be',1.5)
 }
 g.lineJoin='round';g.globalCompositeOperation='lighter'
 if(b.landed){
  const p=clamp((age-b.impact)/.23,0,1)
  g.translate(waveRange.offset,0)
  // Three delayed fronts share one landing hit.
  for(let i=0;i<3;i++){
   const t=(p-.14*i)/(1-.14*i)
   if(t<=0)continue
   const radius=Math.sqrt(t),phase=i*2+Math.floor(age*50)
   const edge=(a,r=1)=>[waveRange.rx*radius*r*Math.cos(a),waveRange.ry*radius*r*Math.sin(a)]
   const points=Array.from({length:97},(_,k)=>edge(k*Math.PI/48,1+.038*Math.sin(k*13+phase)+.022*Math.cos(k*31)))
   g.globalAlpha=(1-t*t)*.85
   stroke(points,'#6829eb88',7-i)
   stroke(points,i===1?'#ffda73':'#dfbcff',1.8)
   for(let k=0;k<8;k++){
    if(k%2!==i%2)continue
    const a=k*Math.PI/4+i*.28
    const [px,py]=edge(a),h=(1-t)*(14+22*Math.abs(Math.sin(k*4+phase)))
    bolt([edge(a,.8),[px+6,py-h*.68],[px,py-h*.53],[px+12,py-h]])
   }
  }
 }else if(b.n===13&&age>=.15){
  const p=clamp((age-.15)/.24,0,1)
  const sweep=u=>{
   const a=.55-(1.36+.64*Math.min(1,p*3))*u
   const r=120+15*Math.sin(Math.PI*u)
   return [r*Math.cos(a),-54+r*Math.sin(a)]
  }
  thunderTrail(g,sweep,Math.floor(age*42),1-p*p,.35*(1-p),true,1.55)
 }else if(b.n===14&&age>=.12){
  const sweep=u=>[-86+154*u+58*Math.sin(Math.PI*u),-193+192*u-25*Math.sin(Math.PI*u)]
  thunderTrail(g,sweep,Math.floor(age*48),1,.28,true,1.55)
 }else{
  const lift=b.n===13?22:132
  bolt([[-16,-lift],[3,-lift-9],[8,-lift+3],[33,-lift-6]])
 }
 g.restore()
}
