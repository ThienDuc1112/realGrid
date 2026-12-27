import { Alert, Button, Empty, Pagination, Skeleton } from 'antd'
import './records.css'
export default function RecordList({ list, params, changePage, children }) {
  return (
    <>
      {list.isPending && <Skeleton active />}
      {list.error && (
        <Alert
          type="error"
          message={list.error.message}
          action={<Button onClick={() => list.refetch()}>Thử lại</Button>}
        />
      )}
      {list.data && (
        <section className="lab-panel">
          {list.data.content.length ? children : <Empty description="Không có dữ liệu" />}
          <Pagination
            current={params.page + 1}
            total={list.data.totalElements}
            pageSize={params.size}
            onChange={changePage}
          />
        </section>
      )}
    </>
  )
}
