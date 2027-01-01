export function validateCalibration(data){
 if(data?.format!=='riftbound.sprite-calibration.1'||!Number.isSafeInteger(data.revision)||data.revision<1||
    data.units?.join('|')!=='percent|forward px|down px'||!Object.keys(data.frames).length)throw Error('校正版本或單位錯誤')
 for(const [key,v] of Object.entries(data.frames)){
  if(!/^(EMBER|FREEZEL|RAIKA|SCORPION|DUNE_GUARD)\/[^/:]+\.(?:png|webp):[\d.,]+$/.test(key)||!Array.isArray(v)||v.length!==3||
    !v.every(Number.isFinite)||v[0]<25||v[0]>250||Math.abs(v[1])>120||Math.abs(v[2])>120)throw Error('校正資料錯誤 '+key)
 }
 return data.frames
}
export function spriteCrop(img,args){
 return img.src.split(/[?#]/)[0].split('/').pop().replace(/^guard-fallback[.]png$/,'guard-v2.webp')+':'+args.slice(0,4).join(',')
}
export function createSpriteRenderer(data,gameContext){
 const spriteFrames=validateCalibration(data)
 // Local origin is the fighter's ground anchor. Facing is already applied by the caller.
 function drawFighterSprite(g,role,img,...args){
  if(g===gameContext){
   const v=spriteFrames[role+'/'+spriteCrop(img,args)]
   if(v){
    const k=v[0]/100
    args[4]=args[4]*k+v[1];args[5]=args[5]*k+v[2]
    args[6]*=k;args[7]*=k
   }
  }
  g.drawImage(img,...args)
 }
 return drawFighterSprite
}
