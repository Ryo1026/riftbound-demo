import { clamp } from '../../physics/clamp.js'
import { stormRange, stormLock, stormHit } from '../../combat/timeline.js'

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
function stormFX(g,X,Y,b,scale=1,preview=false){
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
  if(a<stormLock){
   const h=(preview?25:21)*b.dir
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
  if(a<stormHit){
   for(let j=0;j<3;j++){
    const k=clamp((a-stormLock-j*.11)*12,0,1)
    if(!k)continue
    g.globalAlpha=.95-.4*k
    blade(u,v-78+13*j,[-.83,.69,-.23][j],k*92,2)
   }
  }else{
   g.globalAlpha=clamp((1.48-a)*3,0,1)
   for(let j=0;j<8;j++){
    const angle=j*.7854,r=18+(a-stormHit)*248
    blade(u+Math.cos(angle)*r,v-65+Math.sin(angle)*r,angle,23,2)
   }
   if(mark.bolt){
    const path=[]
    for(let j=0;j<=18;j++)path.push([u+(j===18?0:Math.sin(j*67+frame)*20),v-35-(18-j)*43])
    stroke(path,21,'#391278');stroke(path,8,'#a668ff');stroke(path,3,'#fffad1')
   }
  }
 }
 if(a>=stormHit){g.globalAlpha=Math.max(0,1-(a-stormHit)*5);blade((preview?32:22)*b.dir,-57,0,87,2);blade((preview?32:22)*b.dir,-57,1.57,47,2)}
 g.restore()
}

export { stormVeil, stormRing, stormFX }
