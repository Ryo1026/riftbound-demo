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

export { snow, iceStar, iceLotus, mist, mirrorBlast }
