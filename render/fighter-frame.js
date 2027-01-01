import { BRAKE, BREAK_TIME, AIR_HIT, mirrorWind, mirrorEnd } from '../combat/timeline.js'
import { icePose } from '../heroes/freezel/animation.js'
import { moonPose, returnPose, stormPose, thunderPose, raiSlashes } from '../heroes/raika/animation.js'

function rushPose(left){return left>.20?0:1}
export function strideIndex(player){return (player.run?2:0)+Math.floor(player.gait)}

// Shared Freezel and Raika sheet indices. The caller handles freeze and electric overrides.
export function fighterFrame(player){
 if(!player.hp||player.down)return player.hp&&player.down<.21?24:player.rearFace?23:20
 if(player.falling||player.stun)return (player.rearFace?21:18)+(player.falling&&player.z?1:0)
 if(player.broken)return player.broken>BREAK_TIME/2?25:26
 if(player.brake)return player.brake>BRAKE/2?27:28
 if(player.slide)return 17
 if(player.dashAirAttack)return player.dashAirAttack>AIR_HIT?16:39
 if(player.cast){
  const {n,time,backstep}=player.cast
  if(n===13||n===14)return moonPose(player.cast)
  if(n===10)return stormPose(time)
  if(n===9)return returnPose(player.cast)
  if(n===8)return thunderPose(time)
  if(backstep&&time>=mirrorWind&&time<mirrorEnd)return 104
  return icePose(n,time)
 }
 if(player.flipTime&&player.z)return 29
 if(player.dashJump)return 8
 if(player.atk)return player.rush?13+rushPose(player.atk):player.z?15:player.isRaika?raiSlashes[player.step-1]:8+player.step
 if(player.z||player.velocityZ>0)return 5
 if(player.guard)return 12
 if(player.landingTime)return 30
 if(player.moving)return [3,4,6,7][strideIndex(player)]
 return Math.sin(player.breath)>0?0:player.hp<player.maxHP*.4?2:1
}
