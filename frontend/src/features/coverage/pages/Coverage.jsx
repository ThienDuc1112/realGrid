import { useCallback, useMemo, useState } from 'react'
import { Button, Checkbox, Input, Progress, Select, Space } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import Grid from '../../../realgrid/components/BaseRealGrid'
import { catalog, levels } from '../../learning/topics'
import '../../learning/learning.css'

const columns = Object.entries({
  id: 'Mã',
  title: 'Chủ đề',
  category: 'Nhóm',
  difficulty: 'Mức độ',
  implementation: 'Triển khai',
  test: 'Kiểm thử',
  learning: 'Bài học',
  verification: 'Xác minh',
  api: 'API',
  demo: 'Demo',
  modulePath: 'Ứng dụng',
  url: 'Tài liệu',
  version: 'Bản',
  edition: 'Edition',
  evidence: 'Bằng chứng',
}).map(([name, text]) => ({
  name,
  fieldName: name,
  header: { text },
  width: name === 'id' ? 60 : name === 'title' ? 230 : 140,
  ...(name === 'url' ? { renderer: { type: 'link', urlCallback: (_, cell) => cell.value } } : {}),
}))
const fields = columns.map(({ name }) => ({
  fieldName: name,
  dataType: name === 'id' ? 'number' : 'text',
}))
import { complete } from '../../learning/topics'
export default function Coverage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState()
  const [missing, setMissing] = useState(false)
  const navigate = useNavigate()
  const configure = useCallback(
    (grid, provider) => {
      grid.setCheckBar({ visible: false })
      grid.setStateBar({ visible: false })
      grid.setFixedOptions({ colCount: 2 })
      grid.onCellClicked = (_, event) => {
        if (event.dataRow >= 0 && event.column === 'title')
          navigate('/learn/' + provider.getValue(event.dataRow, 'id'))
      }
    },
    [navigate],
  )
  const rows = useMemo(
    () =>
      catalog.filter(
        (c) =>
          (!category || c.category === category) &&
          (!missing || !complete(c)) &&
          (c.title + ' ' + c.api).toLowerCase().includes(search.toLowerCase()),
      ),
    [search, category, missing],
  )
  const count = catalog.filter(complete).length
  function report() {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(
      new Blob(
        [
          JSON.stringify(
            rows.filter((c) => !complete(c)),
            null,
            2,
          ),
        ],
        { type: 'application/json' },
      ),
    )
    link.download = 'coverage-missing.json'
    link.click()
    URL.revokeObjectURL(link.href)
  }
  return (
    <section className="learning">
      <h1>Độ bao phủ RealGrid</h1>
      <p>
        {count}/{catalog.length} đã xác minh · {catalog.filter((c) => c.demo).length} có demo bài học.
        Nhấp tên chủ đề để mở <Link to="/learn">bài học</Link>. Kết quả Chrome 26/12/2026. Verified yêu
        cầu kiểm tra riêng kết quả thao tác.
      </p>
      <Progress percent={Math.round((100 * count) / catalog.length)} />
      <Space wrap>
        <Input.Search
          placeholder="Tìm chủ đề hoặc API"
          onChange={(e) => setSearch(e.target.value)}
          allowClear
        />
        <Select
          placeholder="Nhóm bài"
          allowClear
          style={{ width: 210 }}
          options={levels.map((value) => ({ value }))}
          onChange={setCategory}
        />
        <Checkbox checked={missing} onChange={(e) => setMissing(e.target.checked)}>
          Chưa xác minh
        </Checkbox>
        <Button onClick={report}>Tải báo cáo thiếu</Button>
        <span>{rows.length} chủ đề</span>
      </Space>
      <Grid label="Độ bao phủ bài học" {...{ fields, columns, rows, configure }} />
    </section>
  )
}
