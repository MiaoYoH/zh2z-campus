import * as T from 'three'
export function lighting(scene,renderer){
  const sun=new T.DirectionalLight(0xffefd1,2.26)
  const fill=new T.HemisphereLight(0xfffeff,0xd8ecff,2.05)
  scene.add(sun,sun.target,fill)
  scene.fog=new T.FogExp2(0xc0e6f4,.00435)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?1024:2048)
  Object.assign(sun.shadow.camera,{left:-49,right:49,top:49,bottom:-49,near:2,far:225})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00024;sun.shadow.normalBias=.033
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  const sky=new T.Mesh(new T.SphereGeometry(690,40,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{night:{value:0},time:{value:0}},
    vertexShader:`varying vec3 v;
      void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 v;
    uniform float time,night;
    float hash(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float clouds(vec2 p){
      float v=0.,s=.54;
      for(int i=0;i<6;i++){
        v+=s*noise(p);p=mat2(1.61,1.27,-1.27,1.61)*p+4.32;s*=.5;
      }
      return v;
    }
    void main(){
      vec3 d=normalize(v);float y=max(d.y,0.);
      vec3 sky=mix(vec3(.70,.895,1.),vec3(.042,.386,.896),pow(smoothstep(.0,.66,y),.48));
      vec2 p=d.xz/(y+.12)*1.84+vec2(time*.009,23.);
      float v=clouds(p);
      float cover=smoothstep(.52,.64,v)*smoothstep(.01,.19,y);
      sky=mix(sky,mix(vec3(.79,.9,1.),vec3(1.,.99,.947),smoothstep(.54,.68,v)),cover);
      float stars=step(.9975,hash(floor(d.xz/(y+.22)*300.)))*smoothstep(.09,.4,y);
      sky=mix(sky,vec3(.009,.018,.076)+vec3(.065,.093,.16)*pow(1.-y,4.)+vec3(.05*cover+stars),night);
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`
  }))
  scene.add(sky)
  let night=false
  function toggle(){
    night=!night
    sky.material.uniforms.night.value=+night
    sun.color.set(night?0xabc5ff:0xffefd1);sun.intensity=night?.66:2.26
    fill.color.set(night?0x8da9ef:0xfffeff);fill.intensity=night?.75:2.05
    fill.groundColor.set(night?0x988bbd:0xd8ecff)
    scene.fog.color.set(night?0x243558:0xc0e6f4)
    return night
  }
  function update(camera,pos,t){
    sky.position.copy(camera.position);sky.material.uniforms.time.value=t
    const x=Math.round(pos.x/4)*4,z=Math.round(pos.z/4)*4
    sun.position.set(x-53,90,z-85);sun.target.position.set(x,0,z)
  }
  return {toggle,update}
}
