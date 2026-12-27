import { Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Alert, Space } from 'antd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { client } from '../../services/api'

export default function RecordForm({ path, config, initial, departments, close, notify }) {
  const cache = useQueryClient()
  const id = initial[config.id]
  const [form] = Form.useForm()
  const mutation = useMutation({
    mutationFn: async (body) => {
      if (!body) return client.delete('/' + path + '/' + id)
      const response = id
        ? await client.put('/' + path + '/' + id, body)
        : await client.post('/' + path, body)
      return config.schema.parse(response.data)
    },
    onError: (e) => {
      for (const [name, error] of Object.entries(e.response?.data?.fields || {}))
        form.setFields([{ name, errors: [error] }])
    },
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: [path] })
      await cache.invalidateQueries({ queryKey: ['dashboard'] })
      notify.success('Đã cập nhật dữ liệu')
      close()
    },
  })
  return (
    <Modal open title={config.title} onCancel={close} footer={null} maskClosable={false}>
      <Form
        form={form}
        layout="vertical"
        initialValues={initial}
        onFinish={(values) => mutation.mutate(values)}
        disabled={mutation.isPending}
      >
        <div className="lab-form">
          {config.attrs.map((key) => {
            const column = config.columns.find((c) => c.name === key)
            const number = config.fields.find((f) => f.fieldName === key)?.dataType === 'number'
            const label = column?.header.text || 'Phòng ban'
            return (
              <Form.Item
                key={key}
                name={key}
                label={label}
                rules={[{ required: key !== 'phone', message: 'Nhập ' + label }]}
              >
                {key === 'departmentId' ? (
                  <Select options={departments} />
                ) : number ? (
                  <InputNumber
                    min={0}
                    max={key === 'performanceScore' ? 100 : undefined}
                    precision={key === 'performanceScore' ? 0 : 2}
                    style={{ width: '100%' }}
                  />
                ) : (
                  <Input type={key.endsWith('Date') ? 'date' : key === 'email' ? 'email' : 'text'} />
                )}
              </Form.Item>
            )
          })}
        </div>
        {mutation.error && (
          <Alert
            type="error"
            message={mutation.error.response?.data?.message || 'Lưu không thành công'}
          />
        )}
        <Space>
          <Button type="primary" htmlType="submit" loading={mutation.isPending}>
            Lưu
          </Button>
          <Button onClick={close}>Huỷ</Button>
          {id && (
            <Popconfirm
              title="Xoá bản ghi?"
              okText="Xoá"
              cancelText="Huỷ"
              onConfirm={() => mutation.mutate(null)}
            >
              <Button danger>Xoá</Button>
            </Popconfirm>
          )}
        </Space>
      </Form>
    </Modal>
  )
}
