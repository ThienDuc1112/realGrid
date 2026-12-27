import { z } from 'zod'
const money = { numberFormat: '#,##0.##', styleName: 'lab-number' }

const schema = z.object({
  customerId: z.number(),
  customerCode: z.string(),
  customerName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  country: z.string(),
  city: z.string(),
  customerType: z.string(),
  loyaltyLevel: z.string(),
  totalOrders: z.number(),
  totalSpent: z.number(),
  registeredAt: z.string(),
})
const page = z.object({ content: z.array(schema), totalElements: z.number() })
const attrs = [
  'customerCode',
  'customerName',
  'email',
  'phone',
  'country',
  'city',
  'customerType',
  'loyaltyLevel',
]
const columns = [
  { name: 'customerCode', header: { text: 'Mã KH' }, width: 140 },
  { name: 'customerName', header: { text: 'Khách hàng' }, width: 195 },
  { name: 'email', header: { text: 'Email' }, width: 220 },
  { name: 'phone', header: { text: 'Điện thoại' }, width: 140 },
  { name: 'country', header: { text: 'Quốc gia' }, width: 140 },
  { name: 'city', header: { text: 'Thành phố' }, width: 140 },
  { name: 'customerType', header: { text: 'Loại khách' }, width: 140 },
  { name: 'loyaltyLevel', header: { text: 'Hạng' }, width: 140 },
  { name: 'totalOrders', header: { text: 'Đơn hoàn tất' }, width: 140 },
  { name: 'totalSpent', header: { text: 'Đã chi (₫)' }, width: 165, ...money },
  {
    name: 'registeredAt',
    header: { text: 'Đăng ký' },
    width: 140,
    displayCallback: (_, index, v) => v?.slice(0, 10),
  },
].map((column) => ({ ...column, fieldName: column.name }))
const fields = columns.map(({ name }) => ({
  fieldName: name,
  dataType: ['totalOrders', 'totalSpent'].includes(name) ? 'number' : 'text',
}))
fields.push({ fieldName: 'customerId', dataType: 'number' })
export const customers = { title: 'Khách hàng', id: 'customerId', schema, page, attrs, columns, fields }

export function configureCustomersGrid(grid, editRow) {
  grid.setDisplayOptions({ rowHeight: 34, showTooltip: true })
  grid.setStateBar({ visible: false })

  // Cho phép đánh dấu nhiều khách hàng để xuất Excel.
  grid.setCheckBar({ visible: true, exclusive: false, showAll: true })
  grid.setFooter({ visible: true })

  grid.setContextMenu([{ label: 'Sao chép ô' }, { label: 'Sửa khách hàng' }])
  grid.onContextMenuItemClicked = (_, item, click) =>
    item.label === 'Sao chép ô' ? copySelection(grid) : editRow(click.dataRow)
  grid.setColumnFilters(
    'loyaltyLevel',
    ['Gold', 'Silver'].map((name) => ({ name, criteria: "value = '" + name + "'" })),
  )
}
export function copySelection(grid) {
  grid.copyToClipboard(grid.getSelection(), true)
}
