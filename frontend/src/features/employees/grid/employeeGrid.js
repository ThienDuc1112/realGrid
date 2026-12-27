import { z } from 'zod'
const money = { numberFormat: '#,##0.##', styleName: 'lab-number' }
const groupMoney = (expression) => ({
  ...money,
  groupFooter: { expression, ...money },
  footer: { expression, ...money },
})

const schema = z.object({
  employeeId: z.number(),
  employeeCode: z.string(),
  fullName: z.string(),
  department: z.string(),
  position: z.string(),
  salary: z.number(),
  email: z.string(),
  phone: z.string().nullable(),
  hireDate: z.string(),
  employmentStatus: z.string(),
  performanceScore: z.number(),
  departmentId: z.number(),
})
const page = z.object({ content: z.array(schema), totalElements: z.number() })
const attrs = [
  'employeeCode',
  'fullName',
  'departmentId',
  'position',
  'salary',
  'email',
  'phone',
  'hireDate',
  'employmentStatus',
  'performanceScore',
]
const columns = [
  { name: 'employeeCode', header: { text: 'Mã NV' }, width: 110, button: 'action' },
  {
    name: 'fullName',
    header: { text: 'Họ tên' },
    width: 195,
    footer: { text: 'Lương trung bình' },
    renderer: { type: 'icon', iconUrl: '/staff.svg' },
  },
  { name: 'department', header: { text: 'Phòng ban' }, width: 140 },
  { name: 'position', header: { text: 'Chức vụ' }, width: 140 },
  {
    name: 'performanceScore',
    header: { text: 'Hiệu suất' },
    width: 120,
    displayCallback: (_, index, v) => (v >= 80 ? '★ ' : '') + v,
    styleCallback: (_, cell) =>
      cell.value >= 80 ? 'lab-positive' : cell.value < 50 ? 'lab-negative' : undefined,
  },
  { name: 'salary', header: { text: 'Lương (₫)' }, width: 150, ...groupMoney('avg') },
  {
    name: 'email',
    header: { text: 'Email' },
    width: 215,
    renderer: { type: 'link', urlCallback: (_, model) => 'mailto:' + model.value },
  },
  { name: 'phone', header: { text: 'Điện thoại' }, width: 140 },
  { name: 'hireDate', header: { text: 'Ngày vào làm' }, width: 140 },
  { name: 'employmentStatus', header: { text: 'Trạng thái' }, width: 140 },
].map((column) => ({ ...column, fieldName: column.name }))
const fields = columns.map(({ name }) => ({
  fieldName: name,
  dataType: ['salary', 'performanceScore'].includes(name) ? 'number' : 'text',
}))
fields.push({ fieldName: 'employeeId', dataType: 'number' })
export const employees = { title: 'Nhân viên', id: 'employeeId', schema, page, attrs, columns, fields }
export const layoutKey = 'lab.employees.layout.v1'

export function getLayout() {
  try {
    const layout = z
      .array(z.object({ column: z.string(), width: z.number().positive(), visible: z.boolean() }))
      .parse(JSON.parse(localStorage.getItem(layoutKey)))
    const keys = employees.columns.map((c) => c.name)
    if (layout?.length === keys.length && keys.every((key) => layout.some((c) => c.column === key)))
      return layout
  } catch {
    /* Ignore invalid local JSON. */
  }
}

export function configureEmployeesGrid(grid, editRow) {
  grid.setDisplayOptions({ rowHeight: 34, showTooltip: true })
  grid.setStateBar({ visible: false })

  grid.setCheckBar({ visible: false })
  grid.setFooter({ visible: true })

  const layout = getLayout()
  if (layout) {
    grid.setColumnLayout(layout.map((c) => c.column))
    for (const c of layout) {
      grid.setColumnProperty(c.column, 'width', c.width)
      grid.setColumnProperty(c.column, 'visible', c.visible)
    }
  }
  grid.setFixedOptions({ colCount: 2 })
  grid.onCellButtonClicked = (_, index) => editRow(index.dataRow)
  grid.onShowTooltip = (_, index, value) => String(value ?? '')
}
