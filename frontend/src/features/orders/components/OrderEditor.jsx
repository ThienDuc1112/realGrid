import { useCallback, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Alert, Button, Input, InputNumber, Popconfirm, Select, Space, message } from 'antd'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import Grid from '../../../realgrid/components/BaseRealGrid'
import { client,fetchPage } from '../../../services/api'
import { product } from '../../products/schemas/product'
import { items } from '../grid/definitions'
import { totals,saveOrder,transitions,lookup } from '../services/orders'
import { useUnsaved } from '../../../hooks/useUnsaved'

const empty = []
export default function OrderEditor({data}) {
  const navigate = useNavigate()
  const cache = useQueryClient()
  const api = useRef(null)
  const [form,setForm] = useState(()=>data?.order || {
    orderNumber:'',customerId:null,orderDate:dayjs().format('YYYY-MM-DD'),discount:0,
    orderStatus:'PENDING',paymentStatus:'UNPAID',
  })
  const [keyword,setKeyword] = useState('')
  const [productId,setProductId] = useState(1)
  const [problem,setProblem] = useState('')
  const [busy,setBusy] = useState(false)
  const [dirty,setDirty] = useState(false)
  const [lines,setLines] = useState(data?.items || empty)
  const [notify,context] = message.useMessage()
  const editable = !data || Boolean(transitions[data.order.orderStatus])
  const customers = useQuery({queryKey:['customerOptions',keyword],enabled:editable,
    queryFn:({signal})=>fetchPage('/orders/customers',{keyword},lookup,signal)})
  useUnsaved(dirty || busy)
  const configure = useCallback((grid,provider)=>{
    api.current = {grid,provider}
    grid.setEditOptions({editable,commitByCell:true})
    grid.setCheckBar({visible:false})
    grid.setFooter({visible:false})
    grid.setDisplayOptions({rowHeight:34})
    grid.onEditChange = () => setDirty(true)
    grid.onCellEdited = () => {
      setDirty(true)
      setLines(provider.getJsonRows())
    }
    grid.onValidateColumn = (_,column,inserting,value) => {
      if (value==null || value<0 || (column.name==='quantity' && (!Number.isInteger(value)||value<1)))
        return {level:'error',message:'Kiểm tra số lượng và đơn giá'}
    }
  },[editable])
  function patch(change) {
    setForm(old=>({...old,...change}))
    setDirty(true)
  }
  const computed = totals(lines,form.discount)
  async function act(kind) {
    if (!api.current || busy) return
    const {grid,provider} = api.current
    setProblem('')
    try {
      if (grid.isEditing() || grid.isItemEditing()) grid.commit()
      if (kind==='add') {
        setBusy(true)
        const p=product.parse((await client.get('/products/'+productId)).data)
        const row=provider.addRow({productId:p.id,sku:p.sku,productName:p.productName,quantity:1,unitPrice:p.price,amount:p.price})
        grid.setCurrent({itemIndex:grid.getItemIndex(row),column:'quantity'})
      }
      if (kind==='remove') {
        const row = grid.getCurrent().dataRow
        if (row==null || row<0) throw new Error('Chọn dòng cần bỏ')
        provider.removeRow(row)
      }
      if (kind==='add' || kind==='remove') {
        setLines(provider.getJsonRows())
        setDirty(true)
        return
      }
      if (kind==='delete') {
        setBusy(true)
        await client.delete('/orders/'+form.orderId)
        await cache.invalidateQueries({queryKey:['orders']})
        setDirty(false)
        setBusy(false)
        setTimeout(()=>navigate('/orders',{replace:true}),0)
        return
      }
      const current = provider.getJsonRows()
      if (!form.customerId || !form.orderNumber.trim() || !form.orderDate || form.discount==null ||
         !current.length || totals(current,form.discount).finalAmount<0)
        throw new Error('Kiểm tra thông tin đơn, mức giảm và ít nhất một dòng hàng.')
      setBusy(true)
      const saved = await saveOrder(form,current)
      setDirty(false)
      setLines(saved.items)
      setForm(saved.order)
      cache.setQueryData(['order',saved.order.orderId],saved)
      await cache.invalidateQueries({queryKey:['orders']})
      notify.success('Đã lưu đơn')
      if (!data) setTimeout(()=>navigate('/orders/'+saved.order.orderId,{replace:true}),0)
    } catch (e) {
      setProblem(e.response?.data?.message || e.message)
    } finally {
      setBusy(false)
    }
  }
  const change = key => value => patch({[key]:value})
  return <section className="order-editor">
    {context}
    <h2>{data ? 'Chi tiết '+data.order.orderNumber : 'Tạo đơn hàng'}</h2>
    <Space wrap>
      <Input disabled={!editable} placeholder="Mã đơn" value={form.orderNumber} onChange={e=>patch({orderNumber:e.target.value})}/>
      <Select disabled={!editable} aria-label="Khách đặt hàng" style={{width:225}} showSearch filterOption={false}
        placeholder="Tìm tên hoặc mã khách" onSearch={setKeyword} loading={customers.isFetching}
        value={form.customerId} onChange={change('customerId')}
        options={customers.data?.content.map(c=>({value:c.id,label:c.name}))}
        labelRender={({label})=>label || data?.order.customerName}/>
      <Input disabled={!editable} aria-label="Ngày đặt" type="date" value={form.orderDate} onChange={e=>patch({orderDate:e.target.value})}/>
      <Select disabled={!editable || !data} aria-label="Trạng thái đơn" value={form.orderStatus} onChange={change('orderStatus')}
        options={(transitions[data?.order.orderStatus] || [form.orderStatus]).map(value=>({value}))}/>
      <Select disabled={!editable} aria-label="Thanh toán" value={form.paymentStatus} onChange={change('paymentStatus')}
        options={['PAID','UNPAID'].map(value=>({value}))}/>
      <InputNumber disabled={!editable} aria-label="Giảm giá" prefix="Giảm ₫" style={{width:160}} value={form.discount}
        min={0} precision={2} onChange={change('discount')}/>
    </Space>
    {customers.error && <Alert type="error" message={customers.error.message}/>}
    {problem && <Alert type="error" message={problem}/>}
    {editable && <Space wrap>
      <InputNumber min={1} precision={0} aria-label="Mã sản phẩm" value={productId} onChange={setProductId}/>
      <Button disabled={busy || !productId} onClick={()=>act('add')}>Thêm sản phẩm theo ID</Button>
      <Button disabled={busy} onClick={()=>act('remove')}>Bỏ dòng</Button>
      <Button loading={busy} type="primary" onClick={()=>act('save')}>Lưu đơn</Button>
      {data?.order.orderStatus==='PENDING' && <Popconfirm title="Xoá đơn chờ xử lý?" okText="Xoá" cancelText="Huỷ"
        onConfirm={()=>act('delete')}><Button danger>Xoá đơn</Button></Popconfirm>}
    </Space>}
    <div inert={busy}><Grid label="Chi tiết đơn" {...items} rows={data?.items || empty} configure={configure}/></div>
    <p>Tiền hàng {computed.totalAmount.toLocaleString('vi-VN')} ₫ · Thuế {computed.tax.toLocaleString('vi-VN')} ₫ ·
      <strong> Thành tiền {computed.finalAmount.toLocaleString('vi-VN')} ₫</strong> {dirty && '· Chưa lưu'}</p>
  </section>
}
