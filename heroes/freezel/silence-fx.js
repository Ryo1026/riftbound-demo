import { skillById } from '../../combat/skills.js'
import { silenceRadiusY } from '../../combat/timeline.js'

export function silenceFX(ctx,X,Y,time,scale=1,staff=false,preview=false){
 const pi=Math.PI,clamp=n=>Math.max(0,Math.min(1,n))
 ctx.save();ctx.translate(X,Y);ctx.scale(scale,scale)
 if(staff)chill(81,-114,time+.4)
 else magic(time-skillById[12].windup)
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
  ctx.save();ctx.globalAlpha=clamp((s+skillById[12].windup)*3)*clamp((2.05-s)*2);ctx.globalCompositeOperation='lighter'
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
