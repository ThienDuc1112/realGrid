import { useCallback, useMemo, useState } from 'react'
import { Button, Input, Select, Space, message, DatePicker } from 'antd'

import BaseRealGrid from '../../../realgrid/components/BaseRealGrid'
import RecordForm from '../../shared/RecordForm'
import RecordList from '../../shared/RecordList'
import { useRecords, useDepartments } from '../../shared/useRecords'
import { transactions, configureFinanceGrid } from '../grid/transactionGrid'
function Totals({ rows }) {
  const amounts = rows.map((row) => row.netAmount)
  const sum = amounts.reduce((n, v) => n + v, 0)
  const format = (n) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 })
  return (
    <div className="lab-totals">
      <strong>Ròng trên trang (₫)</strong> · {rows.length} dòng · Tổng {format(sum)}
      {' · '}TB {format(sum / rows.length)} · Thấp nhất {format(Math.min(...amounts))} · Cao nhất{' '}
      {format(Math.max(...amounts))}
    </div>
  )
}

export default function Finance() {
  const {
    list,
    rows,
    current,
    params,
    filter,
    changePage,
    form,
    setForm,
    gridRef,
    connectGrid,
    resetSelection,
  } = useRecords('transactions', transactions.page)
  const departments = useDepartments()
  const [group, setGroup] = useState('')

  const [notify, context] = message.useMessage()

  const columns = useMemo(() => transactions.columns.map((column) => ({ ...column })), [])
  const configure = useCallback(
    (grid) => {
      connectGrid(grid)
      configureFinanceGrid(grid)
    },
    [connectGrid],
  )
  const loaded = useCallback(
    (grid) => {
      resetSelection()
      grid.groupBy(group ? group.split(',') : [])
    },
    [group, resetSelection],
  )

  async function exportCurrentPage() {
    const grid = gridRef.current
    try {
      const { default: zip } = await import('jszip')
      grid.exportGrid({
        type: 'excel',
        target: 'local',
        zip,
        fileName: 'transactions.xlsx',
        onlyCheckedItems: false,
      })
    } catch {
      notify.error('Không thể xuất Excel')
    }
  }

  return (
    <div className="enterprise">
      {context}

      <h1>Tài chính</h1>
      <p>Xem thu chi theo ngày và phòng ban. Đơn vị VND.</p>
      <Space wrap>
        <Input.Search allowClear placeholder={'Tìm nhóm'} onSearch={(keyword) => filter({ keyword })} />

        <Select
          style={{ width: 180 }}
          allowClear
          placeholder="Phòng ban"
          options={departments.data}
          onChange={(departmentId) => filter({ departmentId })}
        />

        <DatePicker.RangePicker onChange={(_, dates) => filter({ from: dates[0], to: dates[1] })} />

        <Button type="primary" onClick={() => setForm({})}>
          Thêm mới
        </Button>
      </Space>

      {form && (
        <RecordForm
          path="transactions"
          config={transactions}
          notify={notify}
          initial={form}
          close={() => setForm(null)}
          departments={departments.data}
        />
      )}
      <RecordList list={list} params={params} changePage={changePage}>
        <Space wrap>
          <Button onClick={() => setForm(current)}>Sửa #{current?.transactionId}</Button>

          <Select
            style={{ width: 220 }}
            value={group}
            onChange={setGroup}
            options={[
              { value: '', label: 'Không nhóm' },
              { value: 'department', label: 'Theo phòng ban' },
              { value: 'category', label: 'Theo nhóm' },
              { value: 'department,category', label: 'Phòng ban → Nhóm' },
            ]}
          />

          <Button onClick={exportCurrentPage}>Excel · Trang hiện tại</Button>
          <Button onClick={() => window.print()}>In tổng hợp trang</Button>
        </Space>
        <BaseRealGrid
          label="RealGrid Tài chính"
          fields={transactions.fields}
          columns={columns}
          rows={rows}
          configure={configure}
          onLoad={loaded}
        />
        <Totals rows={rows} />
      </RecordList>
    </div>
  )
}
