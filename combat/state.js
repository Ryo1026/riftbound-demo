// Only the roster definition is shared. Every invocation allocates fresh mutable data.
function fighterDefaults(maxHP){
 return {
  hp:maxHP, mp:65, x:452, y:562, z:0, velocityZ:0, facing:1,
  // Movement and air control
  run:0, last:0, tap:0, moving:0, gait:0, breath:0, air:0,
  dashBrake:0, dashBrakeFace:1, brake:0, depthSpeed:0, releaseTime:0, lastRun:0,
  slide:0, dashJump:false, airDepth:0, airSpeed:0, dashAirAttack:0, dashAirHit:false,
  flipTime:0, landingTime:0, spentDive:false,
  // Input buffer, attack and hit reactions
  held:[], aim:0, prefix:0, dirKey:-1, dirTime:0, finishTime:0, pending:null, downTap:0,
  cast:null, atk:0, queued:0, step:0, rush:false, combo:0, life:0, damage:0,
  stun:0, guard:0, blockTime:0, breakDir:0, broken:0, rearFace:0,
  down:0, protection:0, falling:false,
  // Status and owned skill effects
  burn:0, venom:0, poisonHits:0, iceTime:0, charge:{pulses:0,lock:0,clock:0,zapTime:0},
  rising:null, bursts:[], lotusAfter:null,
  ward:0, insideWard:new Set(), blooms:[],
  mirror:null, mirrorBurst:null, melt:null
 }
}

export function createFighterState(hero){
 const maxHP=200
 return {
  hero, maxHP,
  get isFreezel(){return this.hero.key==='freezel'},
  get isRaika(){return this.hero.key==='raika'},
  ...fighterDefaults(maxHP)
 }
}

export function resetFighterState(player){
 Object.assign(player,fighterDefaults(player.maxHP))
}

function roundDefaults({bowChallenge, sentinelChallenge, scorpChallenge}){
 return {
  columns:[],chips:[],targetX:785, targetY:562, shake:0,
  enemy:{
   archer:bowChallenge, sentinel:sentinelChallenge, scorpion:scorpChallenge,
   hp:sentinelChallenge?135:scorpChallenge?75:160, face:-1, wind:0, wait:.65,
   swing:0, height:0, vy:0, walk:false, guard:0, broken:0, heavy:false,
   charge:0, down:0, protect:0, flash:0, burn:0, ticks:0
  },
  counterReady:false, nextIce:false, clashes:[], fragments:[], shots:[], particles:[],
  notice:'', noteTime:0, round:'', freeze:0, skillZones:new Map(), zoneClock:0
 }
}

export function createBattleState(){
 const battle={
  duel:false, story:false, campaignRun:false, sandRun:false,
  bowChallenge:false, sentinelChallenge:false, scorpChallenge:false,
  wave:0, revives:2, foes:[], attackDelay:0, stageTime:0, cleared:false,
  time:0, unlimited:false, paused:false, guiding:false, debug:false
 }
 return Object.assign(battle,roundDefaults(battle))
}

// Wave progress, camera timing and mode survive a round reset.
export function resetCombatState(battle,player){
 if(!battle.duel||battle.story){
  battle.bowChallenge=battle.scorpChallenge=battle.sentinelChallenge=false
 }
 if(battle.duel)battle.unlimited=false
 Object.assign(battle,roundDefaults(battle))
 resetFighterState(player)
}
