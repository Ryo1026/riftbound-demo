import { clamp } from '../../physics/clamp.js'
import { cutTimes, thunderStart, thunderHit, moonRise, moonDive, waveRange } from '../../combat/timeline.js'

function thunderFX(raiSprite,g,X,Y,dir,age,distance){
 g.save();g.translate(X,Y-67);g.scale(dir,1)
 const dash=age>=thunderStart,flash=age>=thunderHit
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

function returnFX(g,X,Y,b){
 if(!b.active||b.time<cutTimes[0]||b.time>.64)return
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
 }else if(b.n===13&&age>=moonRise){
  const p=clamp((age-moonRise)/.24,0,1)
  const sweep=u=>{
   const a=.55-(1.36+.64*Math.min(1,p*3))*u
   const r=120+15*Math.sin(Math.PI*u)
   return [r*Math.cos(a),-54+r*Math.sin(a)]
  }
  thunderTrail(g,sweep,Math.floor(age*42),1-p*p,.35*(1-p),true,1.55)
 }else if(b.n===14&&age>=moonDive){
  const sweep=u=>[-86+154*u+58*Math.sin(Math.PI*u),-193+192*u-25*Math.sin(Math.PI*u)]
  thunderTrail(g,sweep,Math.floor(age*48),1,.28,true,1.55)
 }else{
  const lift=b.n===13?22:132
  bolt([[-16,-lift],[3,-lift-9],[8,-lift+3],[33,-lift-6]])
 }
 g.restore()
}

export { thunderFX, returnFX, moonFX }
