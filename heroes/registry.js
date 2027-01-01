import { skillById } from '../combat/skills.js'

const validId=id=>Number.isSafeInteger(id)&&id>=0
const hooks=['start','canStart','motion','hitStop','repeat']

// IDs are persisted. Array order controls keyboard shortcuts and practice rotation.
export function createRoster(definitions,catalog=skillById){
 const fighters=[],fighterById=new Map(),actionById=new Map()
 for(const hero of definitions){
  const {id,key,name,slot,scores,skills,basic}=hero
  if(!validId(id)||fighterById.has(id)||!key||!name||!slot||
     fighters.some(h=>h.key===key||h.slot===slot))throw Error('Invalid or duplicate fighter '+id)
  if(!Array.isArray(scores)||scores.length!==5||!scores.every(n=>Number.isFinite(n)&&n>=0&&n<=5)||
     typeof hero.command!=='function'||typeof hero.preview!=='function'||
     !Array.isArray(skills)||!skills.length)throw Error('Invalid fighter interface '+key)
  if(!Array.isArray(basic?.damage)||!basic.damage.length||!basic.damage.every(Number.isFinite)||
     ![basic.chainDuration,basic.rushDuration,basic.refund,basic.finish?.push].every(Number.isFinite)||
     !basic.finish.rule||(basic.advance!=null&&typeof basic.advance!=='function'))throw Error('Invalid basic attack '+key)
  const moves=skills.map(action=>{
   const data=catalog[action.id]
   if(!validId(action.id)||actionById.has(action.id)||!data?.name||!Number.isFinite(data.cost)||
      !(data.duration>0)||typeof action.tick!=='function'||
      hooks.some(k=>action[k]!=null&&typeof action[k]!=='function')||
      (action.blocksRegen!=null&&typeof action.blocksRegen!=='boolean'))
    throw Error('Invalid or duplicate skill '+key+'/'+action.id)
   actionById.set(action.id,{...action,owner:id,data})
   return action.id
  })
  const fighter={...hero,moves}
  fighterById.set(id,fighter)
  fighters.push(fighter)
 }
 return {fighters,fighterById,actionById}
}
