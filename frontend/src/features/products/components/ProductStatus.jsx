import { Pagination } from 'antd'
import s from '../pages/Products.module.css'

export default function ProductStatus({data,isFetching,params,setParams}) {
  return <footer className={s.footer}>
    <span role="status">{isFetching ? 'Đang tải…' : 'Đã tải ' + data.content.length + ' sản phẩm từ API'}</span>
    <Pagination responsive current={params.page+1} total={data.totalElements} pageSize={params.size}
      showSizeChanger pageSizeOptions={[10,25,50,100]} onChange={(page,size) =>
        setParams({...params,size,page:size!==params.size ? 0 : page-1})}/>
  </footer>
}
