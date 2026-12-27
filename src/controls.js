// Touch browsers can also capture a second finger on the same element.
export function bindPointer(element,start,move,end){
  let active=null
  function reset(){
    active=null
    end()
  }
  element.onpointerdown=e=>{
    if(active!==null)return
    element.setPointerCapture(e.pointerId)
    active=e.pointerId
    start(e)
  }
  element.onpointermove=e=>{
    if(e.pointerId===active)move(e)
  }
  element.onpointerup=element.onpointercancel=element.onlostpointercapture=e=>{
    if(e.pointerId===active)reset()
  }
  return reset
}

export function swipeYaw(dx,pointerType,inverted){
  if(pointerType==='touch')return dx*(inverted?-.007:.007)
  return dx*(pointerType==='mouse'?.0047:-.0047)
}

// A larger pitch raises the orbit camera, so it looks further down.
export function swipePitch(pitch,dy,pointerType){
  const rate=pointerType==='touch' ? .007 : pointerType==='mouse' ? .0047 : -.0047
  return Math.max(-.15,Math.min(1.2,pitch+dy*rate))
}

// Rotate existing momentum with the touch camera, even on a one-frame U-turn.
export function turnMotion(x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  return [x*c-z*s,x*s+z*c]
}
