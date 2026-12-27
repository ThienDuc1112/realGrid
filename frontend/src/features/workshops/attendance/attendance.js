export default function setup(grid,data,report) {
  const months=new Map()
  let current
  function open(year,month) {
    if(current){
      grid.commit()
      months.set(current,data.getJsonRows())
      grid.setColumns([])
      data.clearRows()
    }
    current=month+'/'+year
    const count=new Date(year,month,0).getDate()
    const days=Array.from({length:count},(_,i)=>{
      const weekday=new Date(year,month-1,i+1).getDay()
      return {name:'d'+(i+1),day:i+1,weekend:weekday===0||weekday===6}
    })
    data.setFields([{fieldName:'staff'},...days.map(d=>({fieldName:d.name})),
      {fieldName:'total',dataType:'number',valueCallback:(_,row,key,names,values)=>
        days.filter(d=>!d.weekend && values[names.indexOf(d.name)]==='X').length}])
    grid.setColumns([
      {name:'staff',fieldName:'staff',header:{text:'Nhân viên'},width:104,editable:false},
      {name:'total',fieldName:'total',header:{text:'Công'},width:64,editable:false},
      ...days.map(({name,day,weekend})=>({name,fieldName:name,width:58,
        header:{text:String(day)},editable:!weekend,styleName:weekend?'ws-weekend':'',
        editor:{type:'dropdown',values:['X','P'],dropDownWhenClick:true,textReadOnly:true,commitOnSelect:true}})),
    ])
    grid.setFixedOptions({colCount:2})
    data.setRows(months.get(current)??['An','Bình','Chi','Dung','Hà'].map(staff=>
      Object.fromEntries([['staff',staff],...days.map(d=>[d.name,d.weekend?'–':'X'])])))
    report(current+' · '+count+' ngày · X đi làm, P nghỉ phép, cuối tuần bị khóa.')
  }
  grid.setEditOptions({editable:true,commitByCell:true})
  grid.setPasteOptions({enabled:false})
  open(2027,2)
  return {'02/2027':()=>open(2027,2),'02/2028':()=>open(2028,2),'03/2028':()=>open(2028,3),'04/2028':()=>open(2028,4)}
}
