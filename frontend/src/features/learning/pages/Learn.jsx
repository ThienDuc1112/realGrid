import { useMemo, useState } from 'react'
import { Button, Empty, Input, Select, Space, Tabs } from 'antd'
import { Link, useParams } from 'react-router-dom'
import { catalog, levels, topics } from '../topics'
import { choices } from '../controls'
import Demo, { defaults } from '../Demo'
import { Code } from '../Code'
import { workshops } from '../../workshops/catalog'
import '../learning.css'

function Lesson({ entry }) {
  const [changed, setChanged] = useState(false)
  const [generation, reset] = useState(0)
  const topic = topics[entry.id]
  const [api, key, value, why, exercise, mistake] = topic || []
  const options = useMemo(
    () => (changed ? { ...defaults, [key]: value } : defaults),
    [changed, key, value],
  )
  return (
    <article className="lab-panel">
      <Space wrap>
        <Link to="/coverage">Độ bao phủ</Link>
        <Link to={entry.modulePath}>Nghiệp vụ</Link>
        <Link to="/playground">Playground</Link>
        {workshops
          .filter((item) => item[4] === entry.id)
          .map(([slug, title]) => (
            <Link key={slug} to={'/workshops/' + slug}>
              Thực hành · {title}
            </Link>
          ))}
        <a href={entry.url} target="_blank" rel="noreferrer">
          Tài liệu RealGrid ↗
        </a>
      </Space>
      <h2>
        {entry.id}. {entry.title}
      </h2>
      {topic ? (
        <Tabs
          items={[
            {
              key: 'demo',
              label: 'Demo',
              children: (
                <>
                  <p>{exercise}</p>
                  <Space wrap>
                    <Button
                      type="primary"
                      onClick={() => {
                        if (key === 'lesson') reset((n) => n + 1)
                        setChanged(key === 'lesson' || !changed)
                      }}
                    >
                      {key === 'lesson' ? 'Chạy ' + api : choices[key][0] + ' · ' + String(options[key])}
                    </Button>
                    <Button
                      onClick={() => {
                        reset((n) => n + 1)
                        setChanged(false)
                      }}
                    >
                      Làm lại
                    </Button>
                  </Space>
                  <Demo key={generation} options={options} />
                </>
              ),
            },
            {
              key: 'explanation',
              label: 'Giải thích',
              children: (
                <>
                  <h3>{api}</h3>
                  <p>{why}</p>
                  <p>{choices[key]?.[1]}</p>
                </>
              ),
            },
            {
              key: 'code',
              label: 'Mã nguồn',
              children: (
                <>
                  <p>Demo.jsx · React, Vite, realgrid 2.10.3 và biến VITE_REALGRID_LICENSE.</p>
                  <Code options={{ ...defaults, [key]: value }} />
                </>
              ),
            },
            {
              key: 'exercise',
              label: 'Bài tập',
              children: (
                <>
                  <p>{exercise}</p>
                  <p>
                    Trong mã nguồn, tìm {api} và{' '}
                    {key === 'lesson' ? 'thử sửa hàm run' + entry.id : 'thay đổi tuỳ chọn ' + key}. So
                    sánh kết quả với lần chạy mặc định.
                  </p>
                </>
              ),
            },
            { key: 'errors', label: 'Lỗi thường gặp', children: <p>{mistake}</p> },
          ]}
        />
      ) : (
        <Empty description="Chủ đề trong lộ trình, chưa có bài thực hành riêng." />
      )}
      <Space>
        {entry.id > 1 && <Link to={'/learn/' + (entry.id - 1)}>← Bài trước</Link>}
        {entry.id < catalog.length && <Link to={'/learn/' + (entry.id + 1)}>Bài tiếp →</Link>}
      </Space>
    </article>
  )
}

export default function Learn() {
  const { id = '1' } = useParams()
  const [term, setTerm] = useState('')
  const [level, setLevel] = useState()
  const entry = catalog.find((c) => c.id === Number(id))
  return (
    <section className="learning">
      <h1>Trung tâm học tập</h1>
      <p>
        {Object.keys(topics).length} bài có demo · {catalog.length} chủ đề · 10 cấp độ
      </p>
      <div className="lessons">
        <section className="lab-panel">
          <Input.Search placeholder="Tìm chủ đề" allowClear onChange={(e) => setTerm(e.target.value)} />
          <Select
            placeholder="Tất cả cấp độ"
            style={{ width: '100%', margin: '10px 0' }}
            allowClear
            onChange={setLevel}
            options={levels.map((label, i) => ({ value: i + 1, label: i + 1 + ' · ' + label }))}
          />
          <div className="lesson-list">
            {catalog
              .filter(
                (c) =>
                  (!level || c.level === level) &&
                  (c.id + ' ' + c.title).toLowerCase().includes(term.toLowerCase()),
              )
              .map((c) => (
                <Link key={c.id} aria-current={entry === c ? 'page' : undefined} to={'/learn/' + c.id}>
                  {c.id}. {c.title} {c.demo && <small>Demo</small>}
                </Link>
              ))}
          </div>
        </section>
        {entry ? (
          <Lesson entry={entry} key={entry.id} />
        ) : (
          <Empty description="Không tìm thấy bài học" />
        )}
      </div>
    </section>
  )
}
