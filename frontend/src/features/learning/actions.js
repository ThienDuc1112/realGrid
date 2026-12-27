// Mỗi hàm chỉ thao tác trên provider mẫu của bài học.
export function run24(grid) {
  grid.setColumnLayout(['name','category',{name:'sale',header:{text:'Bán hàng'},items:['price','active']},'created'])
}

export function run25(grid) {
  grid.setColumnLayout([{name:'product',header:{text:'Sản phẩm'},items:['name','category']},
    {name:'business',header:{text:'Kinh doanh'},items:[{name:'sale',header:{text:'Giá và trạng thái'},items:['price','active']},'created']}])
}

export function run27(grid) {
  grid.addColumn({name:'copyPrice',fieldName:'price',header:{text:'Giá đối chiếu'},numberFormat:'#,##0.00',width:140},1)
}

export function run28(grid,provider,log) {
  grid.setColumnLayout(['category','name','active','price','created'])
  log('Bố cục hiện tại '+grid.getColumnNames(true,true).join(' → '))
}

export function run29(grid) {
  grid.setDisplayOptions({fitStyle:'evenFill'})
}

export function run33(grid,provider,log) {
  provider.setValue(0,'price',900000)
  log('Trạng thái dòng đầu '+provider.getRowState(0))
}

export function run34(grid,provider) {
  provider.insertRow(0,{name:'Pin dự phòng',category:'Phụ kiện',price:390000,active:true,created:new Date()})
}

export function run35(grid,provider) {
  provider.setOptions({softDeleting:true})
  provider.removeRow(1)
}

export function run36(grid,provider) {
  provider.setValue(1,'price',310000)
}

export function run38(grid) {
  grid.groupBy(['category'])
  grid.expandAll()
}

export function run39(grid) {
  grid.groupBy(['category'])
  grid.collapseAll()
}

export function run40(grid) {
  grid.setRowGroup({expandedAdornments:'both'})
  grid.groupBy(['category'])
}

export function run41(grid) {
  grid.setRowGroup({collapsedAdornments:'summary'})
  grid.groupBy(['category'])
  grid.collapseAll()
}

export function run42(grid) {
  grid.activateColumnFilters('category','Phụ kiện',true)
}

export function run43(grid) {
  grid.orderBy(['price'],['descending'])
}

export function run44(grid,provider) {
  provider.moveRow(0,2)
}

export function run45(grid) {
  grid.setColumnProperty('name','displayCallback',(_,index,v)=>v.toUpperCase())
}

export function run47(grid) {
  grid.setColumnProperty('price','displayCallback',(_,index,v)=>v.toLocaleString('vi-VN',{style:'currency',currency:'VND'}))
}

export function run49(grid) {
  grid.setColumnProperty('created','width',190)
  grid.setColumnProperty('created','datetimeFormat','dd/MM/yyyy HH:mm:ss')
}

export function run51(grid,provider,log,box,GridView,LocalDataProvider,RealGrid,sample) {
  // Preserve the original null separately because a boolean field coerces it to false.
  const unknown=new Set(sample.flatMap((row,i)=>row.active==null?[i]:[]))
  grid.setColumnProperty('active','width',135)
  grid.setColumnProperty('active','displayCallback',(_,index,v)=>unknown.has(index.dataRow)?'Chưa rõ':v?'Có':'Không')
}

export function run52(grid) {
  grid.setColumnProperty('price','displayCallback',(_,index,v)=>v>=500000?'Cao':'Phổ thông')
}

export function run53(grid) {
  grid.setColumnProperty('category','values',['Thiết bị','Phụ kiện'])
  grid.setColumnProperty('category','labels',['Device','Accessory'])
  grid.setColumnProperty('category','lookupDisplay',true)
}

export function run54(grid) {
  grid.setColumnProperty('price','styleCallback',(_,cell)=>cell.value>500000?'demo-high':undefined)
}

export function run55(grid) {
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setColumnProperty('price','styleCallback',(_,cell)=>cell.value<200000?'demo-high':undefined)
}

export function run56(grid) {
  grid.setColumnProperty('active','renderer',{type:'check',editable:false})
}

export function run57(grid) {
  grid.setEditOptions({editable:true})
  grid.setColumnProperty('name','editor',{type:'text'})
  grid.setCurrent({itemIndex:0,column:'name'})
  grid.showEditor()
}

export function run58(grid) {
  grid.setEditOptions({editable:true})
  grid.setCurrent({itemIndex:0,column:'price'})
  grid.showEditor()
}

export function run59(grid) {
  grid.setEditOptions({editable:true})
  grid.setColumnProperty('created','editor',{type:'date'})
  grid.setCurrent({itemIndex:0,column:'created'})
  grid.showEditor(true)
}

export function run60(grid) {
  grid.setEditOptions({editable:true})
  grid.setColumnProperty('category','values',['Thiết bị','Phụ kiện'])
  grid.setColumnProperty('category','editor',{type:'dropdown'})
  grid.setCurrent({itemIndex:0,column:'category'})
  grid.showEditor(true)
}

export function run61(grid) {
  grid.setEditOptions({editable:true})
  grid.setColumnProperty('active','renderer',{type:'check',editable:true})
}

export function run62(grid) {
  grid.setEditOptions({editable:true})
  grid.setColumnProperty('price','editor',{type:'number',integerOnly:true})
}

export function run64(grid) {
  grid.setEditOptions({editable:true})
  grid.setColumnProperty('name','editable',false)
}

export function run65(grid,provider,log) {
  grid.setEditOptions({editable:true})
  grid.onCellEdited=(_,item,row,field)=>log('Đã sửa dòng '+row+', trường '+field)
}

export function run66(grid,provider,log) {
  grid.setEditOptions({editable:true})
  const frame=requestAnimationFrame(()=>{
    grid.setCurrent({itemIndex:0,column:'price'})
    grid.setFocus()
    grid.showEditor()
    grid.setEditValue(190000,true)
    grid.commit()
    log('Giá mới trong provider '+provider.getValue(0,'price'))
  })
  return ()=>cancelAnimationFrame(frame)
}

export function run67(grid) {
  grid.setEditOptions({editable:true})
  grid.onValidateColumn=(_,column,adding,value)=>{
    if (column.name==='price' && !(value>0)) return {level:'error',message:'Giá phải lớn hơn 0'}
  }
}

export function run68(grid,provider,log) {
  grid.setEditOptions({editable:true})
  grid.onValidateColumn=(_,column,adding,value,item,row)=>{
    if (column.name==='price' && value<1000) {
      const message=provider.getValue(row,'name')+' cần có giá tối thiểu 1.000 ₫'
      log(message)
      return {level:'error',message}
    }
  }
}

export function run69(grid,provider,log) {
  provider.setValue(0,'price',1)
  grid.undo()
  log('Sau Undo còn '+provider.getValue(0,'price'))
}

export function run70(grid,provider,log) {
  provider.setValue(0,'price',900000)
  grid.undo()
  grid.redo()
  log('Sau Redo còn '+provider.getValue(0,'price'))
}

export function run71(grid,provider,log) {
  provider.setValue(0,'price',690000)
  const updated=provider.getAllStateRows().updated.map(row=>provider.getJsonRow(row))
  localStorage.setItem('realgrid.lesson71',JSON.stringify(updated))
  provider.clearRowStates(true)
  log('Đã lưu cục bộ '+updated.length+' dòng mẫu. Xem lưu API ở Kho hàng.')
}

export function run72(grid,provider,log) {
  const point=provider.savePoint(true)
  provider.setValue(0,'price',1000)
  provider.rollback(point)
  log('Sau rollback còn '+provider.getValue(0,'price'))
}

export function run73(grid) {
  grid.setCurrent({itemIndex:2,column:'price'},true)
  grid.setFocus()
}

export function run74(grid) {
  grid.setDisplayOptions({selectionStyle:'singleRow'})
  grid.setCurrent({itemIndex:2,column:'name'},true)
}

export function run75(grid) {
  grid.setDisplayOptions({selectionStyle:'rows'})
  grid.checkRow(0,true)
  grid.checkRow(2,true)
}

export function run78(grid,provider,log) {
  let frame
  grid.onSelectionChanged=()=>{
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(()=>log('Dòng được chọn '+grid.getSelectedRows().join(', ')))
  }
  return ()=>cancelAnimationFrame(frame)
}

export function run79(grid,provider,log) {
  grid.onKeyDown=(_,event)=>log('Phím '+event.key)
  grid.setCurrent({itemIndex:0,column:'name'})
  grid.setFocus()
}

export function run80(grid) {
  grid.setCurrent({itemIndex:1,column:'category'})
  grid.setFocus()
}

export function run81(grid,provider) {
  grid.setCurrent({itemIndex:grid.getItemIndex(provider.getRowCount()-1),column:'created'},true)
  grid.setFocus()
}

export function run82(grid,provider,log) {
  const row=provider.getJsonRows().findIndex(r=>r.name.includes('Cáp'))
  if (row>=0) grid.setCurrent({itemIndex:grid.getItemIndex(row),column:'name'},true)
  log('Dòng provider tìm thấy '+row)
}

export function run83(grid,provider,log) {
  grid.setCurrent({itemIndex:0,column:'name'},true)
  log('Nội dung chọn '+grid.copyToClipboard(grid.getSelection(),false))
}

export function run84(grid,provider,log) {
  grid.setContextMenu([{label:'Xem sản phẩm'}])
  grid.onContextMenuItemClicked=(_,item,click)=>log(provider.getValue(click.dataRow,'name'))
}

export function run86(grid) {
  grid.orderBy(['category','price'],['ascending','descending'])
}

export function run88(grid) {
  grid.setColumnFilters('price',[{name:'Từ 500.000',criteria:'value >= 500000'}])
  grid.activateColumnFilters('price','Từ 500.000',true)
}

export function run89(grid) {
  grid.activateColumnFilters('category','Thiết bị',true)
}

export function run90(grid,provider,log) {
  grid.onFilteringChanged=(_,column)=>log('Bộ lọc thay đổi ở '+column.name)
}

export function run91(grid,provider,log) {
  const hits=provider.getJsonRows().filter(r=>r.active && r.price<500000)
  log(hits.map(r=>r.name).join(', '))
}

export function run94(grid) {
  grid.groupBy(['category'])
}

export function run95(grid) {
  grid.groupBy(['category','active'])
}

export function run96(grid) {
  grid.setRowGroup({expandedAdornments:'header'})
  grid.groupBy(['category'])
}

export function run97(grid) {
  grid.setRowGroup({expandedAdornments:'footer'})
  grid.groupBy(['category'])
}

export function run98(grid) {
  grid.setRowGroup({expandedAdornments:'both'})
  grid.groupBy(['active'])
}

export function run99(grid) {
  grid.setRowGroup({expandedAdornments:'both'})
  grid.groupBy(['category'])
  grid.expandAll()
}

export function run100(grid) {
  grid.setRowGroup({collapsedAdornments:'summary'})
  grid.groupBy(['category'])
  grid.collapseAll()
}

export function run101(grid) {
  grid.setFooters([{},{}])
  grid.setColumnProperty('price','footers',[{expression:'sum'},{expression:'avg'}])
}

export function run102(grid) {
  grid.setColumnProperty('price','footer',{expression:'sum',numberFormat:'#,##0'})
}

export function run103(grid) {
  grid.setColumnProperty('price','footer',{expression:'avg',numberFormat:'#,##0.00'})
}

export function run104(grid) {
  grid.setColumnProperty('price','footer',{expression:'count'})
}

export function run105(grid) {
  grid.setColumnProperty('price','footer',{expression:'min',numberFormat:'#,##0'})
}

export function run106(grid) {
  grid.setColumnProperty('price','footer',{expression:'max',numberFormat:'#,##0'})
}

export function run108(grid,provider,log) {
  grid.onCellClicked=(_,cell)=>log('Nhấp '+cell.column+' ở dòng '+cell.dataRow)
}

export function run109(grid,provider,log) {
  grid.onCellDblClicked=(_,cell)=>log('Nhấp đúp '+cell.column)
}

export function run110(grid,provider,log) {
  grid.onCurrentChanged=(_,index)=>log('Ô hiện tại '+index.column+', dòng '+index.dataRow)
}

export function run111(grid,provider,log) {
  grid.onCurrentRowChanged=(_,old,row)=>log('Từ dòng '+old+' sang '+row)
}

export function run112(grid,provider,log) {
  grid.setEditOptions({editable:true})
  grid.onShowEditor=(_,index)=>{log('Bắt đầu sửa '+index.column);return true}
}

export function run113(grid,provider,log) {
  grid.setEditOptions({editable:true})
  grid.onHideEditor=(_,index)=>log('Đóng editor '+index.column)
}

export function run114(grid,provider,log) {
  grid.setEditOptions({editable:true})
  grid.onEditCommit=(_,index,old,value)=>{log(String(old)+' → '+value);return true}
}

export function run115(grid,provider,log) {
  provider.onValueChanged=(_,row,field)=>log('Provider đổi dòng '+row+', trường '+field)
  provider.setValue(0,'price',530000)
}

export function run116(grid,provider,log) {
  provider.onRowStateChanged=(_,row)=>log('RowState '+provider.getRowState(row))
  provider.setValue(0,'price',500000)
}

export function run117(grid,provider,log) {
  grid.onSortingChanged=()=>log('Dòng đầu sau sort '+grid.getValue(0,'name'))
}

export function run118(grid,provider,log) {
  grid.onFilteringChanged=()=>log('Sau lọc còn '+grid.getItemCount()+' mục')
}

export function run119(grid,provider,log) {
  grid.onGrouped=()=>log('Số mục gồm nhóm '+grid.getItemCount())
  grid.groupBy(['category'])
}

export function run120(grid,provider,log) {
  grid.onKeyDown=(_,event)=>log(event.key+' · Ctrl '+String(event.ctrlKey))
  grid.setFocus()
}

export function run123(grid) {
  grid.addColumn({name:'priceUSD',fieldName:'price',header:{text:'USD mẫu'},displayCallback:(_,index,v)=>(v/25000).toFixed(2)},2)
  grid.setColumnLayout(['name','category','price','priceUSD','active','created'])
}

export function run126(grid) {
  grid.setDisplayOptions({showTooltip:true})
  grid.onShowTooltip=(_,index,value)=>index.column==='price'?value.toLocaleString('vi-VN')+' đồng':String(value)
}

export function run127(grid) {
  grid.setCellStyleCallback((view,cell)=>view.getValue(cell.index.itemIndex,'active')===false?'demo-high':undefined)
}

export function run128(grid,provider,log) {
  localStorage.setItem('lesson.layout',JSON.stringify(grid.getColumnNames(true,false)))
  log('Đã lưu thứ tự '+localStorage.getItem('lesson.layout'))
}

export function run131(grid,provider,log) {
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.onRowsPasted=(_,items)=>log('Đã dán '+items.length+' dòng')
  grid.setFocus()
}

export function run136(grid,provider,log) {
  const start=performance.now()
  provider.beginUpdate()
  try {
    for (let i=0;i<provider.getRowCount();i++) provider.setValue(i,'price',provider.getValue(i,'price')+5000)
  } finally { provider.endUpdate(true) }
  log('Thời gian cập nhật JS '+(performance.now()-start).toFixed(2)+' ms')
}

export function run140(grid,provider,log) {
  try {
    const row=JSON.parse('invalid')
    provider.addRow(row)
  } catch {
    log('JSON không hợp lệ. Giữ nguyên '+provider.getRowCount()+' sản phẩm.')
  }
}

export function run92(grid,provider,log) {
  const abort=new AbortController()
  fetch('/api/products?keyword=Galaxy&size=6',{signal:abort.signal}).then(response=>{
    if (!response.ok) throw new Error()
    return response.json()
  }).then(({content,totalElements})=>{
    if (abort.signal.aborted) return
    provider.setRows(content.map(r=>({...r,name:r.productName,created:new Date(r.createdAt)})))
    log('Server tìm thấy '+totalElements+' sản phẩm khớp Galaxy')
  }).catch(()=>{if (!abort.signal.aborted) log('Lỗi tải sản phẩm')})
  return ()=>abort.abort()
}

export function run93(grid,provider,log) {
  const controller=new AbortController()
  fetch('/api/products?sort=price,desc&size=6',{signal:controller.signal})
    .then(response=>response.json()).then(({content})=>{
      if (controller.signal.aborted) return
      provider.setRows(content.map(r=>({...r,name:r.productName,created:new Date(r.createdAt)})))
      log('Sáu sản phẩm có giá cao nhất theo server')
    }).catch(()=>{if (!controller.signal.aborted) log('Không đọc được dữ liệu')})
  return ()=>controller.abort()
}

export function run107(grid,provider,log) {
  log('Đã gắn onInitialized ngay sau constructor. Đã nạp '+provider.getRowCount()+' dòng.')
}

export function run121(grid,provider,log,box,GridView,LocalDataProvider) {
  box.style.height='160px'
  const detail=new GridView(box)
  const data=new LocalDataProvider(false)
  detail.setDataSource(data)
  data.setFields([{fieldName:'product'},{fieldName:'warehouse'},{fieldName:'stock',dataType:'number'}])
  detail.setColumns(['product','warehouse','stock'].map(name=>({name,fieldName:name,width:170})))
  const warehouses=provider.getJsonRows().map((row,i)=>[
    {product:row.name,warehouse:'Hà Nội',stock:i+5},{product:row.name,warehouse:'Đà Nẵng',stock:10-i},
  ])
  const show=row=>{if (row>=0) data.setRows(warehouses[row])}
  grid.onCurrentRowChanged=(_,old,row)=>show(row)
  show(0)
  return ()=>{detail.destroy();data.destroy();box.replaceChildren()}
}

export function run122(grid,provider,log,box,GridView,LocalDataProvider) {
  box.style.height='190px'
  const second=new GridView(box)
  const data=new LocalDataProvider(false)
  second.setDataSource(data)
  data.setFields([{fieldName:'name'},{fieldName:'price',dataType:'number'}])
  second.setColumns([{name:'name',fieldName:'name',width:210},{name:'price',fieldName:'price',width:140}])
  data.setRows(provider.getJsonRows().map(r=>({name:r.name,price:r.price*0.9})))
  log('Grid dưới có giá thử nghiệm giảm 10%')
  return ()=>{second.destroy();data.destroy();box.replaceChildren()}
}

export function run124(grid) {
  grid.registerCustomRenderer('priceMeter',{
    initContent(dom) {
      this.meter=document.createElement('meter')
      this.meter.max=1500000
      dom.append(this.meter)
    },
    render(view,model) {
      this.meter.value=model.value
      this.meter.title=String(model.value)
    },
    clearContent(dom) {dom.replaceChildren();this.meter=null},
  })
  grid.setColumnProperty('price','renderer',{type:'priceMeter'})
}

export function run125(grid,provider,log,box) {
  const input=document.createElement('input')
  input.type='range'
  input.min='0'
  input.max='1500000'
  input.step='5000'
  input.setAttribute('aria-label','Điều chỉnh giá mẫu')
  let row=0
  const select=next=>{
    if (next>=0) {
      row=next
      input.value=provider.getValue(row,'price')
      log(provider.getValue(row,'name')+' · '+input.value)
    }
  }
  grid.onCurrentRowChanged=(_,old,next)=>select(next)
  input.oninput=()=>{provider.setValue(row,'price',Number(input.value));select(row)}
  box.append(input)
  select(0)
  return ()=>{input.oninput=null;input.remove()}
}

export function run129(grid,provider,log,box) {
  const button=document.createElement('button')
  button.textContent='Tải Excel mẫu'
  button.onclick=async()=>{
    const {default:zip}=await import('jszip')
    if (button.isConnected) grid.exportGrid({type:'excel',target:'local',zip,fileName:'demo.xlsx'})
  }
  box.append(button)
  return ()=>button.remove()
}

export function run130(grid,provider,log,box) {
  const input=document.createElement('input')
  input.type='file'
  input.accept='.xlsx'
  input.onchange=async()=>{
    try {
      const file=input.files[0]
      if (!file || file.size>100000) throw new Error()
      const {default:JSZip}=await import('jszip')
      const zip=await JSZip.loadAsync(await file.arrayBuffer())
      const xml=async path=>{
        const data=await new Promise((resolve,reject)=>{
          const stream=zip.file(path).internalStream('string')
          let text=''
          stream.on('data',s=>{text+=s;if(text.length>200000){stream.pause();reject()}})
            .on('end',()=>resolve(text)).on('error',reject).resume()
        })
        if (/<!DOCTYPE/i.test(data)) throw new Error()
        return new DOMParser().parseFromString(data,'application/xml')
      }
      const doc=await xml('xl/worksheets/sheet1.xml')
      const strings=zip.file('xl/sharedStrings.xml')?Array.from((await xml('xl/sharedStrings.xml')).querySelectorAll('si'),s=>s.textContent):[]
      const rows=Array.from(doc.querySelectorAll('sheetData row')).slice(1,51).map(row=>{
        const read=column=>{
          const cell=row.querySelector('c[r^="'+column+'"]')
          if (!cell || cell.querySelector('f')) throw new Error()
          return cell.getAttribute('t')==='s'?strings[Number(cell.textContent)]:cell.textContent
        }
        return {name:read('A'),category:read('B'),price:Number(read('C'))}
      })
      if (!rows.length || rows.some(r=>!r.name || !Number.isFinite(r.price))) throw new Error()
      if (input.isConnected) {provider.setRows(rows);log('Đã nạp '+rows.length+' dòng mẫu')}
    } catch {log('Dùng bảng .xlsx có ba cột tên, nhóm, giá và một dòng tiêu đề.')}
  }
  box.append(input)
  return ()=>input.remove()
}

export function run132(grid,provider,log,box) {
  const button=document.createElement('button')
  button.textContent='In bản tóm tắt'
  button.onclick=()=>window.print()
  const list=document.createElement('ol')
  for (const row of provider.getJsonRows()) {
    const item=document.createElement('li')
    item.textContent=row.name+' · '+row.price.toLocaleString('vi-VN')+' ₫'
    list.append(item)
  }
  box.append(button,list)
  return ()=>box.replaceChildren()
}

export function run133(grid,provider,log) {
  const sample=provider.getJsonRows()
  const start=performance.now()
  provider.setRows(Array.from({length:10000},(_,i)=>({...sample[i%sample.length],name:'SP '+(i+1)})))
  log('Đã nạp '+provider.getRowCount()+' dòng trong '+(performance.now()-start).toFixed(1)+' ms JS')
}

export function run134(grid,provider,log) {
  const controller=new AbortController()
  fetch('/api/products?page=1&size=5&sort=id,asc',{signal:controller.signal}).then(r=>r.json()).then(page=>{
    if (controller.signal.aborted) return
    provider.setRows(page.content.map(r=>({...r,name:r.productName,created:new Date(r.createdAt)})))
    log('Trang '+(page.number+1)+' trên '+page.totalPages)
  }).catch(()=>{if (!controller.signal.aborted) log('Không tải được trang')})
  return ()=>controller.abort()
}

export function run135(grid,provider,log) {
  const abort=new AbortController()
  log('Đang tải…')
  fetch('/api/products?size=4',{signal:abort.signal}).then(r=>r.json()).then(({content})=>{
    if (abort.signal.aborted) return
    provider.setRows(content.map(r=>({...r,name:r.productName,created:new Date(r.createdAt)})))
    log('Đã tải '+provider.getRowCount()+' bản ghi')
  }).catch(()=>{if (!abort.signal.aborted) log('Lỗi kết nối')})
  return ()=>abort.abort()
}

export function run137(grid,provider,log,box,GridView,LocalDataProvider) {
  box.style.height='120px'
  for (let i=0;i<5;i++) {
    const temp=new GridView(box)
    const data=new LocalDataProvider(false)
    try {temp.setDataSource(data);data.setFields([{fieldName:'name'}]);data.setRows(provider.getJsonRows())}
    finally {temp.destroy();data.destroy();box.replaceChildren()}
  }
  log('Đã giải phóng 5 cặp grid và provider tạm. Còn '+box.childElementCount+' phần tử trong khung phụ.')
}

export function run138(grid,provider,log,box) {
  const button=document.createElement('button')
  button.textContent='Đổi giá từ ngoài grid'
  button.onclick=()=>{
    provider.setValue(0,'price',provider.getValue(0,'price')+1000)
    log('React render lại, giá mới '+provider.getValue(0,'price'))
  }
  box.append(button)
  return ()=>button.remove()
}

export function run139(grid,provider,log,box) {
  const resized=()=>{grid.resetSize();log('Đã nhận sự kiện resize')}
  window.addEventListener('resize',resized)
  log('Đã gắn listener. Đổi kích thước cửa sổ để kiểm tra.')
  return ()=>window.removeEventListener('resize',resized)
}

export function run141(grid,provider,log,box,GridView,LocalDataProvider,RealGrid) {
  box.style.height='220px'
  const tree=new RealGrid.TreeView(box)
  const data=new RealGrid.LocalTreeDataProvider(false)
  tree.setDataSource(data)
  data.setFields([{fieldName:'name'}])
  tree.setColumns([{name:'name',fieldName:'name',width:280}])
  for (const category of ['Thiết bị','Phụ kiện']) {
    const parent=data.addChildRow(-1,{name:category})
    provider.getJsonRows().filter(r=>r.category===category).forEach(r=>data.addChildRow(parent,{name:r.name}))
  }
  tree.expandAll()
  return ()=>{tree.destroy();data.destroy();box.replaceChildren()}
}
