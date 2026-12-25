import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {canvasTexture} from './draw.js'

// Model faces local +Z. Limbs pivot at shoulders, hips and knees.
export function student(scene){
  const materials=new Map(),sphere=new T.SphereGeometry(1,20,14)
  const ink=0x19233c,hair=0x292035,skin=0xffbf8a,white=0xfffbef,blue=0x2371cc,edge=0x1ab8c8
  const group=(p,x=0,y=0,z=0)=>{
    const o=new T.Group();o.position.set(x,y,z);p.add(o);return o
  }
  function mesh(p,g,c,x,y,z){
    if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.79}))
    const m=new T.Mesh(g,materials.get(c));m.position.set(x,y,z)
    m.castShadow=true;m.receiveShadow=true;p.add(m);return m
  }
  function round(p,c,x,y,z,w,h,d,r=.03){
    return mesh(p,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)
  }
  function ball(p,c,x,y,z,w,h,d){
    const m=mesh(p,sphere,c,x,y,z);m.scale.set(w,h,d);return m
  }
  const root=group(scene),body=group(root,0,.678),torso=group(body),head=group(torso,0,.85,.017)
  round(torso,white,0,.27,0,.514,.546,.34,.127)
  round(torso,blue,0,.07,0,.506,.126,.35,.05)
  round(torso,edge,0,.132,0,.508,.029,.348,.012)
  round(torso,blue,0,.459,0,.53,.135,.35,.06)
  round(torso,ink,0,.29,.174,.018,.40,.016)
  ball(torso,blue,0,.554,0,.22,.078,.191)
  ball(torso,white,0,.566,0,.172,.055,.16)
  ball(torso,edge,-.13,.335,.169,.042,.042,.012)
  // Ears, face, eyes, and individually posed locks of hair.
  ball(head,skin,0,.025,.026,.354,.352,.34)
  const eyes=[],legs=[],arms=[]
  for(const s of [-1,1]){
    ball(head,skin,s*.34,-.011,.002,.067,.086,.061)
    ball(head,0xe78367,s*.365,-.01,.04,.025,.038,.017)
    const eye=group(head,s*.147,-.016,.327)
    eye.rotation.y=s*.37
    eyes.push(eye)
    ball(eye,0x281b2b,0,0,0,.033,.057,.018)
    ball(eye,white,-.008,.026,.016,.011,.012,.005)
    ball(head,0xf78b77,s*.212,-.092,.278,.055,.018,.012).rotation.y=s*.5
    ball(head,hair,s*.158,.071,.325,.057,.013,.021).rotation.z=s*.07
  }
  ball(head,0x974942,0,-.12,.332,.045,.014,.009)
  ball(head,hair,0,.157,-.034,.404,.363,.403)
  ball(head,0x241e30,0,.04,-.133,.357,.31,.288)
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9
    const front=Math.cos(a)>.38
    const lock=ball(head,i%3===0?0x30253a:hair,.31*Math.sin(a),.15+Math.cos(8*a)*.028+(front?.102:0),.311*Math.cos(a)-.031,.111,.20+(front?0:.038),.103)
    lock.rotation.set(.2,a,front?.39:-.26,'YXZ')
  }
  for(let i=0;i<9;i++){
    let a=i*2.4
    ball(head,i%3===0?0x392b40:0x30263c,.223*Math.cos(a),.337+.019*(i%3),.205*Math.sin(a)-.028,.163,.177,.165).rotation.z=a
  }
  ball(head,0x332639,.035,.502,-.066,.055,.137,.052).rotation.z=-.73
  ball(head,hair,-.045,.491,-.066,.038,.106,.044).rotation.z=.94

  for(const s of [-1,1]){
    const hip=group(body,s*.124,.01,0)
    const knee=group(hip,0,-.292,0)
    const foot=group(knee,0,-.275,.034)
    legs.push({hip,knee,foot,s})
    for(const p of [hip,knee]){
      round(p,ink,0,-.137,0,.219,.379,.222,.082)
      round(p,blue,s*.101,-.13,0,.024,.314,.093,.01)
      round(p,white,s*.111,-.128,.013,.011,.299,.023,.005)
    }
    round(foot,white,0,-.018,.016,.223,.166,.335,.069)
    round(foot,0xcdd9dc,0,-.083,.016,.227,.056,.352,.025)
    round(foot,blue,0,-.01,-.129,.177,.075,.053,.021)
    round(foot,blue,s*.105,0,.016,.02,.04,.113).rotation.x=-.49
    const shoulder=group(torso,s*.295,.425,0)
    const elbow=group(shoulder,0,-.238,0)
    arms.push({shoulder,elbow,s})
    ball(shoulder,white,0,-.069,0,.119,.18,.136)
    ball(shoulder,blue,0,-.143,0,.118,.139,.132)
    ball(shoulder,edge,0,-.194,0,.117,.071,.122)
    round(elbow,white,0,-.057,0,.199,.248,.215,.086)
    round(elbow,blue,0,-.152,0,.19,.08,.19,.03)
    ball(elbow,skin,0,-.24,.005,.089,.102,.091)
    round(torso,ink,s*.188,.34,.023,.067,.437,.36,.035).rotation.z=-s*.1
    round(torso,0xe79929,s*.19,.405,.19,.062,.097,.03,.012)
  }
  const bag=group(torso,0,.27,-.222)
  round(bag,0x784421,0,.237,0,.178,.119,.071)
  round(bag,0xe77816,0,0,0,.478,.51,.212,.089)
  round(bag,0xffb21e,0,.014,-.04,.462,.503,.216,.089)
  round(bag,0x974724,0,.019,-.15,.36,.038,.032,.012)
  round(bag,0xffc443,0,-.065,-.148,.379,.194,.108,.041)
  round(bag,0xffdb79,0,-.01,-.2,.352,.045,.022,.01)
  round(bag,0xfff4d8,0,.147,-.147,.143,.068,.021,.013)
  round(bag,0x237882,0,.148,-.16,.081,.021,.008)
  round(bag,0x137687,.134,-.045,-.216,.026,.063,.021,.007)
  ball(bag,0x28b4b9,-.212,-.102,-.089,.055,.09,.05)
  ball(bag,white,-.215,-.005,-.084,.035,.034,.032)
  const shadow=new T.Mesh(new T.PlaneGeometry(1.39,1.04),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,map:canvasTexture(128,128,c=>{
      const g=c.createRadialGradient(64,64,0,64,64,64)
      g.addColorStop(0,'#211d35af');g.addColorStop(.52,'#39253566');g.addColorStop(1,'#34243a00')
      c.fillStyle=g;c.fillRect(0,0,128,128)
    })
  }))
  shadow.rotation.x=-Math.PI/2;scene.add(shadow)
  let phase=0,amount=0
  function animate(t,dt,speed,air){
    const run=Math.max(0,Math.min(1,(speed-3)/3))
    amount+= (Math.min(1,speed/2)-amount)*(1-Math.exp(-dt*16))
    phase+=dt*speed*(4.3-run*1.5)
    let stride=Math.sin(phase)*amount
    body.position.y=.692+Math.sin(t*3)*.007+Math.abs(stride)*.06
    torso.rotation.x=run*.2+amount*.069+(air?.1:0)
    torso.rotation.y=-stride*.135
    head.rotation.y=stride*.087+.08*Math.sin(t*1.9)*(1-amount)
    head.rotation.x=-torso.rotation.x*.63-.025+.037*Math.cos(t*2.75)
    bag.position.y=.27+Math.cos(phase*2)*.025*amount
    for(const eye of eyes)eye.scale.y=t%4<.105?.08:1
    for(const {hip,knee,foot,s} of legs){
      hip.rotation.x=air?s*.55-.32:s*stride*(.55+run*.34)-amount*.17
      knee.rotation.x=air?.72:amount*(.13+Math.max(0,s*Math.cos(phase))*(.64+run*.73))
      foot.rotation.x=-(hip.rotation.x+knee.rotation.x)*.64
    }
    for(const {shoulder,elbow,s} of arms){
      shoulder.rotation.z=s*(air?1.14:.138+.02*Math.cos(t*3))
      shoulder.rotation.x=air?s*.5:-s*stride*(.6+run*.48)+run*.36
      elbow.rotation.x=-.23-run*.78
    }
    shadow.position.set(root.position.x,.092,root.position.z)
    shadow.material.opacity=1-.44*Math.min(1,root.position.y)
  }
  return {root,animate}
}
