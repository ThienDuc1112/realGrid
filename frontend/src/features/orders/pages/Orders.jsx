import { useCallback, useEffect, useRef, useState } from 'react'
import { Alert, Button, Empty, Input, Pagination, Select, Skeleton, Space } from 'antd'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import Grid from '../../../realgrid/components/BaseRealGrid'
import { fetchPage } from '../../../services/api'
import { master,configureMaster } from '../grid/definitions'
import { detail,orderPage,statuses } from '../services/orders'
import OrderEditor from '../components/OrderEditor'
import './orders.css'

export default function Orders() {
  const {id} = useParams()
  const selected = Number(id) || 0
  const navigate = useNavigate()
  const [params,setParams] = useState({page:0,size:50,status:new URLSearchParams(location.search).get('status') || undefined})
  const [group,setGroup] = useState('')
  const [view,setView] = useState(null)
  const suppress = useRef(false)
  const nav = useRef(navigate)
  nav.current = navigate
  const list = useQuery({queryKey:['orders',params],refetchOnWindowFocus:false,
    queryFn:({signal})=>fetchPage('/orders',params,orderPage,signal)})
  const current = useQuery({queryKey:['order',selected],enabled:Boolean(selected),
    refetchOnWindowFocus:false,refetchOnReconnect:false,staleTime:30000,retry:false,
    queryFn:({signal})=>fetchPage('/orders/'+selected,{},detail,signal)})
  const configure = useCallback((grid,provider)=>{
    configureMaster(grid)
  },[])
  const onLoad = useCallback((grid,provider)=>setView({grid,provider}),[])
  useEffect(()=>{
    if (!view || !list.data?.content.length) return
    const {grid,provider} = view
    suppress.current=true
    grid.groupBy(group ? [group] : [])
    const row=list.data.content.findIndex(o=>o.orderId===selected)
    if (row>=0) grid.setCurrent({itemIndex:grid.getItemIndex(row),column:'orderNumber'})
    suppress.current=false
    let pending
    const selectRow = next=>{
      if (!suppress.current && next>=0 && next!=null) {
        const orderId=provider.getValue(next,'orderId')
        if (orderId && orderId!==selected && pending!==orderId) {
          pending=orderId
          nav.current('/orders/'+orderId)
          queueMicrotask(()=>{pending=undefined})
        }
      }
    }
    grid.onCurrentRowChanged=(_,old,next)=>selectRow(next)
    grid.onCellClicked=(_,click)=>selectRow(click.dataRow)
    return ()=>{grid.onCurrentRowChanged=grid.onCellClicked=undefined}
  },[view,selected,group,list.data])
  const filter = change => setParams(old=>({...old,...change,page:0}))
  return <div className="orders">
    <h1>Đơn hàng</h1>
    <p>Chọn một đơn để xem chi tiết. Nhóm và tổng chỉ tính trên trang hiện tại.</p>
    <Space wrap>
      <Input.Search placeholder="Tìm mã đơn hoặc khách" allowClear onSearch={keyword=>filter({keyword})}/>
      <Select aria-label="Lọc trạng thái" value={params.status} placeholder="Mọi trạng thái" style={{width:170}} allowClear
        options={statuses.map(value=>({value}))} onChange={status=>filter({status})}/>
      <Select aria-label="Nhóm theo" value={group} onChange={setGroup} style={{width:175}}
        options={[{value:'',label:'Không nhóm'},{value:'customerName',label:'Theo khách hàng'},{value:'orderStatus',label:'Theo trạng thái'}]}/>
      <Button disabled={!group || !list.data?.content.length} onClick={()=>view?.grid.expandAll()}>Mở nhóm</Button>
      <Button disabled={!group || !list.data?.content.length} onClick={()=>view?.grid.collapseAll()}>Thu nhóm</Button>
      <Button type="primary" onClick={()=>navigate('/orders/new')}>Tạo đơn</Button>
    </Space>
    {list.isPending && <Skeleton active/>}
    {list.error && <Alert type="error" message={list.error.message} action={<Button onClick={()=>list.refetch()}>Thử lại</Button>}/>}
    {list.data && <>
      <Grid label="Danh sách đơn" {...master} rows={list.data.content} configure={configure} onLoad={onLoad}/>
      {!list.data.content.length && <Empty description="Không có đơn hàng"/>}
      <Pagination current={params.page+1} total={list.data.totalElements} showSizeChanger={false}
        pageSize={params.size} onChange={page=>setParams({...params,page:page-1})}/>
    </>}
    {id==='new' ? <OrderEditor key="new"/> : id && <>
      {!selected || current.error ? <Alert type="error" message={current.error?.message || 'Mã đơn không hợp lệ'}
        action={<Button onClick={()=>navigate('/orders')}>Danh sách</Button>}/>
      : current.data ? <OrderEditor key={selected} data={current.data}/> : <Skeleton active/>}
    </>}
  </div>
}
