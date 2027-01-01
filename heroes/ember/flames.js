import { clamp } from '../../physics/clamp.js'
import { lotus } from '../../combat/timeline.js'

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

export { lotusFloor, barrageFlame }
