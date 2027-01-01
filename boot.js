const loading=document.querySelector('#loading')
if(loading?.style?.setProperty){
 const pending=new Map()
 loading.waitFor=(reason,hero)=>{
  if(pending.has(reason))return
  pending.set(reason,hero?.key ?? ['ember','freezel','raika'][Math.floor(Math.random()*3)])
  refresh()
 }
 loading.finish=reason=>{
  if(pending.delete(reason))refresh()
 }
 function refresh(){
  const key=[...pending.values()].at(-1)
  if(key)loading.style.setProperty('--row',({ember:'0%',freezel:'50%',raika:'100%'})[key]||'0%')
  loading.classList.toggle('active',pending.size>0)
 }
 loading.waitFor('boot')
}
async function startRiftbound(){
 const response=await fetch('sprite-calibration.json',{cache:'no-cache'})
 if(!response.ok)throw Error('sprite-calibration.json '+response.status)
 const calibration=await response.json()
 const {startGame}=await import('./game.js')
 startGame(calibration)
 const city=document.querySelector("#city")
 if(city?.decode)await city.decode().catch(()=>{})
 loading?.finish?.("boot")
}
await startRiftbound().catch(error=>{
 console.error(error)
 const retry=document.createElement('button')
 retry.textContent='遊戲載入失敗，點此重試'
 retry.onclick=()=>location.reload()
 document.body.replaceChildren(retry)
})
