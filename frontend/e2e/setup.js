import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { createServer } from 'vite'

export default async function setup() {
  // Own the Java process directly so Windows teardown needs no shell tree kill.
  const large=process.env.LAB_BENCH==='1'
  const api = spawn('java', [
    '-jar', 'target/realgrid-lab-1.0.0.jar', '--server.port=18080',
    '--spring.datasource.url=jdbc:h2:mem:e2e', '--app.seed.profile='+(large?'LARGE':'SMALL'),
  ], { cwd: '../backend', windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'] })
  let output = ''
  let startupError
  let vite
  api.on('error', err => { startupError = err })
  api.stdout.on('data', chunk => { output = (output + chunk).slice(-10000) })
  const close = async () => {
    if (api.exitCode === null) api.kill()
    await vite?.close()
  }
  try {
    const deadline = Date.now() + 120000
    while (true) {
      if (startupError) throw startupError
      if (api.exitCode !== null || Date.now() >= deadline) throw new Error('API chưa sẵn sàng. ' + output)
      if (output.includes('Started Application')) {
        const response = await fetch('http://127.0.0.1:18080/api/products?size=1')
        if (response.ok && (await response.json()).totalElements === (large?10000:100)) break
      }
      await delay(300)
    }
    if (large) {
      const {preview}=await import('vite')
      const server=await preview({preview:{port:5174,strictPort:true,proxy:{'/api':'http://127.0.0.1:18080'}}})
      return async()=>{server.httpServer.close();await close()}
    }
    vite = await createServer({ mode: 'test', server: {
      port: 5174, strictPort: true, proxy: { '/api': 'http://127.0.0.1:18080' },
    } })
    await vite.listen()
    return close
  } catch (error) {
    await close()
    throw error
  }
}
