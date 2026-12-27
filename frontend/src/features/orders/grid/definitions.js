function definition(entries) {
  return {
    fields:entries.map(([fieldName,,,dataType='text'])=>({fieldName,dataType})),
    columns:entries.map(([name,text,width,,options])=>({
      name,fieldName:name,header:{text},width,editable:false,...options,
    })),
  }
}

const cash = {numberFormat:'#,##0.##',styleName:'lab-number'}
const sum = {expression:'sum',...cash}
const aggregate = {...cash,footer:sum,groupFooter:sum}
export const master = definition([
  ['orderId','ID',70,'number'],['orderNumber','Đơn hàng',120,'text',{footer:{text:'Tổng trang'}}],
  ['customerName','Khách hàng',170,'text',{mergeRule:{criteria:'value'}}],
  ['orderDate','Ngày đặt',115], ['orderStatus','Xử lý',120,'text',{
    styleCallback:(_,cell)=>cell.value==='PENDING' ? 'order-pending' : undefined}],
  ['paymentStatus','Thanh toán',115],
  ['totalAmount','Tiền hàng',125,'number',aggregate],['discount','Giảm',110,'number',aggregate],
  ['tax','Thuế',105,'number',aggregate],['finalAmount','Thành tiền',140,'number',aggregate],
])
export function configureMaster(grid) {
  grid.setCheckBar({visible:false})
  grid.setStateBar({visible:false})
  grid.setDisplayOptions({rowHeight:32,selectionStyle:'singleRow'})
  grid.setColumnLayout(['orderNumber','customerName','orderDate',
    {name:'statusGroup',header:{text:'Trạng thái'},direction:'horizontal',items:['orderStatus','paymentStatus']},
    {name:'amountGroup',header:{text:'Giá trị đơn (₫)'},direction:'horizontal',items:['totalAmount','discount','tax','finalAmount']},'orderId'])
  grid.setRowGroup({expandedAdornments:'both',collapsedAdornments:'summary'})
  grid.setFooter({visible:true})
}
const number = {...cash,editable:true,editor:{type:'number'}}
export const items = definition([
  ['itemId','ID',75,'number'],['productId','Mã SP',85,'number'],
  ['sku','SKU',130],['productName','Tên sản phẩm',230],
  ['quantity','Số lượng',115,'number',{...number,editor:{type:'number',integerOnly:true}}],
  ['unitPrice','Đơn giá',145,'number',number],
  ['amount','Thành tiền',150,'number',{...cash,displayCallback:(grid,index)=>
    (grid.getValue(index.itemIndex,'quantity') * grid.getValue(index.itemIndex,'unitPrice')).toLocaleString('vi-VN')}],
])
