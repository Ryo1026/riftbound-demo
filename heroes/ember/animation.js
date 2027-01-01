import { DASH_WIND, lotus, punches, finisherTime } from '../../combat/timeline.js'

function poseIndex(b){
 const p=b.time/b.duration
 if(b.n===0)return p<.31?0:1
 if(b.n===1)return p<.15?2:p<.83?3:2
 if(b.n===2)return b.time<DASH_WIND?2:4+Math.floor((b.time-DASH_WIND)*9)%2
 return b.time<lotus.wind?6:7
}
function barragePose(time){
 const strike=punches.filter(t=>time+1e-9>=t).length
 const age=strike?time-punches[strike-1]:0
 const pose=!strike||time>=.84||time>=.61&&time<finisherTime?13:strike===punches.length?16:14+(strike-1)%2
 return {strike,age,pose}
}

function heavyFrame(left){return left>.285?0:left>.200001?1:left>.09?2:3}

export { poseIndex, barragePose, heavyFrame }
