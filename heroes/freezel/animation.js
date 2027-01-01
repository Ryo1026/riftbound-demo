import { skillById } from '../../combat/skills.js'
import { mirrorWind, mirrorEnd } from '../../combat/timeline.js'

const meltFrame=age=>age<.16?51:52
function icePose(n,time){
 if(n===12)return time<.3||time>=2.35?100:time<skillById[12].windup?101:time<1.88?102:103
 if(n===7)return time<mirrorWind?47:time<mirrorEnd?48:49
 const charging=time<skillById[n].windup
 if(n===4)return time<.12?40:charging?41:42
 return (n===5?43:45)+(charging?0:1)
}

export { icePose, meltFrame }
