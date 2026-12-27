import { useCallback, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchPage } from '../../services/api'
import { loadOptions } from '../products/services/productApi'

export function useDepartments() {
  return useQuery({
    queryKey: ['departments'],
    queryFn: ({ signal }) => loadOptions('departments', signal),
  })
}

export function useRecords(resource, pageSchema) {
  const [params, setParams] = useState({ page: 0, size: 50 })
  const [form, setForm] = useState(null)
  const [selected, setSelected] = useState(0)

  const gridRef = useRef(null)
  const list = useQuery({
    queryKey: [resource, params],
    queryFn: ({ signal }) => fetchPage('/' + resource, params, pageSchema, signal),
    retry: false,
  })
  const rows = list.data?.content
  const current = rows?.[selected] || rows?.[0]
  const filter = (patch) => setParams((prev) => ({ ...prev, page: 0, ...patch }))

  // RealGrid giữ callback trong suốt vòng đời của grid. Luôn đọc dữ liệu trang mới nhất.
  const currentPage = useRef(null)
  currentPage.current = { rows, current }
  const editRow = useCallback((dataRow) => {
    const page = currentPage.current
    setForm(page.rows[dataRow] ?? page.current)
  }, [])
  const connectGrid = useCallback((grid) => {
    gridRef.current = grid
    grid.onCurrentRowChanged = (_, previousRow, dataRow) => setSelected(dataRow)
  }, [])
  const resetSelection = useCallback(() => setSelected(0), [])
  function changePage(page, size) {
    setParams((previous) => ({ ...previous, page: size === previous.size ? page - 1 : 0, size }))
  }
  return {
    list,
    rows,
    current,
    params,
    filter,
    changePage,
    form,
    setForm,
    gridRef,
    editRow,
    connectGrid,
    resetSelection,
  }
}
