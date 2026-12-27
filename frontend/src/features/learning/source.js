import source from './Demo.jsx?raw'
import actionSource from './actions.js?raw'

export function sourceFor(options) {
  const action=options.lesson ? actionSource.split(/\r?\n\r?\n/).find(block=>block.includes('function run'+options.lesson+'(')) : ''
  return source.replace("import * as actions from './actions'",action || '')
    .replace("if (import.meta.env.MODE==='test') node.current.testGrid=pair.current",'')
    .replace("if (import.meta.env.MODE==='test') delete host.testGrid",'')
    .replace("if (options.lesson) dispose.current=actions['run'+options.lesson](grid,provider,log,extra.current,GridView,LocalDataProvider,RealGrid,sample)",
      action?'dispose.current=run'+options.lesson+'(grid,provider,log,extra.current,GridView,LocalDataProvider,RealGrid,sample)':'')
    .replace('export default function Demo', 'const demoOptions='+JSON.stringify(options,null,2)+'\n\nexport default function Demo')
    .replace('options=defaults','options=demoOptions')
}
