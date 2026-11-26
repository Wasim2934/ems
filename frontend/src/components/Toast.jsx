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
    <div className={`fixed right-[24px] top-[84px] z-[70] flex max-w-[min(390px,calc(100vw-32px))] items-center gap-[9px] rounded-[8px] border px-[12px] py-[12px] pl-[14px] text-[11px] shadow-[0_8px_26px_#162b4818] animate-[toast-in_0.18s_ease-out] max-[650px]:right-[12px] max-[650px]:top-[68px] ${toast.type === 'error' ? 'border-[#f0d7d9] bg-[#fff8f8] text-[#b84d55]' : 'border-[#d7eee2] bg-[#f4fcf7] text-[#347b5b]'}`} role="status">
      <Icon size={19} />
      <span>{toast.message}</span>
      <button className="ml-[4px] grid size-[23px] place-items-center rounded-[6px] text-[#818da0] hover:bg-[#f1f4f9]" aria-label="Dismiss notification" onClick={onClose}><X size={16} /></button>
    </div>
  )
}
