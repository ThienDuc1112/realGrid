import { Alert } from 'antd'
import { useRealGrid } from '../hooks/useRealGrid'
import lightCss from 'realgrid/realgrid-style.css?url'
import darkCss from 'realgrid/realgrid-dark.css?url'
import { usePreferences } from '../../stores/preferences'

export default function BaseRealGrid({ fields, columns, rows, configure, onLoad, undoable, label = 'RealGrid sản phẩm' }) {
  const { host, error } = useRealGrid(fields, columns, rows, configure, onLoad, undoable)
  const dark = usePreferences(state => state.dark)
  return <>
    <link rel="stylesheet" href={dark ? darkCss : lightCss}/>
    {error && <Alert type="error" message={error}/>}
    <div ref={host} aria-label={label} style={{ height: '52vh', minHeight: 320 }} hidden={Boolean(error)}/>
  </>
}
