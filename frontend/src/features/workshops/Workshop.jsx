import {useEffect,useRef,useState} from 'react'
import {Alert,Button,Collapse,Space} from 'antd'
import {Link} from 'react-router-dom'
import RealGrid,{GridView,LocalDataProvider,TreeView,LocalTreeDataProvider} from 'realgrid'
import light from 'realgrid/realgrid-style.css?url'
import dark from 'realgrid/realgrid-dark.css?url'
import {license} from '../../realgrid/license'
import {usePreferences} from '../../stores/preferences'
import './workshops.css'

const setups=import.meta.glob('./*/*.js',{eager:true,import:'default'})
const sources=import.meta.glob('./*/*.js',{eager:true,query:'?raw',import:'default'})

export default function Workshop({entry}) {
  const [slug,title,goal,task,lesson,guide]=entry
  const [generation,reset]=useState(0)
  const [actions,setActions]=useState({})
  const [notice,report]=useState('')
  const [error,fail]=useState('')
  const [copy,setCopy]=useState('')
  const primary=useRef(null), secondary=useRef(null)
  const theme=usePreferences(state=>state.dark)
  const file='./'+slug+'/'+slug+'.js'
  const compare=slug==='reconcile'
  const shared=slug==='shared'||compare
  const tree=slug==='tree'||slug==='projects'
  const code=sources[file]
  useEffect(()=>{
    const hosts=[primary.current,secondary.current].filter(Boolean)
    const views=[]
    let data,other
    const controller=new AbortController()
    const reportLive=value=>{if(!controller.signal.aborted) report(value)}
    const observer=new ResizeObserver(()=>views.forEach(view=>view.resetSize()))
    function cleanup(){
      controller.abort()
      observer.disconnect()
      for(const view of views.splice(0)) view.destroy()
      data?.destroy()
      other?.destroy()
      other=null
      data=null
      for(const node of hosts){
        if(import.meta.env.MODE==='test') delete node.testGrid
        node.replaceChildren()
      }
    }
    report('')
    fail('')
    setActions({})
    try {
      RealGrid.setLicenseKey(license)
      data=tree?new LocalTreeDataProvider(false):new LocalDataProvider(slug==='sheet')
      if(compare) other=new LocalDataProvider(false)
      for(const node of hosts){
        const grid=tree?new TreeView(node):new GridView(node)
        views.push(grid)
        const provider=node===secondary.current && compare?other:data
        grid.setDataSource(provider)
        grid.setEditOptions({editable:false})
        grid.setCheckBar({visible:false})
        grid.setStateBar({visible:false})
        grid.setFooter({visible:false})
        grid.setDisplayOptions({rowHeight:36})
        observer.observe(node)
        if(import.meta.env.MODE==='test') node.testGrid={grid,provider}
      }
      setActions(setups[file](views[0],data,reportLive,views[1],{
        other,host:hosts[0],signal:controller.signal,
      }))
    } catch {
      cleanup()
      fail('Không khởi tạo được ví dụ. Kiểm tra license RealGrid2 và thử đặt lại.')
    }
    return cleanup
  },[file,tree,slug,compare,generation])
  async function copyCode(){
    try {await navigator.clipboard.writeText(code);setCopy('Đã sao chép '+slug+'.js')}
    catch {setCopy('Hãy chọn mã và nhấn Ctrl+C.')}
  }
  return <section className="workshop">
    <link rel="stylesheet" href={theme?dark:light}/>
    <h1>{title}</h1>
    <p>{goal}</p>
    <div className={'ws-card'+(slug==='events'?' ws-inspector':'')}>
      <div className="ws-intro"><strong>Thử trên bảng</strong> {task}</div>
      <Space wrap>
        {Object.entries(actions).map(([name,action])=><Button key={name} onClick={async()=>{
          try{await action()} catch{report('Kiểm tra ô đang sửa và nhấn Enter để hoàn tất.')}
        }}>{name}</Button>)}
        <Button onClick={()=>reset(x=>x+1)}>Đặt lại</Button>
      </Space>
      {error && <Alert type="error" message={error}/>}
      <div className={'ws-tables'+(shared?' ws-pair':'')} hidden={!!error}>
        <div>{shared && <h3>{compare?'Sổ nội bộ':'Nhập liệu'}</h3>}<div className="ws-grid" aria-label={title} ref={primary}/></div>
        {shared && <div><h3>{compare?'Ngân hàng':'Đối chiếu'}</h3><div className="ws-grid" aria-label="Đối chiếu" ref={secondary}/></div>}
      </div>
      <div role="status" className="ws-message" aria-live={slug==='events'?'off':'polite'}>{Array.isArray(notice)?<ol className="ws-events">{notice.map(line=><li key={line}>{line}</li>)}</ol>:notice||'Dữ liệu mẫu chỉ lưu trong phiên thực hành. Đặt lại để quay về dữ liệu ban đầu.'}</div>
    </div>
    <Space wrap><Link to={'/learn/'+lesson}>Bài liên quan · {lesson}</Link>
      <a href={'https://docs.realgrid.com/'+guide} target="_blank" rel="noreferrer">Tài liệu RealGrid ↗</a></Space>
    <Collapse items={[{key:'code',label:'Xem mã đang chạy · '+slug+'.js',children:<>
      <p>Trong src/features/workshops/{slug}/{slug}.js, hàm setup nhận {tree?'TreeView và LocalTreeDataProvider':'GridView và LocalDataProvider'} đã nối bằng setDataSource, hàm report để hiện thông báo{compare?' và GridView thứ hai có provider riêng':shared?' và GridView thứ hai dùng chung provider':''}. Tham số thứ năm cung cấp host, signal để dọn tài nguyên và other nếu có provider phụ. Xem phần khởi tạo và destroy trong Workshop.jsx.</p>
      <Button onClick={copyCode}>Sao chép mã</Button> {copy}
      <pre>{code}</pre>
    </>}]}/>
  </section>
}
