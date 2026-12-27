import { useState } from 'react'
import { Button, Checkbox, Popconfirm, Popover, Segmented, Space } from 'antd'
import { columns } from '../grid/productColumns'
import { client } from '../../../services/api'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export default function ProductToolbar({ grid, checked, notify, resetPage }) {
  const cache = useQueryClient()
  const [hidden,setHidden] = useState([])
  const remove = useMutation({
    mutationFn: ids => client.post('/products/bulk-delete',{ ids }),
    onError: e => notify.error(e.response?.data?.message || 'Không thể xoá lô sản phẩm'),
    onSuccess: async () => {
      resetPage()
      await cache.invalidateQueries({queryKey:['products']})
      notify.success('Đã xoá lô sản phẩm')
    },
  })
  async function exportPage() {
    try {
      const {default: zip} = await import('jszip')
      grid.exportGrid({type:'excel',target:'local',fileName:'san-pham.xlsx',zip})
    } catch {
      notify.error('Không thể xuất Excel. Kiểm tra cấu hình RealGrid.')
    }
  }
  const control = <Space direction="vertical">
    {columns.map(({name,header}) => <Checkbox key={name} checked={!hidden.includes(name)}
      disabled={name==='sku'} onChange={({target}) => {
        grid.setColumnProperty(name,'visible',target.checked)
        setHidden(target.checked ? hidden.filter(c => c!==name) : [...hidden,name])
      }}>{header.text}</Checkbox>)}
    <Button onClick={() => grid.setColumnProperty('productName','width',320)}>Mở rộng tên</Button>
    <Button onClick={() => grid.setColumnLayout(columns.map(c => c.name))}>Thứ tự gốc</Button>
  </Space>
  return <Space wrap style={{padding:'8px 16px'}}>
    <Segmented options={[{label:'Chọn ô',value:'block'},{label:'Chọn dòng',value:'rows'}]}
      onChange={selectionStyle => grid.setDisplayOptions({selectionStyle})}/>
    <Popover trigger="click" content={control}><Button>Cột</Button></Popover>
    <Button onClick={exportPage}>Excel · Trang hiện tại</Button>
    <Popconfirm title={'Xoá ' + checked.length + ' sản phẩm đã đánh dấu?'} okText="Xoá lô" cancelText="Huỷ"
      onConfirm={() => remove.mutate(checked)}>
      <Button danger disabled={!checked.length} loading={remove.isPending}>Xoá đã chọn ({checked.length})</Button>
    </Popconfirm>
    <small>Sắp xếp và lọc trên tiêu đề chỉ áp dụng cho trang này.</small>
  </Space>
}
