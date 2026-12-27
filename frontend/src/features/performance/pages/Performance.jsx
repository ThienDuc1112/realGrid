import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Button, Input, Pagination, Select, Space, Spin } from 'antd'
import { useRealGrid } from '../../../realgrid/hooks/useRealGrid'
import { fetchPage } from '../../../services/api'
import { transactions } from '../../finance/grid/transactionGrid'
import { usePreferences } from '../../../stores/preferences'
import light from 'realgrid/realgrid-style.css?url'
import dark from 'realgrid/realgrid-dark.css?url'
import '../../shared/records.css'

const modes = {
  server: 'Phân trang server',
  lazy: 'Nạp nối tiếp',
  local: 'Phân trang local',
  all: 'Toàn bộ',
}
const empty = []
const size = 100
const paint = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
const format = (n) => Math.round(n * 10) / 10
const configure = (grid) => {
  grid.setCheckBar({ visible: false })
  grid.setStateBar({ visible: false })
  grid.setSortingOptions({ enabled: false })
  grid.setDisplayOptions({ rowHeight: 30 })
  grid.setFooter({ visible: false })
}
const columns = [
  { name: 'transactionId', fieldName: 'transactionId', header: { text: 'ID' }, width: 95 },
  ...transactions.columns,
]

export default function Performance() {
  const [mode, setMode] = useState('server')
  const [keyword, setKeyword] = useState('')
  const [sort, setSort] = useState('id,asc')
  const [page, setPage] = useState(0)
  const [pass, repeat] = useState(0)
  const [stats, setStats] = useState(null)
  const [history, setHistory] = useState([])
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const theme = usePreferences((s) => s.dark)
  const { grid, provider, host, error, initMs } = useRealGrid(
    transactions.fields,
    columns,
    empty,
    configure,
  )
  const [comparison, setComparison] = useState(null)
  const [comparing, setComparing] = useState(false)
  async function compareUpdates() {
    const ds = provider.current
    if (!ds || busy) return
    const count = Math.min(100, ds.getRowCount())
    const values = Array.from({ length: count }, (_, row) => ds.getValue(row, 'revenue'))
    setBusy(true)
    setComparing(true)
    try {
      const timed = async (batch) => {
        const start = performance.now()
        if (batch) ds.beginUpdate()
        try {
          for (let i = 0; i < values.length; i++) ds.setValue(i, 'revenue', values[i] + (batch ? 0 : 1))
        } finally {
          if (batch) ds.endUpdate(true)
        }
        await paint()
        return format(performance.now() - start)
      }
      const single = await timed(false)
      if (ds !== provider.current) return
      const grouped = await timed(true)
      setComparison({ single, grouped, count })
    } finally {
      setBusy(false)
      setComparing(false)
    }
  }
  const current = useRef()
  const load = useCallback(
    async (index, append = false) => {
      const view = grid.current,
        ds = provider.current
      if (!view || !ds || error) return
      current.current?.abort()
      const controller = new AbortController()
      const { signal } = controller
      current.current = controller
      const started = performance.now()
      const bulk = mode === 'all' || mode === 'local'
      setProblem('')
      setBusy(true)
      if (!append) setStats(null)
      try {
        if (!append) {
          view.setPaging(false)
          ds.setRows([])
        }
        let apiMs = 0,
          total = 0,
          pages = 1
        const seen = new Set()
        if (append) for (let i = 0; i < ds.getRowCount(); i++) seen.add(ds.getValue(i, 'transactionId'))
        for (let i = 0; i < pages; i++) {
          const start = performance.now()
          const data = await fetchPage(
            bulk ? '/transactions/benchmark' : '/transactions',
            { keyword, sort, page: bulk ? i : index, ...(bulk ? {} : { size }) },
            transactions.page,
            signal,
          )
          if (signal.aborted) return
          apiMs += performance.now() - start
          total = data.totalElements
          if (bulk) pages = Math.ceil(total / 5000)
          const fresh = data.content.filter((row) => {
            if (seen.has(row.transactionId)) return false
            seen.add(row.transactionId)
            return true
          })
          ds.addRows(fresh)
        }
        if (mode === 'local' && total) view.setPaging(true, size)
        await paint()
        if (signal.aborted) return
        const time = performance.now() - started
        const count = ds.getRowCount()
        const result = {
          mode,
          sort,
          keyword,
          total,
          count,
          api: format(apiMs),
          init: format(initMs.current),
          time: format(time),
          update: format(time - apiMs),
          first: count ? ds.getValue(0, 'transactionId') : null,
          last: count ? ds.getValue(count - 1, 'transactionId') : null,
        }
        setPage(index)
        setStats(result)
        setHistory((prev) => [result, ...prev].slice(0, 12))
      } catch (e) {
        if (!signal.aborted) setProblem(e.message)
      } finally {
        if (!signal.aborted) setBusy(false)
      }
    },
    [mode, keyword, sort, error, grid, provider, initMs],
  )
  useEffect(() => {
    load(0)
    return () => current.current?.abort()
  }, [load, pass])
  const more = mode === 'lazy' && stats && stats.count < stats.total
  useEffect(() => {
    const view = grid.current
    if (!view || !more || busy || problem) return
    view.onScrollToBottom = () => load(page + 1, true)
    return () => {
      view.onScrollToBottom = undefined
    }
  }, [grid, more, busy, problem, page, load])

  return (
    <div className="enterprise">
      <link rel="stylesheet" href={theme ? dark : light} />
      <h1>Hiệu năng RealGrid</h1>
      <p>Cùng dữ liệu giao dịch. Mỗi trang 100 dòng. Chế độ local tải từng lô 5.000 dòng.</p>
      <div inert={comparing}>
        <Space wrap>
          <Select
            value={mode}
            style={{ width: 200 }}
            aria-label="Chế độ tải"
            onChange={setMode}
            options={Object.entries(modes).map(([value, label]) => ({ value, label }))}
          />
          <Select
            value={sort}
            aria-label="Thứ tự"
            style={{ width: 185 }}
            onChange={setSort}
            options={[
              { value: 'id,asc', label: 'ID tăng dần' },
              { value: 'revenue,desc', label: 'Doanh thu giảm dần' },
            ]}
          />
          <Input.Search placeholder="Tìm nhóm giao dịch" onSearch={setKeyword} allowClear />
          <Button onClick={() => repeat((n) => n + 1)}>Đo lại</Button>
          <Button disabled={busy || !stats?.count} onClick={compareUpdates}>
            So sánh cập nhật
          </Button>
          {more && (
            <Button disabled={busy} onClick={() => load(page + 1, true)}>
              Nạp thêm
            </Button>
          )}
        </Space>
      </div>
      {(error || problem) && <Alert type="error" message={error || problem} />}
      {busy && <Spin />}
      {stats && (
        <p role="status" data-testid="metrics" data-result={JSON.stringify(stats)}>
          Đã nạp {stats.count} / {stats.total} · API {stats.api} ms · Khởi tạo {stats.init} ms · Nạp và
          vẽ {stats.update} ms · Tổng {stats.time} ms
        </p>
      )}
      {stats && stats.total < 100000 && <p>Chưa đủ 100.000 dòng cho phép đo LARGE.</p>}
      <div ref={host} aria-label="RealGrid hiệu năng" style={{ height: 400 }} />
      {stats && ['local', 'server'].includes(mode) && (
        <Pagination
          current={page + 1}
          pageSize={size}
          total={stats.total}
          disabled={busy}
          showSizeChanger={false}
          onChange={(n) => {
            if (mode === 'server') load(n - 1)
            else {
              grid.current.setPage(n - 1)
              setPage(n - 1)
            }
          }}
        />
      )}
      <h2>So sánh trong phiên</h2>
      {comparison && (
        <p data-testid="updates" data-result={JSON.stringify(comparison)}>
          {comparison.count} ô giá trị mẫu · Từng ô {comparison.single} ms · Gộp lô {comparison.grouped}{' '}
          ms. Không gửi lên server.
        </p>
      )}
      <p>
        Vùng grid cao 400 px, ước tính tối đa 14 dòng trong khung ở 30 px/dòng. Tổng đo từ lúc yêu cầu
        đến hai khung hình sau khi nạp xong, gồm thời gian API và Zod.
      </p>
      {history.map((s, i) => (
        <div key={i} className="lab-panel">
          {modes[s.mode]} · {s.sort} · {s.keyword || 'Tất cả'} · {s.count} dòng · {s.time} ms (API{' '}
          {s.api} ms) · ID {s.first} → {s.last}
        </div>
      ))}
    </div>
  )
}
