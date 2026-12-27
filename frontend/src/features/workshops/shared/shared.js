export default function setup(left, data, report, right) {
  data.setFields([
    {fieldName:'sku'},
    {fieldName:'stock',dataType:'number'},
    {fieldName:'reserved',dataType:'number'},
    {fieldName:'free',dataType:'number',valueExpression:"values['stock'] - values['reserved']"},
  ])
  left.setColumns(['sku','stock','reserved'].map((name,i)=>({
    name,fieldName:name,header:{text:['Mã hàng','Tồn kho','Giữ chỗ'][i]},width:112,
    editable:i!==0,editor:i?{type:'number',integerOnly:true}:undefined,
  })))
  left.setEditOptions({editable:true,commitByCell:true})
  left.onValidateColumn=(_,col,adding,v)=>{
    if(!Number.isInteger(v)||v<0) return {level:'error',message:'Nhập số nguyên không âm'}
  }
  right.setColumns([
    {name:'sku',fieldName:'sku',width:120,header:{text:'Mã hàng'}},
    {name:'free',fieldName:'free',width:170,header:{text:'Khả dụng'},footer:{expression:'sum'},
      styleCallback:(_,cell)=>cell.value<0?'ws-short':undefined},
  ])
  right.setFooter({visible:true})
  data.setRows([['KB-01',10,4],['MS-02',18,1],['USB-03',7,9],['DP-04',30,20],['HD-05',12,3],['SD-06',25,6]])
  right.orderBy(['sku'],['descending'])
  // Hai bảng có itemIndex khác nhau. Cùng dataRow luôn trỏ đến cùng bản ghi.
  function sync(view,old,row) {
    if(row<0) return
    const target=view===left?right:left
    const index=target.getItemIndex(row)
    if(index>=0 && target.getCurrent().dataRow!==row) target.setCurrent({itemIndex:index,column:'sku'})
    report(data.getValue(row,'sku')+' · dataRow '+row+' · trái '+left.getItemIndex(row)+' · phải '+right.getItemIndex(row))
  }
  left.onCurrentRowChanged=right.onCurrentRowChanged=sync
  return {
    'Nhập thêm 5 KB-01':()=>{left.commit();data.setValue(0,'stock',data.getValue(0,'stock')+5)},
    'Ưu tiên thiếu hàng':()=>{left.commit();right.orderBy(['free'],['ascending'])},
  }
}
