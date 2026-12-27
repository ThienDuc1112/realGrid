import { Button, message } from 'antd'
import { sourceFor } from './source'
export function Code({ options }) {
  const [notify, context] = message.useMessage()
  const text = sourceFor(options)
  return (
    <>
      {context}
      <Button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text)
            notify.success('Đã sao chép Demo.jsx')
          } catch {
            notify.error('Không truy cập được clipboard. Hãy chọn mã bên dưới.')
          }
        }}
      >
        Sao chép mã
      </Button>
      <pre>{text}</pre>
    </>
  )
}
