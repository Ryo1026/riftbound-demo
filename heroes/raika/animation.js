import { cutTimes, thunderStart, thunderHit, stormLock, stormHit, moonRise, moonDive } from '../../combat/timeline.js'

const raiSlashes=[9,10,11,40,41]
const returnHidden=cast=>cast?.n===9&&cast.active&&cast.time<cutTimes[0]
const flipStart=.27
const thunderPose=age=>age<thunderStart?42:age<.29?43:age<thunderHit?44:45
function returnPose(b){
 if(!b.active)return Math.floor(b.time*3)%2?47:46
 return b.time<flipStart?48:b.time<cutTimes[1]?29:b.time<.58?48:b.time<.74?44:45
}
function moonPose(b){
 if(b.n===13)return b.time<moonRise?54:55
 return b.landed?54:b.time<moonDive?56:57
}
const stormPose=a=>a<stormLock?50:a<.95?51:a<stormHit?52:53

export { raiSlashes, returnHidden, thunderPose, returnPose, moonPose, stormPose, flipStart }
