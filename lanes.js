export const center=i=>(i-1.5)*.255

export function placeLanes(targets,project,w,h){
  const labels=Array.from(targets.children,(el,i)=>{
    const [x,y]=project(center(i),.043,0)
    return {el,x:x*w,y:y*h}
  })
  // Keep the projected order even when the camera is looking down the row.
  if(w<h&&w<540)for(const p of labels)p.y=h-32
  const dx=labels[3].x-labels[0].x,dy=labels[3].y-labels[0].y
  const vertical=Math.abs(dy)>Math.abs(dx)&&h>=216
  const axis=vertical?'y':'x',limit=vertical?h:w
  const size=Math.max(54,Math.min(w*.077,96))
  const step=Math.min(limit/4,vertical?Math.max(48,size*.72):size+5)
  if(labels[0][axis]>labels[3][axis])labels.reverse()
  labels.forEach((point,i)=>{
    const min=i?labels[i-1][axis]+step:step/2
    point[axis]=Math.min(limit-(3.5-i)*step,Math.max(min,point[axis]))
  })
  // Centre a compressed row on the actual board instead of pushing it to one side.
  const middle=labels.reduce((sum,p)=>sum+p[axis],0)/4
  const offset=Math.max(step/2-labels[0][axis],Math.min(limit-step/2-labels[3][axis],
    (project(0,.043,0)[vertical?1:0]*limit)-middle))
  for(const p of labels){
    p[axis]+=offset
    const left=Math.max(size/2,Math.min(w-size/2,p.x))
    const top=Math.max(24,Math.min(h-24,p.y))
    const css='left:'+left.toFixed(1)+'px;top:'+top.toFixed(1)+'px;width:'+size.toFixed(1)+'px'
    if(p.el.dataset.pose!==css){p.el.style.cssText=css;p.el.dataset.pose=css}
  }
}
