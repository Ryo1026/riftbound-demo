// A paused frame can still be painted. Only simulation advances gameplay.
export function runFrame(dt,active,simulate,paint){
 if(active)simulate(dt)
 paint()
}
