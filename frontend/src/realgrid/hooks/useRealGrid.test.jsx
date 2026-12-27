import { StrictMode } from 'react'
import { render } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { useRealGrid } from './useRealGrid'
import { fields } from '../../features/products/grid/productFields'
import { columns } from '../../features/products/grid/productColumns'

const instances = vi.hoisted(() => ({ views: [], providers: [] }))
vi.mock('realgrid', () => ({
  default: { setLicenseKey: vi.fn() },
  GridView: class {
    constructor() { instances.views.push(this) }
    setDataSource = vi.fn()
    setColumns = vi.fn()
    setEditOptions = vi.fn()
    destroy = vi.fn()
  },
  LocalDataProvider: class {
    constructor() { instances.providers.push(this) }
    setFields = vi.fn()
    setRows = vi.fn()
    destroy = vi.fn()
  },
}))

function Demo({ rows }) {
  const { host } = useRealGrid(fields, columns, rows)
  return <div ref={host}/>
}

test('StrictMode disposes each pair once and updates with copied rows', () => {
  const disconnect = vi.fn()
  vi.stubGlobal('ResizeObserver', class { observe = vi.fn(); disconnect = disconnect })
  const { rerender, unmount } = render(<StrictMode><Demo rows={[]}/></StrictMode>)
  const rows = [{ id: 5 }]
  const count = instances.views.length
  rerender(<StrictMode><Demo rows={rows}/></StrictMode>)
  expect(instances.views.length).toBe(count)
  const last = instances.providers.at(-1)
  expect(last.setRows).toHaveBeenLastCalledWith(rows)
  expect(last.setRows.mock.lastCall[0][0]).not.toBe(rows[0])
  expect(last.destroy).not.toHaveBeenCalled()
  unmount()
  expect(disconnect).toHaveBeenCalledTimes(count)
  for (const item of [...instances.views, ...instances.providers]) expect(item.destroy).toHaveBeenCalledTimes(1)
  vi.unstubAllGlobals()
})
