import { useState } from 'react'
import { Alert, Button, Modal } from 'antd'
import { useQueryClient } from '@tanstack/react-query'
import { client } from '../../../services/api'
import { readWorkbook } from '../services/importWorkbook'

export default function ImportProducts({notify}) {
  const [open,setOpen]=useState(false)
  const [rows,setRows]=useState([])
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const cache=useQueryClient()
  async function read(event) {
    const file=event.target.files[0]
    if (!file) return
    setBusy(true)
    setRows([])
    setError('')
    try { setRows(await readWorkbook(file)) }
    catch(e) { setError(e.message) }
    finally { setBusy(false) }
  }
  async function submit() {
    setBusy(true)
    try {
      await client.post('/products/import',{rows:rows.map(row=>row.values)})
      await cache.invalidateQueries({queryKey:['products']})
      notify.success('Đã nhập '+rows.length+' sản phẩm')
      setOpen(false)
    } catch(e) {
      const body=e.response?.data
      setError(body?.code==='CONFLICT' ? 'Trùng SKU. Không nhập dòng nào.' : body?.message || 'Không xác nhận được kết quả')
    } finally { setBusy(false) }
  }
  return <>
    <Button onClick={()=>{setRows([]);setError('');setOpen(true)}}>Nhập Excel</Button>
    <Modal title="Nhập sản phẩm" open={open} destroyOnHidden onCancel={()=>!busy && setOpen(false)}
      onOk={submit} okText="Xác nhận nhập" cancelText="Huỷ" confirmLoading={busy}
      okButtonProps={{disabled:busy || !rows.length || rows.some(r=>r.error)}}>
      <p>Sheet đầu (.xlsx), tối đa 200 dòng. Tên cột theo thứ tự bất kỳ</p>
      <p><code>sku, productName, categoryId, brandId, price, cost, active</code></p>
      <input aria-label="Chọn XLSX" type="file" accept=".xlsx" disabled={busy} onChange={read}/>
      {error && <Alert message={error} type="error"/>}
      <ol style={{maxHeight:300,overflow:'auto'}}>{rows.map(({line,values,error},index)=>
        <li key={index}>Dòng {line} · {values.sku} · {values.productName} · {values.price} ₫
          {error && <strong> · Lỗi {error}</strong>}</li>)}</ol>
    </Modal>
  </>
}
