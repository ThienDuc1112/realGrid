export default function setup(grid,data,report){
  const files=[
    ['ghi-chu.txt','TXT','GridView','Ví dụ GridView: gọi setDataSource trước khi cấu hình cột.'],
    ['kho.csv','CSV','LocalDataProvider','sku,stock\r\nKB-01,12\r\nMS-02,8'],
    ['cau-hinh.json','JSON','TreeView',JSON.stringify({tree:true,editable:false},null,2)],
  ]
  data.setFields(['file','kind','reference','body'].map(fieldName=>({fieldName})))
  grid.registerCustomRenderer('documentType',{
    initContent(dom){
      this.tag=document.createElement('span')
      dom.append(this.tag)
    },
    render(view,model){
      this.tag.className='ws-file'
      this.tag.textContent=({TXT:'✎ ',CSV:'▦ ',JSON:'{ } '})[model.value]+model.value
    },
    clearContent(dom){dom.replaceChildren();this.tag=null},
  })
  grid.setColumns([
    {name:'kind',fieldName:'kind',header:{text:'Loại'},width:110,renderer:{type:'documentType'}},
    {name:'file',fieldName:'file',header:{text:'Tệp mẫu'},width:200,button:'action',buttonVisibility:'always'},
    {name:'reference',fieldName:'reference',header:{text:'Tài liệu API'},width:240,
      renderer:{type:'link',urlCallback:(_,model)=>'https://docs.realgrid.com/en/refs/Class/'+model.value}},
  ])
  grid.setDisplayOptions({rowHeight:44})
  data.setRows(files)
  function download(row){
    if(row==null||row<0) return report('Hãy chọn một tệp.')
    const file=data.getValue(row,'file')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([data.getValue(row,'body')],{type:'text/plain;charset=utf-8'}))
    link.download=file
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),1000)
    report('Đã yêu cầu tải '+file)
  }
  grid.setCurrent({itemIndex:0,column:'file'})
  grid.onCellButtonClicked=(_,index)=>download(index.dataRow)
  return {'Tải tệp đang chọn':()=>download(grid.getCurrent().dataRow)}
}
