import { useEffect } from 'react'
import { CircleCheck, CircleAlert, X } from 'lucide-react'

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(onClose, 3600)
    return () => window.clearTimeout(timer)
  }, [toast, onClose])

  if (!toast) return null
  const Icon = toast.type === 'error' ? CircleAlert : CircleCheck
  return (
    <div className={`toast toast-${toast.type}`} role="status">
      <Icon size={19} />
      <span>{toast.message}</span>
      <button className="icon-button toast-close" aria-label="Dismiss notification" onClick={onClose}><X size={16} /></button>
    </div>
  )
}
