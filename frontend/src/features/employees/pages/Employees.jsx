import { useCallback, useMemo } from 'react'
import { Button, Input, Select, Space, message, Checkbox, Popover } from 'antd'

import BaseRealGrid from '../../../realgrid/components/BaseRealGrid'
import RecordForm from '../../shared/RecordForm'
import RecordList from '../../shared/RecordList'
import { useRecords, useDepartments } from '../../shared/useRecords'
import { employees, configureEmployeesGrid, layoutKey } from '../grid/employeeGrid'

export default function Employees() {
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
  } = useRecords('employees', employees.page)
  const departments = useDepartments()

  const [notify, context] = message.useMessage()

  const columns = useMemo(() => employees.columns.map((column) => ({ ...column })), [])
  const configure = useCallback(
    (grid) => {
      connectGrid(grid)
      configureEmployeesGrid(grid, editRow)
    },
    [connectGrid, editRow],
  )

  return (
    <div className="enterprise">
      {context}

      <h1>Nhân viên</h1>
      <p>Quản lý hồ sơ, thu nhập và hiệu suất.</p>
      <Space wrap>
        <Input.Search
          allowClear
          placeholder={'Tìm tên hoặc mã'}
          onSearch={(keyword) => filter({ keyword })}
        />

        <Select
          style={{ width: 180 }}
          allowClear
          placeholder="Phòng ban"
          options={departments.data}
          onChange={(departmentId) => filter({ departmentId })}
        />

        <Select
          style={{ width: 150 }}
          defaultValue="id,asc"
          onChange={(sort) => filter({ sort })}
          options={[
            { value: 'id,asc', label: 'Theo ID' },
            { value: 'salary,desc', label: 'Lương giảm dần' },
            { value: 'salary,asc', label: 'Lương tăng dần' },
          ]}
        />

        <Button type="primary" onClick={() => setForm({})}>
          Thêm mới
        </Button>
      </Space>

      {form && (
        <RecordForm
          path="employees"
          config={employees}
          notify={notify}
          initial={form}
          close={() => setForm(null)}
          departments={departments.data}
        />
      )}
      <RecordList list={list} params={params} changePage={changePage}>
        <Space wrap>
          <Button onClick={() => setForm(current)}>Sửa #{current?.employeeId}</Button>

          <Popover
            trigger="click"
            destroyOnHidden
            content={
              <Space direction="vertical">
                {columns.slice(2).map((c) => (
                  <Checkbox
                    key={c.name}
                    defaultChecked={gridRef.current?.columnByName(c.name)?.visible !== false}
                    onChange={(e) =>
                      gridRef.current.setColumnProperty(c.name, 'visible', e.target.checked)
                    }
                  >
                    {c.header.text}
                  </Checkbox>
                ))}
              </Space>
            }
          >
            <Button>Chọn cột</Button>
          </Popover>
          <Button
            onClick={() => {
              const layout = gridRef.current.getColumnNames(true, false).map((column) => {
                const current = gridRef.current.columnByName(column)
                return { column, width: current.width, visible: current.visible !== false }
              })
              localStorage.setItem(layoutKey, JSON.stringify(layout))
              notify.success('Đã lưu bố cục')
            }}
          >
            Lưu bố cục
          </Button>
          <Button
            onClick={() => {
              localStorage.removeItem(layoutKey)
              gridRef.current.setColumns(columns)
              gridRef.current.setColumnLayout(columns.map((c) => c.name))
            }}
          >
            Đặt lại cột
          </Button>
          <Checkbox
            onChange={(e) =>
              gridRef.current.setFixedOptions({ colCount: 2, rowCount: e.target.checked ? 1 : 0 })
            }
          >
            Ghim dòng đầu
          </Checkbox>
        </Space>
        <BaseRealGrid
          label="RealGrid Nhân viên"
          fields={employees.fields}
          columns={columns}
          rows={rows}
          configure={configure}
          onLoad={resetSelection}
        />
      </RecordList>
    </div>
  )
}
