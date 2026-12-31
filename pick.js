function createPicker(back){
 const pane=$('#pick'),g=$('#demo').getContext('2d'),avatar=$('#faceIcon').getContext('2d')
 const axes=['控場','單體','群攻','遠程','近戰']
 const emberOrder=[0,1,2,4,3]
 const emberNames=emberOrder.map(i=>(i===4?barrageSkill:skills[i])[0])
 const stats=$('#stats')
 function point(i,r){const a=i*Math.PI*.4;return [r*Math.sin(a),-r*Math.cos(a)]}
 const poly=rs=>rs.map((r,i)=>point(i,r).join(',')).join(' ')
 const monkNames=iceSkills.map(skill=>skill[0])
 let names=emberNames
 function setHero(value){
  selectFighter(Number(value))
  pane.classList.toggle('thunder',raika)
  $('#raiSlot').setAttribute('aria-pressed',String(raika))
  const scores=raika?[2,4,3,1,5]:monk?[5,3,3,4,3]:[3,4,5,3,4]
  names=raika?[thunderSkill[0],returnSkill[0],moonSkills[0][0],moonSkills[1][0],stormSkill[0]]:monk?monkNames:emberNames
  pane.classList.toggle('ice',monk)
  $('#fighterName').innerHTML=raika?'<b>霆</b> RAIKA':monk?'<b>凜</b> FREEZEL':'<b>燼</b> EMBER'
  $('#demo').setAttribute('aria-label',raika?'霆的刀招展示':monk?'凜的招式展示':'燼的招式展示')
  $('#monkSlot').setAttribute('aria-pressed',String(monk))
  $('#emberSlot').setAttribute('aria-pressed',String(!monk&&!raika))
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
  n=names===emberNames?emberOrder[slot]:slot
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
  if(raika){
   g.save();g.fillStyle='#100b1999';g.beginPath();g.ellipse(220,247,79,10,0,0,7);g.fill();g.restore()
   if(n===0){
    const age=(t-.45)*.39
    g.save();g.translate(220,247)
    if(age>=0&&age<thunderSkill[2]){
     thunderFX(g,0,0,1,age,Math.min(170,Math.max(0,(age-.18)*2850)))
     raiSprite(g,thunderPose(age))
    }else raiSprite(g,0)
    g.restore();return
   }
   if(n===2||n===3){
    const age=(t-.43)*.51,up=n===2
    const active=age>=0&&age<(up ? .91 : .86)
    const a=up?age-.15:age-.32
    const lift=up?Math.max(0,410*a-540*a*a):Math.max(0,Math.min(80,age*415,80-400*Math.max(0,a)))
    const b=up?{n:13,time:age}:{n:14,time:a+.12,landed:a>=.2,impact:.32}
    g.save();g.translate(220,247-lift)
    raiSprite(g,!active?0:up&&age>.39?5:!up&&a<-.12?5:moonPose(b))
    if(active&&(up?age<=.39:a>=-.12&&a<.43))moonFX(g,0,0,1,b)
    g.restore();return
   }
   if(n===4){
    const age=(t-.32)*.66
    const active=age>=0&&age<stormSkill[2]
    g.save();g.translate(220,247)
    if(active)stormRing(g,0,0,age,.59)
    raiSprite(g,active?stormPose(age):0)
    g.restore()
    if(active)stormFX(g,220,247,{time:age,dir:1,marks:age>=.65?[{x:308,y:233,bolt:true}]:[]},.59)
    return
   }
   if(n===1){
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
  if(monk&&n===4){
   const age=t-.23
   g.save();g.translate(220,247)
   const active=age>=0&&age<iceSkills[4][2]
   if(active)silenceFX(g,0,0,age,.56,false,true)
   g.fillStyle='#0b090a77';g.beginPath();g.ellipse(0,0,62,8,0,0,Math.PI*2);g.fill()
   const pose=active?icePose(12,age):0
   sprite(g,pose,1.07)
   if(pose===102)silenceFX(g,0,0,age,1,true)
   g.restore();return
  }
  if(monk){
   const clock=(t-.52)*.59,skill=iceSkills[n],age=clock-skill[4]
   const active=clock>=0&&clock<skill[2]
   g.save();g.translate(220,247)
   g.fillStyle='#0b090a77';g.beginPath();g.ellipse(0,0,68,10,0,0,7);g.fill()
   if(n===3&&age>=0){
    const offset=136*mirrorProgress(age)
    if(age<.92)drawMirror(g,-offset,0,1)
    else if(age<1.26)mirrorBlast(g,-offset,0,(age-.92)/.34)
    if(age<.25)mist(g,-offset,0,0,age)
   }
   sprite(g,active?icePose(n+4,clock):Math.floor(t*3)%2,1.02)
   if(n===0&&active)snow(g,clock,55+95*Math.min(1,clock/.29),Math.sin(Math.PI*clock/.58))
   if(n===0&&age>=0)snow(g,t,76,.76)
   if(n===1&&age>=0)iceStar(g,42+age*465,-78,1,t)
   if(n===2&&age>=0&&age<.48)iceLotus(g,113,0,1,age)
   g.restore();return
  }
  const fire=(id,x,y,w,h,alpha=1,angle=0)=>fx(id,x,y,w,h,1,alpha,angle,g)
  const time=t-.46,duration=[1.42,1.18,1.66,1.85,1.7][n],p=time/duration
  const active=p>=0&&p<1
  const lift=active&&n===1?Math.sin(p*Math.PI)*76:0
  const dx=active&&n===2?-40*Math.sin(p*2*Math.PI):0
  if(n===3&&time>=0)lotusFloor(g,220,247,time-duration*lotus.wind/skills[3][2],.69)
  g.save();g.translate(220+dx,247)
  g.fillStyle='#0b090aad';g.beginPath();g.ellipse(0,0,86,10,0,0,7);g.fill()
  g.translate(0,-lift)
  const q=n===0?(p*3)%1:p
  if(active&&n===2&&time>.2)fire(0,-58,-64,258,134,.78)
  let drawn=false
  if(active&&n===1&&p>.49){drawn=drawChase(g,p>.68);$('#skillTitle').textContent='昇龍焰・追尾'}
  else if(active&&n<4)drawn=drawCast({n,time:n===2?time:skills[n][2]*q,duration:skills[n][2]},g)
  if(active&&n===4)drawn=drawBarrage(g,p*barrageSkill[2])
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
 $('#prevSkill').onclick=()=>change(-1)
 $('#nextSkill').onclick=()=>change(1)
 $('#emberSlot').onclick=()=>setHero(false)
 $('#raiSlot').onclick=()=>setHero(2)
 $('#monkSlot').onclick=()=>setHero(true)
 $('#pickBack').onclick=back
 $('#confirmPick').onclick=chapterMenu
 return {
  get active(){return !pane.hidden},
  open(){pane.hidden=false;setHero(raika?2:monk);frameId=requestAnimationFrame(preview)},
  close(){pane.hidden=true;if(frameId)cancelAnimationFrame(frameId)},
  key(e){
   if(e.repeat)return
   if((e.code==='Enter'||e.code==='Space')&&pane.contains?.(e.target)&&e.target.matches('button:focus-visible'))return
   const action={Digit1:()=>setHero(false),Digit2:()=>setHero(true),Digit3:()=>setHero(2),ArrowLeft:()=>change(-1),ArrowRight:()=>change(1),Escape:back,Enter:chapterMenu,Space:chapterMenu}[e.code]
   if(action){e.preventDefault();action()}
  }
 }
}
