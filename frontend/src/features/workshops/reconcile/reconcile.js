export default function setup(left,ledger,report,right,{other:bank}) {
  const code=(ds,row)=>ds.getValue(row,'code')
  // Mỗi nguồn có thứ tự và tập mã khác nhau. Không ghép cặp bằng chỉ số dòng.
  const index=ds=>new Map(Array.from({length:ds.getRowCount()},(_,row)=>[code(ds,row),row]))
  const maps=new Map()
  function difference(ds,row){
    const other=ds===ledger?bank:ledger
    const match=maps.get(other)?.get(code(ds,row))
    if(match===undefined) return 'Thiếu đối ứng'
    return ds.getValue(row,'amount')===other.getValue(match,'amount')?'Khớp':'Lệch tiền'
  }
  function setupSide(grid,ds,rows,editable) {
    ds.setFields([{fieldName:'code'},{fieldName:'amount',dataType:'number'},{fieldName:'result'}])
    grid.setColumns([
      {name:'code',fieldName:'code',header:{text:'Mã'},width:90,editable:false},
      {name:'amount',fieldName:'amount',header:{text:'Số tiền'},width:108,numberFormat:'#,##0',editor:{type:'number',integerOnly:true}},
      {name:'result',fieldName:'result',header:{text:'Kết quả'},width:145,editable:false,
        styleCallback:(_,cell)=>cell.value==='Khớp'?'ws-match':'ws-short'},
    ])
    grid.setEditOptions({editable,commitByCell:true})
    grid.setPasteOptions({enabled:false})
    grid.onValidateColumn=(_,col,adding,v)=>{
      if(!Number.isSafeInteger(v)||v<0) return {level:'error',message:'Số tiền không hợp lệ'}
    }
    ds.setRows(rows)
    maps.set(ds,index(ds))
  }
  setupSide(left,ledger,[['GD01',120],['GD02',320],['GD03',240],['GD04',110]],false)
  setupSide(right,bank,[['GD03',240],['GD01',120],['GD05',170],['GD02',300]],true)
  function compare(){
    const missing=new Set(),changed=new Set()
    for(const ds of [ledger,bank]){
      for(const [key,row] of maps.get(ds)){
        const result=difference(ds,row)
        if(result==='Thiếu đối ứng') missing.add(key)
        if(result==='Lệch tiền') changed.add(key)
        if(ds.getValue(row,'result')!==result) ds.setValue(row,'result',result)
      }
    }
    report('Lệch tiền '+changed.size+' · Thiếu đối ứng '+missing.size+' · '+[...changed,...missing].join(', '))
  }
  bank.onRowUpdated=compare
  bank.onValueChanged=(_,row,field)=>{if(field===bank.getFieldIndex('amount')) compare()}
  function follow(view,old,row){
    if(row<0) return
    const [from,to,target]=view===left?[ledger,bank,right]:[bank,ledger,left]
    const match=maps.get(to).get(code(from,row))
    if(match!==undefined && target.getCurrent().dataRow!==match)
      target.setCurrent({itemIndex:target.getItemIndex(match),column:'code'})
  }
  left.onCurrentRowChanged=right.onCurrentRowChanged=follow
  compare()
  return {'Đối chiếu lại':()=>{right.commit();compare()},'Khớp GD02':()=>{
    right.commit()
    bank.setValue(maps.get(bank).get('GD02'),'amount',ledger.getValue(maps.get(ledger).get('GD02'),'amount'))
  }}
}
