import { speedX, speedY } from './velocity.js'

// Sweep relative movement over the entire frame in the arena's X/depth plane.
export function clashTime(a,b,dt){
 const dx=(a.x-b.x)/51,dy=(a.y-b.y)/24
 const vx=(speedX(a)-speedX(b))/51,vy=(speedY(a)-speedY(b))/24
 const gap=dx*dx+dy*dy-1
 if(gap<=0)return 0
 const v2=vx*vx+vy*vy,dot=dx*vx+dy*vy,disc=dot*dot-v2*gap
 if(dot>=0||disc<0)return Infinity
 const time=(-dot-Math.sqrt(disc))/v2
 return time<=dt?time:Infinity
}
