async function startRiftbound(){
 const response=await fetch('sprite-calibration.json',{cache:'no-cache'})
 if(!response.ok)throw Error('sprite-calibration.json '+response.status)
 installCalibration(await response.json())
 for(const name of ['monk','game','pick','market','home']){
  await new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src=name+'.js?v=0508'
   script.onload=resolve
   script.onerror=reject
   document.body.append(script)
  })
 }
}
startRiftbound().catch(error=>{
 console.error(error)
 const retry=document.createElement('button')
 retry.textContent='遊戲載入失敗，點此重試'
 retry.onclick=()=>location.reload()
 document.body.replaceChildren(retry)
})
