export default function setup(tree,data,report) {
  data.setFields([{fieldName:'task'},{fieldName:'owner'}])
  tree.setColumns([{name:'task',fieldName:'task',width:330,header:{text:'Hạng mục'}},
    {name:'owner',fieldName:'owner',width:180,header:{text:'Phụ trách'}}])
  tree.setEditOptions({editable:true,commitByCell:true})
  tree.setSortingOptions({enabled:false})
  tree.setPasteOptions({enabled:false})
  tree.onValidateColumn=(_,col,adding,v)=>{
    if(!String(v??'').trim()) return {level:'error',message:'Không được bỏ trống'}
  }
  const root=data.addChildRow(-1,{task:'Cổng bán hàng',owner:'An'})
  const ui=data.addChildRow(root,{task:'Thiết kế',owner:'Lan'})
  data.addChildRow(ui,{task:'Phác thảo',owner:'Mai'})
  data.addChildRow(root,{task:'Lập trình',owner:'Bình'})
  data.addChildRow(root,{task:'Kiểm thử',owner:'Tú'})
  function focus(row){
    tree.expandAll()
    tree.setCurrent({itemIndex:tree.getItemIndex(row),column:'task'})
  }
  focus(ui)
  let serial=0
  const selected=action=>()=>{
    tree.commit()
    const row=tree.getCurrent().dataRow
    if(row==null||row<0) return report('Chọn một công việc.')
    action(row)
  }
  function move(row,offset){
    const siblings=data.getChildren(data.getParent(row))
    if(row===root||!siblings?.includes(row)||siblings[siblings.indexOf(row)+offset]==null)
      return report('Không có nút cùng cấp ở phía này.')
    data.moveRowSibling(row,offset)
    focus(row)
    report('Đã đổi vị trí · '+data.getValue(row,'task'))
  }
  return {
    'Thêm việc con':selected(row=>{
      const child=data.addChildRow(row,{task:'Việc mới '+(++serial),owner:data.getValue(row,'owner')})
      focus(child)
      report('Đã thêm dưới '+data.getValue(row,'task'))
    }),
    'Lên trên':selected(row=>move(row,-1)),
    'Xuống dưới':selected(row=>move(row,1)),
    'Xóa nút lá':selected(row=>{
      if(row===root||data.getChildCount(row)) return report('Chỉ xóa được nút lá bên dưới dự án.')
      if(!window.confirm('Xóa '+data.getValue(row,'task')+'?')) return
      const parent=data.getParent(row)
      data.removeRow(row)
      focus(parent)
      report('Đã xóa công việc.')
    }),
  }
}
