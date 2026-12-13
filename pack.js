async function bundle(entry){
  const result=await Bun.build({entrypoints:[entry],minify:true,target:'browser',format:'iife'})
  if(!result.success)throw new AggregateError(result.logs)
  return result.outputs[0].text()
}
const [template,sheet,play,world]=await Promise.all([
  Bun.file('page.html').text(),Bun.file('paper.css').text(),bundle('./play.js'),bundle('./world.js')
])
await Bun.write('dist/index.html',template.replace('/*sheet*/',()=>sheet)
  .replace('/*play*/',()=>play).replace('/*world*/',()=>world))
