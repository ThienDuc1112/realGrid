import { useCallback, useRef, useState } from 'react'
import { Button, Select, Space, Switch, message } from 'antd'
import { Link } from 'react-router-dom'
import Demo, { defaults } from '../../learning/Demo'
import { Code } from '../../learning/Code'
import { choices, key, savedSettings, settings } from '../../learning/controls'
import '../../learning/learning.css'

export default function Playground() {
  const [options, setOptions] = useState(() => savedSettings(defaults))
  const [last, setLast] = useState('width')
  const [generation, reset] = useState(0)
  const [notify, context] = message.useMessage()
  const view = useRef(null)
  const ready = useCallback((grid) => {
    view.current = grid
  }, [])
  const fail = useCallback(
    (previous) => {
      setOptions(previous)
      notify.error('Không áp dụng được. Đã phục hồi cấu hình trước.')
    },
    [notify],
  )
  const update = (name, value) => {
    setOptions(settings.parse({ ...options, [name]: value }))
    setLast(name)
  }
  return (
    <section className="learning">
      {context}
      <h1>Playground</h1>
      <p>
        Thực hành trên bản sao dữ liệu mẫu. <Link to="/learn/13">Học về Grid Options</Link>
      </p>
      <Space wrap>
        <Button
          onClick={() => {
            setOptions(defaults)
            setLast('width')
            reset((n) => n + 1)
            localStorage.removeItem(key)
          }}
        >
          Đặt lại
        </Button>
        <Button
          onClick={() => {
            setLast('group')
            setOptions({ ...defaults, editing: true, group: true, number: '#,##0.00', height: 48 })
          }}
        >
          Nạp mẫu
        </Button>
        <Button
          type="primary"
          onClick={() => {
            localStorage.setItem(key, JSON.stringify(options))
            notify.success('Đã lưu cấu hình')
          }}
        >
          Lưu cấu hình
        </Button>
      </Space>
      <div className="playground">
        <section className="lab-panel controls">
          {Object.entries(choices).map(([name, [label, , values]]) => (
            <div key={name}>
              {label}
              {values ? (
                <Select
                  aria-label={label}
                  value={options[name]}
                  options={values.map((value) => ({ value, label: String(value) }))}
                  onChange={(v) => update(name, v)}
                />
              ) : (
                <Switch aria-label={label} checked={options[name]} onChange={(v) => update(name, v)} />
              )}
            </div>
          ))}
        </section>
        <section className="lab-panel">
          <Demo key={generation} options={options} onReady={ready} onFailure={fail} />
          <Space wrap>
            <Button disabled={!options.group} onClick={() => view.current?.expandAll()}>
              Mở nhóm
            </Button>
            <Button disabled={!options.group} onClick={() => view.current?.collapseAll()}>
              Thu nhóm
            </Button>
          </Space>
          <h3>{choices[last][0]}</h3>
          <p>{choices[last][1]}</p>
          <pre>{last + ' = ' + JSON.stringify(options[last])}</pre>
        </section>
        <section className="lab-panel">
          <Code options={options} />
        </section>
      </div>
    </section>
  )
}
