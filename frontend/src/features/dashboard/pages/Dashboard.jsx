import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Alert, Button, Skeleton } from 'antd'
import { z } from 'zod'
import { fetchPage } from '../../../services/api'
import { license } from '../../../realgrid/license'
import { transactions } from '../../finance/grid/transactionGrid'
import { lazy, Suspense } from 'react'
import '../../shared/records.css'
import './dashboard.css'

const Grid = lazy(() => import('../../../realgrid/components/BaseRealGrid'))
const cards = [
  ['revenue', 'Doanh thu (₫)', '/finance'],
  ['orders', 'Đơn hàng', '/orders'],
  ['pending', 'Đơn chờ', '/orders?status=PENDING'],
  ['products', 'Sản phẩm', '/products'],
  ['lowStock', 'Tồn thấp', '/products?lowStock=true'],
  ['customers', 'Khách hàng', '/customers'],
  ['employees', 'Nhân viên', '/employees'],
]
const graphs = [
  ['monthly', 'Doanh thu tháng (₫)', '/finance'],
  ['sales', 'Đơn theo tháng', '/orders'],
  ['statuses', 'Trạng thái đơn', '/orders'],
  ['inventory', 'Số lượng tồn theo kho', '/inventory'],
]
const series = z.array(z.object({ label: z.string(), amount: z.number() }))
const schema = z.object(
  Object.fromEntries([
    ...cards.map(([key]) => [key, z.number()]),
    ...graphs.map(([key]) => [key, series]),
  ]),
)
const recent = { size: 8, sort: 'transactionDate,desc' }
function setup(grid) {
  grid.setCheckBar({ visible: false })
  grid.setStateBar({ visible: false })
  grid.setFooter({ visible: true })
}

export default function Dashboard() {
  const stats = useQuery({
    queryKey: ['dashboard'],
    queryFn: ({ signal }) => fetchPage('/dashboard', {}, schema, signal),
  })
  const latest = useQuery({
    queryKey: ['transactions', recent],
    queryFn: ({ signal }) => fetchPage('/transactions', recent, transactions.page, signal),
  })
  if (stats.error)
    return (
      <Alert
        type="error"
        message={stats.error.message}
        action={<Button onClick={() => stats.refetch()}>Thử lại</Button>}
      />
    )
  if (!stats.data) return <Skeleton active />
  return (
    <div className="overview">
      <h1>Tổng quan</h1>
      <p>Toàn bộ dữ liệu · Tồn thấp khi ít nhất một kho có lượng khả dụng bằng hoặc dưới ngưỡng.</p>
      <div className="overview-cards">
        {cards.map(([key, label, path]) => (
          <Link className="lab-panel" key={key} to={path}>
            {label}
            <strong>{stats.data[key].toLocaleString('vi-VN')}</strong>
          </Link>
        ))}
      </div>
      <div className="graphs">
        {graphs.map(([key, label, path]) => {
          const points = stats.data[key]
          const max = Math.max(1, ...points.map((p) => p.amount))
          return (
            <section className="lab-panel" key={key}>
              <Link to={path}>{label} ↗</Link>
              {!points.length && <p>Chưa có dữ liệu</p>}
              {points.map((point) => (
                <div key={point.label} className="bar">
                  <span>{point.label}</span>
                  <div>
                    <i style={{ width: (100 * point.amount) / max + '%' }} />
                  </div>
                  <span>{point.amount.toLocaleString('vi-VN')}</span>
                </div>
              ))}
            </section>
          )
        })}
      </div>
      <section className="lab-panel">
        <Link to="/finance">Giao dịch gần đây ↗</Link>
        {latest.error && <Alert type="error" message={latest.error.message} />}
        {latest.isPending && <Skeleton active />}
        {license && latest.data && (
          <Suspense fallback={<Skeleton active />}>
            <Grid
              label="Giao dịch gần đây"
              fields={transactions.fields}
              columns={transactions.columns}
              configure={setup}
              rows={latest.data.content}
            />
          </Suspense>
        )}
        {!license && <p>Cần license RealGrid để xem bảng giao dịch.</p>}
      </section>
    </div>
  )
}
