import { useEffect, useRef, useState } from 'react'
import * as actions from './actions'
import RealGrid, { GridView, LocalDataProvider } from 'realgrid'
import light from 'realgrid/realgrid-style.css?url'
import dark from 'realgrid/realgrid-dark.css?url'

export const defaults = {
  sorting:true, filtering:true, editing:false, check:true, state:true, indicator:true,
  validation:true, selection:'block', height:36, width:165, visible:true, align:'left',
  boolean:'Không:Có', date:'dd/MM/yyyy', number:'#,##0', theme:'light', group:false,
  footer:true, header:true, frozen:false, reverse:false, rows:6, frame:350,
}

const fields = [
  {fieldName:'name',dataType:'text'}, {fieldName:'category',dataType:'text'},
  {fieldName:'price',dataType:'number'}, {fieldName:'active',dataType:'boolean'},
  {fieldName:'created',dataType:'datetime'},
]
const columns = [
  {name:'name',fieldName:'name',header:{text:'Sản phẩm'},width:165,footer:{text:'Tổng'}},
  {name:'category',fieldName:'category',header:{text:'Nhóm'},width:120},
  {name:'price',fieldName:'price',header:{text:'Giá (₫)'},width:112,editor:{type:'number'},
    footer:{expression:'sum',numberFormat:'#,##0'},groupFooter:{expression:'sum',numberFormat:'#,##0'}},
  {name:'active',fieldName:'active',header:{text:'Bán'},width:80},
  {name:'created',fieldName:'created',header:{text:'Ngày tạo'},width:120},
]
const sample = [
  ['Bàn phím K3','Thiết bị',1250000,true],['Chuột M5','Thiết bị',350000,false],
  ['Cáp USB-C','Phụ kiện',95000,true],['Túi chống sốc','Phụ kiện',220000,true],
  ['Loa Mini','Thiết bị',720000,false],['Giá đỡ','Phụ kiện',180000,null],
].map(([name,category,price,active],i)=>({name,category,price,active,created:new Date(2025,4,i+10)}))

function apply(grid,provider,options,before={}) {
  const o=options
  if (o.rows!==before.rows) provider.setRows(sample.slice(0,o.rows).map(row=>({...row})))
  grid.setSortingOptions({enabled:o.sorting})
  grid.setFilteringOptions({enabled:o.filtering})
  if (o.filtering!==before.filtering) {
    if (o.filtering) grid.setColumnFilters('category',['Thiết bị','Phụ kiện'].map(name=>({name,criteria:"value = '"+name+"'"})))
    else grid.clearColumnFilters('category')
  }
  grid.setEditOptions({editable:o.editing,commitByCell:true})
  grid.setCheckBar({visible:o.check})
  grid.setStateBar({visible:o.state})
  grid.setRowIndicator({visible:o.indicator})
  grid.setDisplayOptions({selectionStyle:o.selection,rowHeight:o.height})
  grid.setHeader({visible:o.header})
  grid.setFooter({visible:o.footer})
  grid.setFixedOptions({colCount:o.frozen?1:0})
  if (o.reverse!==before.reverse) {
    const order=columns.map(c=>c.name)
    grid.setColumnLayout(o.reverse?order.reverse():order)
  }
  grid.setColumnProperty('name','width',o.width)
  grid.setColumnProperty('name','styleName','demo-'+o.align)
  grid.setColumnProperty('created','visible',o.visible)
  grid.setColumnProperty('created','datetimeFormat',o.date)
  grid.setColumnProperty('price','numberFormat',o.number)
  grid.setColumnProperty('active','booleanFormat',o.boolean)
  grid.onValidateColumn=(_,column,inserting,value)=>{
    if (o.validation && column.name==='price' && value<0) return {level:'error',message:'Giá không được âm'}
  }
  if (o.group!==before.group) grid.groupBy(o.group?['category']:[])
}

export default function Demo({options=defaults,onReady,onFailure}) {
  const node=useRef(null)
  const extra=useRef(null)
  const dispose=useRef(null)
  const pair=useRef(null)
  const previous=useRef()
  const [error,setError]=useState(false)
  const [event,log]=useState('')
  useEffect(()=>{
    const raw=import.meta.env.VITE_REALGRID_LICENSE?.trim() || ''
    RealGrid.setLicenseKey(raw.match(/^(['"])([^'"\r\n]+)\1\s*;?$/)?.[2] ?? raw)
    const host=node.current
    const provider=new LocalDataProvider(true)
    let grid,observer
    try {
      grid=new GridView(node.current)
      if (options.lesson===107) grid.onInitialized=()=>log('onInitialized · GridView sẵn sàng')
      grid.setDataSource(provider)
      provider.setFields(fields)
      grid.setColumns(columns)
      observer=new ResizeObserver(()=>grid.resetSize())
      observer.observe(node.current)
      pair.current={grid,provider}
      if (import.meta.env.MODE==='test') node.current.testGrid=pair.current
      previous.current=undefined
    } catch { setError(true) }
    return ()=>{
      dispose.current?.()
      dispose.current=null
      observer?.disconnect()
      if (import.meta.env.MODE==='test') delete host.testGrid
      grid?.destroy()
      provider.destroy()
      pair.current=null
    }
  },[])
  useEffect(()=>{
    if (!pair.current) return
    const {grid,provider}=pair.current
    try {
      apply(grid,provider,options,previous.current)
      if (options.lesson) dispose.current=actions['run'+options.lesson](grid,provider,log,extra.current,GridView,LocalDataProvider,RealGrid,sample)
      previous.current=options
      node.current.dataset.options=JSON.stringify(options)
      onReady?.(grid,provider)
    } catch {
      if (previous.current && onFailure) {
        apply(grid,provider,previous.current)
        onFailure(previous.current)
      } else setError(true)
    }
  },[options,onReady,onFailure])
  return <>
    <link rel="stylesheet" href={options.theme==='dark'?dark:light}/>
    <style>{'.rg-root .demo-high{color:#8c2f17;background:#ffe5cc}.rg-root .demo-left{text-align:left}.rg-root .demo-center{text-align:center}.rg-root .demo-right{text-align:right}'}</style>
    {error && <p role="alert">Kiểm tra license và cấu hình demo.</p>}
    <div ref={node} aria-label="RealGrid demo" style={{height:options.frame}}/>
    {event && <p role="status">{event}</p>}
    <div ref={extra} aria-label="Phần thực hành"/>
  </>
}
