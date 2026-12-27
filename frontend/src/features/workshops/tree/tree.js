export default function setup(tree, data, report) {
  const fields=['name','role','office']
  data.setFields(fields.map(fieldName=>({fieldName})))
  tree.setColumns(fields.map((name,i)=>({
    name,fieldName:name,header:{text:['Đơn vị / Nhân sự','Vai trò','Văn phòng'][i]},width:[320,200,170][i],
  })))
  // -1 là gốc ẩn. addChildRow trả về mã dòng để gắn các con vào đúng cha.
  for(const [office,teams] of [
    ['Hà Nội',[['Kinh doanh','An','Bình'],['Kỹ thuật','Chi','Dũng','Hà']]],
    ['Đà Nẵng',[['Thiết kế','Huy','Yến'],['Hỗ trợ','Minh','Tâm']]],
  ]){
    const branch=data.addChildRow(-1,{name:office,role:'Chi nhánh',office})
    for(const [name,...staff] of teams){
      const team=data.addChildRow(branch,{name,role:'Phòng ban',office})
      for(const person of staff) data.addChildRow(team,{name:person,role:'Nhân viên',office})
    }
  }
  function describe(row) {
    if(row<0) return
    const path=[]
    for(let id=row;id>=0;id=data.getParent(id)) path.unshift(data.getValue(id,'name'))
    report(path.join(' / ')+' · Con trực tiếp '+data.getChildCount(row)+' · Cấp dưới '+(data.getDescendants(row)?.length??0))
  }
  tree.onCurrentRowChanged=(_,old,row)=>describe(row)
  tree.expandAll()
  return {'Thu tất cả':()=>tree.collapseAll(),'Mở tất cả':()=>tree.expandAll()}
}
