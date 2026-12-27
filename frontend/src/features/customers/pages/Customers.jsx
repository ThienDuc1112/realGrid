import { useCallback, useMemo, useState } from 'react'
import { Button, Input, Select, Space, message } from 'antd'
import { z } from 'zod'

import BaseRealGrid from '../../../realgrid/components/BaseRealGrid'
import RecordForm from '../../shared/RecordForm'
import RecordList from '../../shared/RecordList'
import { useRecords } from '../../shared/useRecords'
import { customers, configureCustomersGrid, copySelection } from '../grid/customerGrid'

export default function Customers() {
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
    editRow,
    connectGrid,
    resetSelection,
  } = useRecords('customers', customers.page)
  const [find, setFind] = useState('')

  const [notify, context] = message.useMessage()

  const columns = useMemo(() => customers.columns.map((column) => ({ ...column })), [])
  const configure = useCallback(
    (grid) => {
      connectGrid(grid)
      configureCustomersGrid(grid, editRow)
    },
    [connectGrid, editRow],
  )

  function findNext() {
    const grid = gridRef.current
    const needle = find.trim().toLowerCase()
    const start = grid.getCurrent().itemIndex ?? -1
    for (let i = 1; i <= grid.getItemCount(); i++) {
      const itemIndex = (start + i) % grid.getItemCount()
      const column = columns.find((c) =>
        String(grid.getValue(itemIndex, c.name) ?? '')
          .toLowerCase()
          .includes(needle),
      )
      if (column && needle) {
        grid.setCellStyleCallback((_, model) =>
          model.index.itemIndex === itemIndex && model.index.column === column.name
            ? 'lab-found'
            : undefined,
        )
        grid.setCurrent({ itemIndex, column: column.name }, true)
        grid.setFocus()
        return
      }
    }
    notify.info('Không có kết quả trong trang này')
  }
  async function pasteEmail() {
    try {
      const email = z.email().parse((await navigator.clipboard.readText()).trim())
      setForm({ ...current, email })
    } catch {
      notify.error('Không đọc được email hợp lệ từ clipboard')
    }
  }

  async function exportCheckedCustomers() {
    const grid = gridRef.current
    if (!grid.getCheckedRows().length) return notify.warning('Đánh dấu ít nhất một khách hàng')
    try {
      const { default: zip } = await import('jszip')
      grid.exportGrid({
        type: 'excel',
        target: 'local',
        zip,
        fileName: 'customers.xlsx',
        onlyCheckedItems: true,
      })
    } catch {
      notify.error('Không thể xuất Excel')
    }
  }

  return (
    <div className="enterprise">
      {context}

      <h1>Khách hàng</h1>
      <p>Tổng chi và số đơn chỉ tính đơn hoàn tất.</p>
      <Space wrap>
        <Input.Search
          allowClear
          placeholder={'Tìm tên hoặc mã'}
          onSearch={(keyword) => filter({ keyword })}
        />

        <Input.Search
          style={{ width: 160 }}
          allowClear
          placeholder="Quốc gia"
          onSearch={(country) => filter({ country })}
        />
        <Input.Search
          style={{ width: 160 }}
          allowClear
          placeholder="Thành phố"
          onSearch={(city) => filter({ city })}
        />
        <Select
          style={{ width: 130 }}
          placeholder="Hạng"
          allowClear
          options={['Gold', 'Silver'].map((value) => ({ value }))}
          onChange={(loyalty) => filter({ loyalty })}
        />

        <Button type="primary" onClick={() => setForm({})}>
          Thêm mới
        </Button>
      </Space>

      {form && (
        <RecordForm
          path="customers"
          config={customers}
          notify={notify}
          initial={form}
          close={() => setForm(null)}
        />
      )}
      <RecordList list={list} params={params} changePage={changePage}>
        <Space wrap>
          <Button onClick={() => setForm(current)}>Sửa #{current?.customerId}</Button>

          <Input
            style={{ width: 175 }}
            placeholder="Tìm trong trang"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            onPressEnter={findNext}
          />
          <Button onClick={findNext}>Tìm tiếp</Button>
          <Button onClick={() => copySelection(gridRef.current)}>Sao chép</Button>
          <Button onClick={pasteEmail}>Dán email để sửa</Button>

          <Button onClick={exportCheckedCustomers}>Excel · Khách đã chọn</Button>
        </Space>
        <BaseRealGrid
          label="RealGrid Khách hàng"
          fields={customers.fields}
          columns={columns}
          rows={rows}
          configure={configure}
          onLoad={resetSelection}
        />
      </RecordList>
    </div>
  )
}
