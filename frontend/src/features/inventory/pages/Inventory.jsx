import { lazy, Suspense, useCallback, useMemo, useRef, useState } from 'react'
import { Alert, Button, Input, InputNumber, Modal, Pagination, Popconfirm, Select, Skeleton, Space, message } from 'antd'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import dayjs from 'dayjs'
import { useUnsaved } from '../../../hooks/useUnsaved'
import { client, fetchPage } from '../../../services/api'
import { loadOptions } from '../../products/services/productApi'
import { license } from '../../../realgrid/license'
import { fields, stockColumns, setupStock } from '../grid/stock'
import { collectBatch, stockPage } from '../schemas/stock'
import './inventory.css'

const Grid = lazy(() => import('../../../realgrid/components/BaseRealGrid'))
const Trial = lazy(() => import('../components/Trial'))

export default function Inventory() {
  return license ? <StockEditor/> : <Alert type="warning" message="Cần license RealGrid để sửa kho."/>
}

function StockEditor() {
  const [params,setParams] = useState({page:0,size:50,keyword:''})
  const [productId,setProductId] = useState(1)
  const [trial,setTrial] = useState(false)
  const [busy,setBusy] = useState(false)
  const [problem,setProblem] = useState('')
  const [counts,setCounts] = useState([0,0,0])
  const [editing,setEditing] = useState(false)
  const [notify,context] = message.useMessage()
  const api = useRef(null)
  const cache = useQueryClient()
  const dirty = editing || counts.some(Boolean)
  useUnsaved(dirty || busy)
  const warehouses = useQuery({queryKey:['warehouses'],queryFn:({signal})=>loadOptions('warehouses',signal),staleTime:Infinity})
  const stock = useQuery({
    queryKey:['inventory',params],
    queryFn:({signal})=>fetchPage('/inventory',params,stockPage,signal),
    refetchOnWindowFocus:false,refetchOnReconnect:false,
  })
  const columns = useMemo(() => stockColumns(warehouses.data || []),[warehouses.data])
  const rows = useMemo(() => stock.data?.content.map(row => ({
    ...row,lastUpdated:dayjs(row.lastUpdated).format('DD/MM/YYYY HH:mm'),
  })),[stock.data])
  const sync = useCallback(provider => {
    const states = provider.getAllStateRows()
    setCounts(['created','updated','deleted'].map(key => states[key]?.length || 0))
  },[])
  const configure = useCallback((grid,provider) => {
    setupStock(grid,provider,sync)
    grid.onEditChange = () => setEditing(true)
    grid.onEditCanceled = grid.onCellEdited = () => setEditing(false)
  },[sync])
  const loaded = useCallback((grid,provider) => {
    provider.clearCommandStack()
    provider.clearSavePoints()
    api.current = {grid,provider,point:provider.savePoint(true)}
    sync(provider)
    setEditing(false)
  },[sync])
  async function action(kind) {
    if (!api.current || busy) return
    const {grid,provider,point} = api.current
    setProblem('')
    try {
      if (kind==='cancel') {
        grid.cancel()
        provider.rollback(point)
        loaded(grid,provider)
        return
      }
      if (grid.isEditing() || grid.isItemEditing()) grid.commit()
      setEditing(false)
      if (kind==='undo') grid.undo()
      if (kind==='redo') grid.redo()
      if (kind==='delete') {
        const row = grid.getCurrent().dataRow
        if (row == null || row<0) throw new Error('Chọn một dòng cần xoá.')
        provider.removeRow(row)
      }
      if (kind==='add') {
        if (!productId) throw new Error('Nhập mã sản phẩm.')
        setBusy(true)
        const {data} = await client.get('/products/'+productId)
        const row = provider.addRow({warehouseId:params.warehouseId || warehouses.data[0].value,
          productId:data.id,sku:data.sku,productName:data.productName,quantity:0,reservedQuantity:0,
          reorderLevel:0,availableQuantity:0,location:''})
        grid.setCurrent({itemIndex:grid.getItemIndex(row),column:'warehouseId'})
      }
      if (kind==='save') {
        const batch = collectBatch(provider)
        if (!batch.changes.length && !batch.deleted.length) return
        setBusy(true)
        await client.post('/inventory/batch',batch)
        // Discard the submitted draft even if the subsequent read fails.
        provider.clearRowStates(true)
        loaded(grid,provider)
        await cache.invalidateQueries({queryKey:['products']})
        await cache.invalidateQueries({queryKey:['inventory'],refetchType:'none'})
        const result = await stock.refetch()
        if (result.isError) {
          setProblem('Đã lưu. Không tải lại được dữ liệu, hãy tải lại trang.')
          return
        }
        if (!result.data.content.length && params.page>0) setParams({...params,page:params.page-1})
        notify.success('Đã lưu tồn kho')
        return
      }
      sync(provider)
    } catch (error) {
      if (error.row != null) grid.setCurrent({itemIndex:grid.getItemIndex(error.row),column:'quantity'})
      const response = error.response?.data
      setProblem(response?.code==='CONFLICT' ? 'Trùng cặp kho và sản phẩm. Kiểm tra các dòng đã sửa.'
        : error.code==='ERR_NETWORK' ? 'Mất kết nối. Kiểm tra dữ liệu trước khi thử lại.'
        : response?.message || error.message || 'Không lưu được dữ liệu')
    } finally {
      setBusy(false)
    }
  }
  const locked = busy || dirty
  return <div className="stock">
    {context}
    <h1>Kho hàng</h1>
    <p>Commit ghi vào DataProvider. Chọn Lưu thay đổi để ghi cả lô vào H2.</p>
    <Space wrap>
      <Input.Search placeholder="Tìm tên hoặc SKU" disabled={locked} allowClear
        onSearch={keyword => setParams({...params,keyword,page:0})}/>
      <Select placeholder="Tất cả kho" options={warehouses.data} disabled={locked} allowClear style={{width:200}}
        onChange={warehouseId=>setParams({...params,warehouseId,page:0})}/>
      <Button onClick={()=>setTrial(true)}>Thử ngày và xác nhận</Button>
    </Space>
    <Space wrap>
      <InputNumber aria-label="Mã sản phẩm" min={1} precision={0} value={productId} onChange={setProductId}/>
      <Button disabled={busy || !warehouses.data?.length} onClick={()=>action('add')}>Thêm theo ID</Button>
      <Popconfirm title="Đánh dấu xoá dòng hiện tại?" onConfirm={()=>action('delete')} okText="Đồng ý" cancelText="Huỷ">
        <Button disabled={busy} danger>Xoá dòng</Button>
      </Popconfirm>
      <Button disabled={busy} onClick={()=>action('undo')}>Undo</Button>
      <Button disabled={busy} onClick={()=>action('redo')}>Redo</Button>
      <Button disabled={busy} onClick={()=>action('cancel')}>Huỷ thay đổi</Button>
      <Button type="primary" loading={busy} onClick={()=>action('save')}>Lưu thay đổi</Button>
    </Space>
    <p role="status">Thêm {counts[0]} · Sửa {counts[1]} · Xoá {counts[2]} {dirty && '· Chưa lưu'}</p>
    {problem && <Alert type="error" message={problem}/>}
    {(stock.isError || warehouses.isError) && <Alert type="error" message="Không tải được dữ liệu kho."
      action={<Button disabled={dirty} onClick={()=>{stock.refetch();warehouses.refetch()}}>Thử lại</Button>}/>}
    {(stock.isPending || warehouses.isPending) && <Skeleton active/>}
    <Suspense fallback={<Skeleton active/>}>
      {rows && warehouses.data && <div inert={busy}>
        <Grid label="RealGrid kho" {...{fields,columns,rows,configure,onLoad:loaded}} undoable/>
        {!rows.length && <p>Không có bản ghi phù hợp.</p>}
      </div>}
      {trial && <Modal open title="Điều chỉnh thử" footer={null} onCancel={()=>setTrial(false)}><Trial/></Modal>}
    </Suspense>
    <Pagination disabled={locked} current={params.page+1} total={stock.data?.totalElements || 0}
      pageSize={params.size} showSizeChanger={false} onChange={page=>setParams({...params,page:page-1})}/>
  </div>
}
