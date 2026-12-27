export default function setup(grid, data, report) {
  data.setFields([
    {fieldName:'product'},
    ...['qty','price','discount'].map(fieldName=>({fieldName,dataType:'number'})),
    {fieldName:'gross',dataType:'number',valueExpression:"values['qty'] * values['price']"},
    // Đọc trường gốc vì trường tính toán không được phụ thuộc vào nhau.
    {fieldName:'net',dataType:'number',valueCallback:(_,row,field,names,values)=>{
      const get=key=>values[names.indexOf(key)]
      return Math.round(get('qty')*get('price')*(100-get('discount'))/100)
    }},
  ])
  grid.setColumns([
    ['product','Sản phẩm'],['qty','Số lượng'],['price','Đơn giá'],['discount','Giảm (%)'],
    ['gross','Tạm tính'],['net','Thành tiền (₫)'],
  ].map(([name,text],i)=>({
    name,fieldName:name,header:{text},width:i===0?180:132,
    editable:i>=1 && i<=3,editor:i?{type:'number',integerOnly:true}:undefined,
    numberFormat:i?'#,##0':undefined,
    footer:i>=4?{expression:'sum',numberFormat:'#,##0'}:i===0?{text:'Tổng cộng'}:undefined,
  })))
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setFooter({visible:true})
  grid.setStateBar({visible:true})
  grid.onValidateColumn=(_,col,adding,value)=>{
    const min=col.name==='qty'?1:0
    if (!Number.isSafeInteger(value) || value<min || (col.name==='discount' && value>100))
      return {level:'error',message:col.name==='discount'?'Nhập từ 0 đến 100':'Nhập số nguyên từ '+min}
  }
  data.setRows([
    ['Đèn bàn',2,150000,10],['Bàn gỗ',3,950000,5],['Kệ sách',4,410000,0],
    ['Ghế xoay',6,750000,15],['Tủ hồ sơ',1,1300000,5],['Thảm',3,230000,0],
  ])
  data.onRowUpdated=data.onValueChanged=(_,row)=>report(data.getValue(row,'product')+' · '+data.getValue(row,'net').toLocaleString('vi-VN')+' ₫')
  return {
    'Tăng một đèn':()=>{grid.commit();data.setValue(0,'qty',data.getValue(0,'qty')+1)},
    'Tính tổng':()=>{grid.commit();report('Tổng sau giảm · '+grid.getSummary('net','sum').toLocaleString('vi-VN')+' ₫')},
  }
}
