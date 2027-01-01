// Integrate each constant acceleration segment, splitting at zero and cruise speed.
export function steer(speed,target,limit,dt){
 let distance=0
 if(speed*target<0||target===0){
  const stop=Math.abs(speed)*.12/limit
  if(stop>dt){
   const next=speed*(1-dt/stop)
   return [next,(speed+next)*dt/2]
  }
  distance=speed*stop/2;dt-=stop;speed=0
 }
 if(speed===target)return [target,distance+target*dt]
 const ramp=Math.abs(target-speed)*.16/limit
 const span=Math.min(ramp,dt)
 const next=span===ramp?target:speed+(target-speed)*span/ramp
 return [next,distance+(speed+next)*span/2+target*(dt-span)]
}
