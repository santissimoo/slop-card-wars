export const ground=.018
export const table={name:'Table',yaw:0,pitch:.529,height:1.145,fov:7,shift:.393,x:.027,y:.166,z:0}

// The renderer and pointer controls use the same off-axis lens, in metres.
export function lens(p,width,height){
  const aspect=width/height
  const minimum=1.16+.4*Math.abs(p.shift)/.393
  const span=p.height*Math.max(1,minimum/aspect)
  const distance=span/(2*Math.tan(p.fov*Math.PI/360))
  return {...p,aspect,span,distance,c:Math.cos(p.pitch),s:Math.sin(p.pitch),
    right:Math.cos(p.yaw),back:Math.sin(p.yaw)}
}
export function screen(p,x,y,z){
  const dx=x-p.x,dz=z-p.z,dy=y-p.y
  const forward=p.back*dx+p.right*dz
  const scale=p.span*(1-(p.s*dy+p.c*forward)/p.distance)
  return [.5+(p.right*dx-p.back*dz-p.shift*forward)/(p.aspect*scale),
    .5-(p.c*dy-p.s*forward)/scale]
}
export function felt(p,x,y,r){
  const u=((x-r.left)/r.width-.5)*p.span*p.aspect
  const v=((y-r.top)/r.height-.5)*p.span
  const dy=ground-p.y
  const forward=(v*(1-p.s*dy/p.distance)+p.c*dy)/(p.s+v*p.c/p.distance)
  const k=1-(p.s*dy+p.c*forward)/p.distance
  if(k<=0||!Number.isFinite(k))return null
  const side=u*k+p.shift*forward
  return {x:p.x+p.right*side+p.back*forward,z:p.z+p.right*forward-p.back*side}
}
