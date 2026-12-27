import BaseRealGrid from '../../../realgrid/components/BaseRealGrid'

const fields = [{fieldName:'date',dataType:'datetime'},{fieldName:'confirmed',dataType:'boolean'}]
const columns = [
  {name:'date',fieldName:'date',header:{text:'Ngày hiệu lực'},datetimeFormat:'dd/MM/yyyy',editor:{type:'date'},width:170},
  {name:'confirmed',fieldName:'confirmed',header:{text:'Xác nhận'},renderer:{type:'check',editable:true},width:140},
]
const rows = [{date:new Date(),confirmed:false}]
function configure(grid) {
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setCheckBar({visible:false})
}

export default function Trial() {
  return <>
    <p>Thử chọn ngày và đánh dấu xác nhận. Dữ liệu thử sẽ mất khi đóng.</p>
    <BaseRealGrid label="Thử điều chỉnh" {...{fields,columns,rows,configure}}/>
  </>
}
