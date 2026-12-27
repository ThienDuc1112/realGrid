import { useEffect, useRef, useState } from 'react'
import RealGrid, { GridView, LocalDataProvider } from 'realgrid'
import { license } from '../license'

if (license) RealGrid.setLicenseKey(license)

export function useRealGrid(fields, columns, rows, configure, onLoad, undoable = false) {
  const host = useRef(null)
  const grid = useRef(null)
  const provider = useRef(null)
  const initMs = useRef(0)
  const [error, setError] = useState(false)

  useEffect(() => {
    const node = host.current
    const observer = new ResizeObserver(() => grid.current?.resetSize())
    try {
      const start = performance.now()
      provider.current = new LocalDataProvider(undoable)
      grid.current = new GridView(node)
      grid.current.setDataSource(provider.current)
      provider.current.setFields(fields)
      grid.current.setColumns(columns)
      grid.current.setEditOptions({ editable: false })
      configure?.(grid.current, provider.current)
      if (import.meta.env.MODE === 'test') node.testGrid = { grid: grid.current, provider: provider.current }
      observer.observe(node)
      initMs.current = performance.now()-start
    } catch (e) {
      setError(e.name === 'LicenseError' ? 'License RealGrid không hợp lệ cho môi trường này.' : 'Không thể khởi tạo RealGrid.')
    }
    return () => {
      observer.disconnect()
      if (import.meta.env.MODE === 'test') delete node.testGrid
      grid.current?.destroy()
      provider.current?.destroy()
      grid.current = provider.current = null
      node.replaceChildren()
    }
  }, [fields, columns, configure, undoable])

  useEffect(() => {
    try {
      provider.current?.setRows(rows.map(row => ({ ...row })))
      if (grid.current) onLoad?.(grid.current, provider.current)
    } catch {
      setError('Không nạp được dữ liệu vào RealGrid.')
    }
  }, [rows, fields, columns, configure, onLoad, undoable])

  return { host, grid, provider, error, initMs }
}
