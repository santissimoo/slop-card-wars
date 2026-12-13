import * as T from 'three'
import {apparitions,illuminate} from './apparitions.js'
import {V,box,ell,rod,cyl,ring,group,bake,mix,smooth,sat,tau,random} from './model.js'
const factions=[
  {dark:0x082780,mid:0x1549b7,edge:0x2e8fff,glow:0x73deff},
  {dark:0x802803,mid:0xad4109,edge:0xffaf21,glow:0xfffa53}
]
import {center} from './lanes.js'
import {laneFocus} from './marks.js'
import {ground} from './projection.js'
function keep(g,x,z,side,type){
  const {dark,mid,edge,glow}=factions[side]
  const base=group(g,x,ground,z)
  const radius=type==='tower'?.025:type==='loft'?.052:.082
  ell(base,.008,.0003,.008,radius,.00045,radius*.79,side?0x76511f:0x30486a)
  const level=(x,y,z,w,h,d)=>{
    box(base,x,y,z,w,h,d,dark)
    for(let v of [-1,1]){
      box(base,x,y+v*h/2,z,w+.001,.0018,d+.001,edge)
      for(let j of [-1,1])box(base,x+w/2*j,y,z+d/2*v,.002,h,.002,edge)
    }
  }
  const tower=(x,z,h,r,roof=true)=>{
    cyl(base,x,h/2,z,r,h,dark,r,10)
    for(let k of [.02,.64,.93,1])ring(base,x,k*h,z,r,.0012,edge)
    for(let j=0;j<8;j++){
      const u=x+Math.cos(tau*j/8)*r,v=z+Math.sin(tau*j/8)*r
      rod(base,[u,h*.73,v],[u,h*.84,v],.0019,glow,4)
      rod(base,[u,0,v],[u,h*.62,v],.00067,edge,4)
      if(roof)rod(base,[u,h,v],[x,h+r*3.6,z],.00093,edge,4)
      else box(base,u,h+.003,v,r*.35,.009,r*.35,mid)
    }
    if(roof)cyl(base,x,h+r*1.8,z,r*1.04,r*3.6,mid,0,10)
  }
  if(type==='castle'){
    level(0,.032,0,.111,.064,.073)
    for(let d of [-1,1])for(let j of [-1,1])tower(.054*d,.035*j,j===1?.083:.122,.015)
    level(0,.072,0,.07,.035,.05)
    cyl(base,0,.109,0,.047,.046,mid,.02,4).rotation.y=.785
    for(let d of [-1,1]){
      for(let j=-3;j<=3;j++){
        box(base,.011*j,.049,.037*d,.004,.01,.002,glow)
        box(base,.011*j,.065,.036*d,.007,.007,.005,edge)
      }
      box(base,0,.014,.037*d,.02,.028,.003,mid)
    }
    for(let j=-2;j<=2;j++)rod(base,[j*.014,.087,.029],[j*.006,.13,.013],.0014,edge)
  }else if(type==='temple'){
    level(0,.007,0,.114,.011,.079)
    for(let d of [-1,1])for(let j=-3;j<=3;j++)cyl(base,j*.014,.024,d*.026,.004,.031,edge)
    level(0,.042,0,.119,.008,.079)
    for(let d of [-1,1]){
      box(base,0,.056,d*.021,.123,.006,.05,mid).rotation.x=d*.56
      for(let j=-4;j<=4;j++)rod(base,[.014*j,.074,0],[.014*j,.047,.043*d],.0012,edge)
    }
  }else if(type==='dome'){
    cyl(base,0,.019,0,.067,.038,dark)
    ell(base,0,.038,0,.066,.052,.066,mid)
    for(let y of [.004,.027,.039,.052,.078])ring(base,0,y,0,y>.07?.043:.067,.0017,edge)
    for(let k=0;k<22;k++){
      const x=Math.sin(k*tau/22),z=Math.cos(k*tau/22)
      cyl(base,x*.067,.018,z*.067,.002,.025,edge)
      if(k%2)for(let j=0;j<5;j++){
        const a=j*tau/20,b=a+tau/20
        rod(base,[x*.067*Math.cos(a),.038+.052*Math.sin(a),z*.067*Math.cos(a)],[x*.067*Math.cos(b),.038+.052*Math.sin(b),z*.067*Math.cos(b)],.00115,edge,4)
      }
    }
    tower(0,0,.097,.012,false)
  }else if(type==='loft'){
    level(0,.041,0,.068,.082,.061)
    for(let j=0;j<9;j++)box(base,0,.01*j,0,.07,.0015,.063,edge)
    for(let d of [-1,1]){
      box(base,.019*d,.104,0,.006,.062,.07,mid).rotation.z=.71*d
      for(let j=-3;j<=3;j++)rod(base,[d*.04,.08,j*.011],[0,.13,j*.011],.0012,edge)
    }
  }else if(type==='fort'){
    for(let d of [-1,1])for(let a of [-1,1])tower(d*.042,a*.021,.054,.02,false)
    tower(0,0,.098,.029,false)
  }else tower(0,0,.084,.015)
  return base
}
function terrain(world){
  const land=group(world)
  box(land,0,.008,0,1.029,.016,.872,0x354048)
  for(let s=0;s<2;s++)for(let i=0;i<4;i++){
    const x=center(i),z=s?-.215:.215
    const color=[[0x415976,0x526987,0x485f7d,0x607791],[0x987526,0x9a9c36,0xa38e37,0x8f6138]][s][i]
    box(land,x,.016,z,.254,.004,.429,color)
    for(let j=1;j<=66;j++){
      const k=j+101*i+500*s,u=x+(random(k)-.5)*.238,v=z+(random(3*k)-.5)*.399
      if(s?i<3:i===2){
        const hue=s?j%3?0xecec3e:0xfffb60:0x358ce7
        for(let r=-1;r<=1;r++)rod(land,[u,.018,v],[u+r*.003,.023+random(k+r)*.011,v+random(k+3)*.004],.0011,hue,3)
      }else if(j%3===0){
        box(land,u,.0182,v,.004+random(k)*.009,.0007,.002,s?0x684327:0x334960).rotation.y=random(k)*.63
      }
    }
  }
  for(const [x,z] of [[-.18,.246],[-.08,.318],[.315,-.235],[.43,-.34]]){
    ell(land,x,.0183,z,.039,.0006,.022,z>0?0x325374:0x675132)
    ell(land,x,.0186,z,.033,.0006,.017,z>0?0x5e9ec3:0x807249)
    for(let i=0;i<3;i++)box(land,x+.01*i-.01,.0193,z+.006*i-.005,.009,.0006,.001,z>0?0x98deea:0xd6a95f)
  }
  for(const [x,z] of [[.443,-.293],[.304,-.369],[-.248,.35]]){
    const wood=z>0?0x2a4766:0x583424
    rod(land,[x,.018,z],[x-.004,.084,z],.003,wood)
    for(const d of [-1,1]){
      rod(land,[x-.002,.047,z],[x+.019*d,.064,z],.002,wood)
      rod(land,[x+.019*d,.064,z],[x+.023*d,.083,z],.0016,wood)
      rod(land,[x+.019*d,.064,z],[x+.032*d,.07,z],.001,wood)
    }
  }
  bake(land,.09)
  const buildings=group(world)
  keep(buildings,-.4,-.263,1,'castle').scale.set(.87,.65,.87)
  keep(buildings,-.192,-.283,1,'temple')
  keep(buildings,.082,-.256,1,'tower').scale.y=.81
  keep(buildings,.208,-.268,1,'dome').scale.setScalar(.88)
  keep(buildings,-.339,.314,0,'loft')
  keep(buildings,.377,.27,0,'fort')
  bake(buildings,.12)
}
function trooper(world,s,type){
  const {dark,mid,edge,glow}=factions[s],model=new T.Group()
  const body=group(model)
  ell(body,0,.49,0,.29,.33,.235,mid)
  ell(body,0,.76,.015,.356,.271,.286,dark)
  for(let d of [-1,1]){
    ell(body,d*.127,.79,.281,.046,.07,.028,glow)
    if(type===0)ell(body,d*.22,1.08,.008,.084,.231,.062,edge).rotation.z=-d*.36
    if(type===1)rod(body,[0,.95,0],[d*.24,1.19,0],.029,edge)
    if(type===2)cyl(body,d*.224,1.01,0,.114,.33,edge,0,5)
  }
  if(type===1)cyl(body,0,.937,0,.396,.15,edge,.173,10)
  rod(body,[-.066,.672,.287],[0,.655,.287],.013,glow)
  rod(body,[.066,.672,.287],[0,.655,.287],.013,glow)
  ring(body,0,.405,0,.29,.023,edge)
  const leg=group(model),arm=group(model)
  rod(leg,[0,0,0],[0,-.278,0],.05,edge)
  ell(leg,0,-.256,.042,.071,.063,.118,mid)
  rod(arm,[0,0,0],[0,-.215,.07],.046,edge)
  ell(arm,0,-.22,.08,.071,.072,.076,glow)
  function batch(g){
    const sample=bake(g,.16).children[0]
    if(g!==shadow)illuminate(sample,glow)
    const m=new T.InstancedMesh(sample.geometry,sample.material,100)
    m.frustumCulled=false;m.count=0;world.add(m);return m
  }
  const shadow=group(model)
  ell(shadow,0,0,0,.45,.015,.31,s?0x735c26:0x314360)
  const torso=batch(body),legs=batch(leg),arms=batch(arm),shadows=batch(shadow)
  const root=new T.Object3D(),bone=new T.Object3D()
  function place(x,z,t,march,hit,k){
    bone.position.set(x+.002,ground+.0005,z+.002);bone.rotation.set(0,0,0);bone.scale.setScalar(k);bone.updateMatrix();shadows.setMatrixAt(shadows.count++,bone.matrix)
    bone.scale.setScalar(1)
    root.position.set(x,ground+Math.abs(Math.sin(12*t))*.002*march+.043*hit,z)
    root.scale.setScalar(k)
    root.rotation.set(.11*march,s?.42:Math.PI-.42,-hit*.95+.045*Math.sin(t*3))
    root.updateMatrix()
    torso.setMatrixAt(torso.count++,root.matrix)
    for(const d of [-1,1]){
      const stride=d*Math.sin(t*17)*march
      bone.position.set(d*.146,.301,0);bone.rotation.set(stride*.93,0,d*.06)
      bone.updateMatrix();legs.setMatrixAt(legs.count++,bone.matrix.premultiply(root.matrix))
      bone.position.set(d*.25,.56,0);bone.rotation.set(-stride*.87-march*.83,0,d*(.54+.23*Math.sin(t*4)))
      bone.updateMatrix();arms.setMatrixAt(arms.count++,bone.matrix.premultiply(root.matrix))
    }
  }
  return {place,batches:[torso,legs,arms,shadows]}
}
export function battlefield(world){
  terrain(world)
  const troops=[0,1].map(s=>[0,1,2].map(i=>trooper(world,s,i)))
  const batches=troops.flatMap(list=>list.flatMap(t=>t.batches))
  const towers=[],lights=[]
  for(let s=0;s<2;s++)for(let i=0;i<4;i++){
    const t=keep(world,center(i)+.085,s?-.174:.174,s,'tower')
    towers.push(bake(t))
  }
  for(let i=0;i<4;i++){
    const mat=new T.MeshBasicMaterial({color:0xffffa9,transparent:true,opacity:.22,depthWrite:false})
    const m=new T.Mesh(new T.PlaneGeometry(.248,.854),mat)
    m.position.set(center(i),.019,0);m.rotation.x=-Math.PI/2;world.add(m);lights.push(m)
  }
  const particles=group(world)
  for(let j=0;j<26;j++)box(particles,0,0,0,.003,.01,.003,j%2?0xfffd80:0xe6faff)
  const summon=apparitions(world,keep)
  return (game,t,act,selected,focus)=>{
    const q=act?.phase||0,idx=act?.lane??0,side=act?.side||0
    const combat=act?.kind==='battle',play=act?.kind==='play',rise=play?smooth((q-.39)/.48):0
    const hit=combat?Math.sin(Math.PI*sat((q-.49)/.34)):0
    const march=combat?smooth((q-.16)/.34)*(1-smooth((q-.66)/.32)):0
    for(const m of batches)m.count=0
    for(let i=0;i<4;i++){
      lights[i].visible=selected
      lights[i].material.opacity=focus===i?.38:.093
      for(let s=0;s<2;s++){
        const dir=s?1:-1,hostile=combat&&idx===i,advance=hostile?march:0
        const n=game.strength[s][i],dest=play?act.after.strength[s][i]:n
        const tower=towers[s*4+i]
        const was=game.towers[s][i],appears=play&&act.after.towers[s][i]
        const depth=laneFocus(act,i)
        tower.visible=!!(depth&&(was||appears&&rise))
        tower.scale.y=depth*(was?1:rise)
        const losing=hostile&&n<game.strength[1-s][i]
        for(let j=0;j<Math.max(n,dest);j++){
          const k=j>=n?rise:j>=dest?1-rise:1
          if(!k)continue
          const seed=i*17+j+s*88
          const x=center(i)+(j%4-1.5)*.045+.009*dir+.005*Math.sin(t*1.4+seed)
          const z=-dir*mix(.098+Math.floor(j/4)*.049+random(seed)*.031,.014+.033*Math.floor(j/4),advance)
          const size=(j===1?.032:.021)*k*(hostile?1+.2*advance:1)
          troops[s][(i+s+j)%3].place(x,z-dir*(losing?.064:.013)*hit*Number(hostile),t+seed,advance,losing?hit:0,size)
        }
      }
    }
    for(const m of batches)m.instanceMatrix.needsUpdate=true
    summon(game,t,act)
    const burst=play?rise:sat((q-.49)/.39)
    particles.visible=burst>0&&burst<1
    if(particles.visible){
      particles.position.set(center(idx),ground+.007,play?(side?-.143:.143)*(act.id==='volcano'?-1:1):0)
      particles.children.forEach((m,j)=>{
        const r=.124*burst*random(j)
        m.position.set(Math.cos(j*2.4)*r,Math.sin(burst*3.14)*(.024+random(j+18)*.072),Math.sin(j*2.4)*r)
        m.rotation.z=j+burst*3;m.scale.set(.003,.014,.003).multiplyScalar(1-burst*.82)
      })
    }
  }
}
