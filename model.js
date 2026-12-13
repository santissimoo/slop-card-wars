import * as T from 'three'
export const tau=Math.PI*2
export const ink=0x31231f
export {sat,smooth,mix} from './motion.js'
export const random=i=>Math.abs(Math.sin(i*91.78+2)*31576)%1
export const V=(x,y,z)=>new T.Vector3(x,y,z)
const cube=new T.BoxGeometry(1,1,1)
const ball=new T.SphereGeometry(1,24,16)
const bead=new T.SphereGeometry(1,10,7)
const colors=new Map()
function paint(color){
  if(!colors.has(color))colors.set(color,new T.MeshBasicMaterial({color}))
  return colors.get(color)
}
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);parent.add(g);return g
}
function mesh(parent,geometry,color,x,y,z,a,b,d){
  const m=new T.Mesh(geometry,paint(color))
  m.position.set(x,y,z);m.scale.set(a,b,d);parent.add(m)
  return m
}
export function box(g,x,y,z,w,h,d,color){
  return mesh(g,cube,color,x,y,z,w,h,d)
}
export function ell(g,x,y,z,w,h,d,color){
  return mesh(g,w<.022?bead:ball,color,x,y,z,w,h,d)
}
const cylinders=new Map()
export function cyl(g,x,y,z,r,h,color,top=r,n=20){
  const key=n+'-'+top/r
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(top/r,1,1,n))
  return mesh(g,cylinders.get(key),color,x,y,z,r,h,r)
}
export function rod(g,a,b,r,color,n=8){
  const delta=V(...b).sub(V(...a))
  const m=cyl(g,...a.map((v,i)=>(v+b[i])/2),r,delta.length(),color,r,n)
  m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize())
  return m
}
export function curve(g,pts,r,color,steps=15){
  const geom=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q))),steps,r,6)
  return mesh(g,geom,color,0,0,0,1,1,1)
}
export function ring(g,x,y,z,r,t,color){
  const m=mesh(g,new T.TorusGeometry(r,t,5,24),color,x,y,z,1,1,1)
  m.rotation.x=Math.PI/2
  return m
}
export function lathe(g,x,y,z,profile,color,n=32){
  const shape=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n)
  return mesh(g,shape,color,x,y,z,1,1,1)
}
const matte=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
// Bake rigid parts in their parent's local coordinates so joint rotation and camera motion stay independent.
export function bake(g,light=.19){
  const points=[],shades=[],triangles=[],v=V(0,0,0),normal=V(0,0,0)
  const sun=V(-.5,.83,.24).normalize()
  g.updateWorldMatrix(true,true)
  const inverse=g.matrixWorld.clone().invert()
  g.traverse(m=>{
    if(!m.isMesh)return
    const mat=inverse.clone().multiply(m.matrixWorld)
    const nmat=new T.Matrix3().getNormalMatrix(mat)
    const {position,normal:normals}=m.geometry.attributes
    const start=points.length/3,col=m.material.color
    for(let j=0;j<position.count;j++){
      v.fromBufferAttribute(position,j).applyMatrix4(mat)
      points.push(v.x,v.y,v.z)
      const dot=normal.fromBufferAttribute(normals,j).applyNormalMatrix(nmat).dot(sun)
      const k=dot<-.42?1-light*1.75:dot<.14?1-light:dot<.54?1-light*.36:1
      shades.push(col.r*k,col.g*k,col.b*k)
    }
    const index=m.geometry.index
    for(let j=0;j<(index?index.count:position.count);j++)triangles.push(start+(index?index.getX(j):j))
  })
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(shades,3))
  geom.setIndex(triangles)
  g.clear();g.add(new T.Mesh(geom,matte))
  return g
}
export function sticker(g,x,y,z,w,h,draw){
  const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(256,256):document.createElement('canvas')
  c.width=256;c.height=Math.round(256*h/w)
  const ctx=c.getContext('2d')
  ctx.scale(c.width/100,c.height/100);draw(ctx)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}))
  m.position.set(x,y,z);g.add(m)
  return m
}
