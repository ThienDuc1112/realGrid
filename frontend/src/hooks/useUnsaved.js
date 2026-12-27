import { useEffect } from 'react'
import { useBlocker } from 'react-router-dom'

export function useUnsaved(dirty) {
  const blocker = useBlocker(dirty)
  useEffect(() => {
    if (blocker.state !== 'blocked') return
    if (window.confirm('Rời trang và bỏ thay đổi chưa lưu?')) blocker.proceed()
    else blocker.reset()
  },[blocker])
  useEffect(() => {
    if (!dirty) return
    const warn = event => { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload',warn)
    return () => window.removeEventListener('beforeunload',warn)
  },[dirty])
}
