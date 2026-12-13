import './pack.js'
Bun.serve({port:Number(process.env.PORT||5378),fetch(req){
  const path=new URL(req.url).pathname
  return path==='/'?new Response(Bun.file('dist/index.html'),{headers:{'Cache-Control':'no-store'}}):new Response('Not found',{status:404})
}})
