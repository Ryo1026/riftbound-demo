async function startRiftbound(){
 const response=await fetch('sprite-calibration.json',{cache:'no-cache'})
 if(!response.ok)throw Error('sprite-calibration.json '+response.status)
 const calibration=await response.json()
 const {startGame}=await import('./game.js')
 startGame(calibration)
}
await startRiftbound().catch(error=>{
 console.error(error)
 const retry=document.createElement('button')
 retry.textContent='遊戲載入失敗，點此重試'
 retry.onclick=()=>location.reload()
 document.body.replaceChildren(retry)
})
