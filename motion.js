export const sat=x=>Math.min(1,Math.max(0,x))
export const smooth=x=>sat(x)**2*(3-2*sat(x))
export const mix=(x,y,t)=>x+(y-x)*t
