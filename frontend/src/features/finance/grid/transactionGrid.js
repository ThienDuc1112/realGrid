import { z } from 'zod'
const money = { numberFormat: '#,##0.##', styleName: 'lab-number' }
const groupMoney = (expression) => ({
  ...money,
  groupFooter: { expression, ...money },
  footer: { expression, ...money },
})
const negative = (_, cell) => (cell.value < 0 ? 'lab-negative' : undefined)

const schema = z.object({
  transactionId: z.number(),
  transactionDate: z.string(),
  department: z.string(),
  category: z.string(),
  revenue: z.number(),
  expense: z.number(),
  tax: z.number(),
  profit: z.number(),
  netAmount: z.number(),
  departmentId: z.number(),
})
const page = z.object({ content: z.array(schema), totalElements: z.number() })
const attrs = ['transactionDate', 'departmentId', 'category', 'revenue', 'expense', 'tax']
const columns = [
  { name: 'transactionDate', header: { text: 'Ngày' }, width: 140 },
  { name: 'department', header: { text: 'Phòng ban' }, width: 140 },
  { name: 'category', header: { text: 'Nhóm' }, width: 140 },
  {
    name: 'revenue',
    header: { text: 'Doanh thu (₫)' },
    width: 150,
    ...groupMoney('sum'),
    styleCallback: negative,
  },
  {
    name: 'expense',
    header: { text: 'Chi phí (₫)' },
    width: 150,
    ...groupMoney('sum'),
    styleCallback: negative,
  },
  {
    name: 'profit',
    header: { text: 'Lợi nhuận (₫)' },
    width: 150,
    ...groupMoney('sum'),
    styleCallback: negative,
  },
  {
    name: 'tax',
    header: { text: 'Thuế (₫)' },
    width: 150,
    ...groupMoney('sum'),
    styleCallback: negative,
  },
  {
    name: 'netAmount',
    header: { text: 'Ròng (₫)' },
    width: 150,
    ...groupMoney('sum'),
    styleCallback: negative,
  },
].map((column) => ({ ...column, fieldName: column.name }))
const fields = columns.map(({ name }) => ({
  fieldName: name,
  dataType: ['revenue', 'expense', 'profit', 'tax', 'netAmount'].includes(name) ? 'number' : 'text',
}))
fields.push({ fieldName: 'transactionId', dataType: 'number' })
export const transactions = {
  title: 'Tài chính',
  id: 'transactionId',
  schema,
  page,
  attrs,
  columns,
  fields,
}

export function configureFinanceGrid(grid) {
  grid.setDisplayOptions({ rowHeight: 34, showTooltip: true })
  grid.setStateBar({ visible: false })

  grid.setCheckBar({ visible: false })
  grid.setFooter({ visible: true })

  grid.setRowGroup({ expandedAdornments: 'both', collapsedAdornments: 'summary' })
}
