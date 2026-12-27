import * as T from 'three'
import {canvasTexture} from './draw.js'
import {student} from './student.js'
import {frog} from './frog.js'
import {hillHeight} from './hill.js'

export function createPlayer(scene){
  const root=new T.Group()
  scene.add(root)
  const models=new Map()
  let active,night=false
  function setNight(value){
    night=value
    active?.light?.(night)
  }
  function select(name){
    const build=name==='frog'?frog:student
    if(!models.has(build))models.set(build,build(root))
    if(active)active.root.visible=false
    active=models.get(build)
    active.root.visible=true
    active.light?.(night)
  }
  const shadow=new T.Mesh(new T.PlaneGeometry(1.39,1.04),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,map:canvasTexture(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64)
      g.addColorStop(0,'#211d35af');g.addColorStop(.52,'#39253566');g.addColorStop(1,'#34243a00')
      c.fillStyle=g;c.fillRect(0,0,128,128)
    })
  }))
  const normal=new T.Vector3(),forward=new T.Vector3(0,0,1)
  scene.add(shadow)
  function animate(t,dt,speed,air,floor=0,velocity=0){
    active.animate(t,dt,speed,air,floor,velocity)
    const {x,z}=root.position
    shadow.position.set(x,floor+.092,z)
    normal.set(hillHeight(x-.25,z)-hillHeight(x+.25,z),.5,hillHeight(x,z-.25)-hillHeight(x,z+.25))
    shadow.quaternion.setFromUnitVectors(forward,normal.normalize())
    shadow.material.opacity=1-.44*Math.min(1,root.position.y-floor)
  }
  return {root,select,animate,setNight}
}
