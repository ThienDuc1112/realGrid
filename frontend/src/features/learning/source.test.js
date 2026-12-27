// @vitest-environment node
import { expect, test } from 'vitest'
import { transformWithEsbuild } from 'vite'
import { catalog,topics,complete } from './topics'
import { choices } from './controls'
import { sourceFor } from './source'

test('all copied JSX modules compile with standalone dependencies',async()=>{
  expect(new Set(catalog.map(c=>c.id)).size).toBe(catalog.length)
  expect(new Set(catalog.map(c=>c.demo)).size).toBe(catalog.length)
  for (const entry of catalog) {
    const {id,demo} = entry
    expect(demo).toBe('/learn/'+id)
    const [api,key,value,why,task,mistake] = topics[id]
    expect([api,why,task,mistake].every(Boolean)).toBe(true)
    if (key!=='lesson') expect(choices[key]).toBeDefined()
    const text=sourceFor({[key]:value})
    expect(text).not.toContain("from './")
    if (key==='lesson') expect(text).toContain('function run'+id+'(')
    expect(text).not.toContain('actions[')
    expect((await transformWithEsbuild(text,'Demo.jsx')).code).toContain('new GridView')
  }
},30000)

test('missing evidence or failed checks prevent verification',()=>{
  const row={...catalog[0],test:'Tested',verification:'Verified',evidence:'test'}
  expect(complete(row)).toBe(true)
  expect(complete({...row,test:'In Progress'})).toBe(false)
  expect(complete({...row,evidence:''})).toBe(false)
})
