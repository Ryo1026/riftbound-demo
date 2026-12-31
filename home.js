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
  held=[];clearInput();prev=performance.now()
  if(menu){sandRun=false;select(0);requestAnimationFrame(animate)}
 }
 $('#homeBtn').onclick=()=>{
  if(story)leaveStory()
  else{duel=false;reset();$('#duel').textContent='挑戰敵人'}
  screen(true)
 }
 $('#swap').onclick=()=>{if(!duel){selectFighter(raika?0:monk?2:1);reset()}}
 $('#gallery').onclick=()=>{
  guiding=true;held=[];clearInput()
  const dialog=$('#sheets')
  dialog.showModal()
  dialog.onclose=()=>{guiding=false}
  $('#dismiss').onclick=()=>dialog.close()
  showSprites()
 }
 $('#controls').onclick=()=>$('#settings').click()
 const picker=createPicker(()=>screen(true))
 $('#campaign').onclick=()=>{home.hidden=true;picker.open()}
 $('#practice').onclick=()=>{duel=false;reset();screen(false)}
 $('#fromStart').onclick=()=>{screen(false);enterChapter(0)}
 $('#resume').onclick=()=>{screen(false);enterChapter(checkpoint())}
 window.addEventListener('keydown',e=>{
  if(transitioning||e.defaultPrevented||!homeOpen||d.open||guiding||e.isComposing)return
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
  $("#sand").onclick=()=>{sandRun=true;choose()}
  const choose=()=>{home.hidden=true;picker.open()}
  const fade=async (a,b)=>{
   if(veil.animate){
    const anim=veil.animate([{opacity:a},{opacity:b}],{duration:still?80:350,easing:'ease-in-out'})
    await anim.finished
   }
   veil.style.opacity=b
  }
  window.launchCampaign=async ()=>{
   if(transitioning)return
   transitioning=true;held=[];veil.hidden=false
   try{
    await fade(0,1)
    if(sandRun){
     try{await prepareSandSprites()}
     catch(error){
      console.error(error)
      veil.style.opacity=0
      alert('沙漠敵人圖像未載入完成，請再按一次確認選角。')
      return
     }
    }
    screen(false);campaignRun=true;campaignStage.start();draw()
    await fade(1,0)
   }finally{veil.hidden=true;transitioning=false;prev=performance.now()}
  }
  $('#campaign').onclick=()=>{
   if(!homeOpen){if(duel)challenge(false,false);screen(true)}
   sandRun=false;const save=campaignStage.saved()
   if(!save)return choose()
   guiding=true
   const hero=['燼','凜','霆'][save.hero]
   $('#recordInfo').textContent='第一章已通關。沿用「'+hero+'」從 1-1 黃昏市集重新挑戰，或重新選角。通關前會保留上次紀錄。'
   $('#resume').textContent='是　沿用「'+hero+'」'
   panel.showModal()
  }
  $('#resume').onclick=()=>{
   sandRun=false;const save=campaignStage.saved()
   panel.close();guiding=false
   if(!save)return choose()
   selectFighter(save.hero);launchCampaign()
  }
  $('#fromStart').onclick=()=>{panel.close();guiding=false;choose()}
 }
})()
