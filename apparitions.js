import * as T from 'three'
import {ell,rod,cyl,ring,group,bake,smooth,sat,tau,curve} from './model.js'
import {markFor,laneFocus} from './marks.js'
import {ground} from './projection.js'

export function illuminate(mesh,rim){
  mesh.geometry.computeVertexNormals()
  mesh.material=new T.ShaderMaterial({
    transparent:true,vertexColors:true,
    uniforms:{rim:{value:new T.Color(rim)}},
    vertexShader:`
      varying vec3 tint;
      varying float facing;
      void main(){
        vec4 point=vec4(position,1.);
        vec3 n=normal;
        #ifdef USE_INSTANCING
          point=instanceMatrix*point;
          n=mat3(instanceMatrix)*n;
        #endif
        vec4 pos=modelViewMatrix*point;
        facing=abs(dot(normalize(normalMatrix*n),normalize(pos.xyz)));
        tint=color;
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float facing;
      uniform vec3 rim;
      void main(){
        float edge=1.-smoothstep(.13,.58,facing);
        gl_FragColor=vec4(tint+rim*(.038+edge*2.1),.66+.34*edge);
        #include <colorspace_fragment>
      }`
  })
}

function spirit(parent,id,side){
  const body=group(parent),shell=group(body)
  const edge=side?0xfffa6a:0x96fcff,base=side?0xf7a014:0x295bff
  const coat=id==='pig'?(side?0xff8230:0x995ce4):base
  const white=0xfffdcf,black=0x221837
  if(id==='pig'){
    ell(shell,0,.46,0,.46,.38,.59,coat)
    ell(shell,0,.52,.37,.417,.368,.348,coat)
    for(const d of [-1,1]){
      cyl(shell,d*.255,.84,.31,.16,.37,coat,0,5).rotation.z=-d*.32
      ell(shell,d*.193,.598,.657,.055,.068,.038,white)
      ell(shell,d*.193,.59,.684,.025,.046,.026,black)
      for(const k of [-1,1])ell(shell,d*.27,.117,.305*k,.108,.145,.12,coat)
    }
    ell(shell,0,.419,.704,.203,.135,.099,0xff8ebc)
    for(const d of [-1,1])ell(shell,d*.077,.427,.795,.026,.056,.017,black)
    curve(shell,[[0,.49,-.55],[.07,.666,-.71],[.22,.7,-.68],[.14,.55,-.65],[.06,.67,-.73],[.2,.82,-.76]],.028,edge)
    for(let i=-1;i<=1;i++)cyl(shell,.128*i,.925,.27,.083,.236,0xffcb25,.01,5)
    cyl(shell,0,.823,.27,.215,.069,0xffde30)
  }else if(id==='volcano'){
    cyl(shell,0,.35,0,.625,.7,0x7a2349,.262,9)
    cyl(shell,0,.705,0,.25,.044,0xffd933,.25,9)
    for(let j=0;j<9;j++){
      const x=Math.sin(j*tau/9),z=Math.cos(j*tau/9)
      curve(shell,[[x*.21,.723,z*.21],[x*.36,.57,z*.34],[x*.34+.073,.41,z*.46],[x*.61,.03,z*.61]],.027,0xff7110)
      ell(shell,x*.25,.96+(j%3)*.14,z*.25,.068,.11,.082,j%2?0xff4d05:white)
    }
  }else if(id==='teleport'){
    for(let j=0;j<3;j++){
      const arc=ring(shell,0,.47,0,.462-j*.069,.028,j===1?white:edge)
      arc.rotation.set(Math.PI*.5,j*.75,j*.33)
    }
    ell(shell,0,.47,0,.18,.18,.18,white)
    for(let d of [-1,1])ell(shell,d*.07,.48,.154,.023,.042,.02,black)
  }else if(id==='corn'){
    for(const d of [-1,0,1]){
      const stem=group(shell,d*.21,0,0)
      stem.rotation.z=-d*.25
      stem.scale.setScalar(d?.8:1)
      cyl(stem,0,.36,0,.026,.72,edge)
      ell(stem,0,.76,0,.15,.35,.15,0xffde24)
      for(const a of [-1,1])ell(stem,a*.108,.381,0,.098,.34,.071,0x7bde4d).rotation.z=-a*.49
    }
  }else if(id==='swamp'){
    ell(shell,0,.03,0,.67,.042,.484,0x42ceb1)
    for(let j=0;j<5;j++){
      const x=Math.sin(j*4)*.46,z=Math.cos(j*4)*.27
      rod(shell,[x,.02,z],[x*1.16,.43+j*.094,z],.027,0x55ef9a)
      ell(shell,x*1.16,.46+j*.094,z,.051,.16,.051,0xc75e30)
      ell(shell,x*.71,.1+.09*(j%2),z*.84,.06,.064,.06,0xceffaa)
    }
  }
  if(id==='volcano'){
    const crust=group(body)
    cyl(crust,0,.004,0,.75,.012,0x582240,.75,11)
    for(let j=0;j<11;j++){
      const a=j*tau/11,x=Math.sin(a),z=Math.cos(a)
      rod(crust,[x*.47,.014,z*.47],[x*.77,.014,z*.72],.018,0xff8a14)
      rod(crust,[x*.77,.014,z*.72],[x*.87-.1*z,.014,z*.93+.1*x],.009,0xff531a)
    }
    bake(crust)
  }
  const mesh=bake(shell,.2).children[0]
  illuminate(mesh,id==='volcano'?0xff7a24:id==='pig'?0xffbcff:edge)
  const circle=ring(body,0,.012,0,.53,.012,edge)
  circle.scale.z=.75
  return body
}

export function apparitions(world,keep){
  const cache=new Map()
  return (game,t,event)=>{
    for(const model of cache.values())model.visible=false
    const play=event?.kind==='play',q=event?.phase||0
    const moves=play?event.after.plays:game.plays
    for(const [j,move] of moves.entries()){
      const {lane,id,side}=move
      if(id==='tower')continue
      const key=side+id
      const structure=id==='castle'||id==='school'
      if(!cache.has(key)){
        if(structure){
          const g=group(world)
          const building=keep(g,0,0,side,id==='castle'?'fort':'loft')
          building.position.y=0
          building.scale.setScalar(id==='castle'?8:7)
          cache.set(key,bake(g))
        }else cache.set(key,spirit(world,id,side))
      }
      const model=cache.get(key)
      const rise=play&&j===moves.length-1?smooth((q-.425)/.214):1
      const active=!structure&&event?.kind==='battle'&&lane===event.lane
      const advance=active?smooth((q-.17)/.33)*(1-smooth((q-.7)/.28)):0
      const bounce=active?Math.sin(Math.PI*sat((q-.49)/.33)):0
      const volcano=id==='volcano'
      const {x,z,dir}=markFor(moves,j)
      const k=laneFocus(event,lane)*(volcano?.103:.092)*rise*(1+.15*Math.sin(rise*Math.PI))
      model.visible=k>0
      model.position.set(x,ground+.001+(!volcano?.015*Math.abs(Math.sin(t*9))*advance+.034*bounce:0),
        z-dir*(volcano?0:.099*advance))
      model.scale.set(k,k*(1+.032*Math.sin(t*5)-.16*bounce),k)
      model.rotation.y=dir>0?Math.PI+.56:-.56
      if(id==='teleport')model.rotation.y+=t*3.1
      else model.rotation.y+=.12*Math.sin(t*3)
      model.rotation.z=structure?0:.07*Math.sin(t*4)+bounce*.31
    }
  }
}
