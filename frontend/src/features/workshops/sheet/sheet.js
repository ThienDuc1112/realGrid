export default function setup(grid,data,report,second,{host,signal}){
  const names=['jan','feb','mar','apr']
  data.setFields(names.map(fieldName=>({fieldName,dataType:'number'})))
  grid.setColumns(names.map((name,i)=>({name,fieldName:name,width:125,
    header:{text:'Tháng '+(i+1)},editor:{type:'number',integerOnly:true}})))
  grid.setDisplayOptions({selectionStyle:'block'})
  grid.setStateBar({visible:true})
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setPasteOptions({enabled:true,enableAppend:false,forceColumnValidation:true,stopOnError:true})
  grid.onValidateColumn=(_,col,adding,v)=>{
    if(!Number.isSafeInteger(v)||v<0) return {level:'error',message:'Nhập số nguyên không âm'}
  }
  data.setRows(Array.from({length:8},(_,i)=>[i+1,20+i,40+i,60+i]))
  grid.onRowsPasted=(_,items)=>report('Đã dán '+items.length+' dòng.')
  function fill(start,end,columns){
    grid.commit()
    if(end<=start||!columns.length) return report('Chọn vùng có ít nhất hai dòng.')
    // Chụp thứ tự trước khi ghi để vẫn đúng khi bảng đã sort.
    const rows=Array.from({length:end-start+1},(_,i)=>grid.getDataRow(start+i))
    data.beginUpdate(true)
    try{
      for(const name of columns){
        const value=data.getValue(rows[0],name)
        for(const row of rows.slice(1)) data.setValue(row,name,value)
      }
    }finally{data.endUpdate()}
    report('Đã điền '+(rows.length-1)+' dòng × '+columns.length+' cột.')
  }
  function selected(){
    const s=grid.getSelection()
    const order=grid.getColumnNames(true,true)
    const a=order.indexOf(s.startColumn),b=order.indexOf(s.endColumn)
    if(a<0||b<0||s.startItem<0) return report('Chọn một vùng trước.')
    fill(Math.min(s.startItem,s.endItem),Math.max(s.startItem,s.endItem),order.slice(Math.min(a,b),Math.max(a,b)+1))
  }
  // Tay nắm do ứng dụng vẽ, vị trí lấy từ getCellBounds của RealGrid.
  const handle=document.createElement('button')
  handle.className='ws-handle'
  handle.title='Kéo xuống để điền cùng cột'
  handle.type='button'
  host.append(handle)
  let frame,drag
  function position(){
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(()=>{
      const {itemIndex,column}=grid.getCurrent()
      const box=itemIndex>=0&&column?grid.getCellBounds(itemIndex,column,false):null
      handle.hidden=!box||box.width<=0||box.height<=0||box.x<0||box.y<0
      if(!handle.hidden){
        handle.style.left=(box.x+box.width-6)+'px'
        handle.style.top=(box.y+box.height-6)+'px'
      }
    })
  }
  handle.onpointerdown=e=>{
    e.preventDefault()
    drag=grid.getCurrent()
    handle.setPointerCapture(e.pointerId)
  }
  handle.onpointerup=e=>{
    if(!drag) return
    const top=host.getBoundingClientRect().top
    let end=drag.itemIndex
    for(let i=end+1;i<grid.getItemCount();i++){
      const box=grid.getCellBounds(i,drag.column,false)
      if(box && box.height>0 && e.clientY>=top+box.y) end=i
    }
    fill(drag.itemIndex,end,[drag.column])
    drag=null
    position()
  }
  handle.onpointercancel=()=>{drag=null}
  const observer=new ResizeObserver(position)
  observer.observe(host)
  signal.addEventListener('abort',()=>{observer.disconnect();cancelAnimationFrame(frame);handle.remove()},{once:true})
  grid.onCurrentChanged=grid.onLeftPosChanged=grid.onTopIndexChanged=grid.onColumnPropertyChanged=position
  grid.setCurrent({itemIndex:0,column:'jan'})
  position()
  return {'Điền xuống':selected,'Hoàn tác':()=>grid.undo(),'Làm lại':()=>grid.redo()}
}
