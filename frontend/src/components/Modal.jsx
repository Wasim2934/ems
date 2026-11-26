import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, children, onClose, size = '' }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#17243b66] p-[20px] backdrop-blur-[2px] max-[650px]:items-end max-[650px]:p-[10px]" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className={`w-[min(100%,470px)] max-h-[calc(100vh-40px)] overflow-y-auto rounded-[11px] border border-[#e8edf3] bg-white shadow-[0_22px_70px_#11203a30] animate-[modal-in_0.16s_ease-out] max-[650px]:w-full max-[650px]:max-h-[calc(100vh-20px)] max-[650px]:rounded-t-[12px] ${size === 'modal-large' ? 'w-[min(100%,650px)]' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="flex min-h-[59px] items-center justify-between border-b border-[#edf0f5] px-[20px] max-[650px]:min-h-[53px] max-[650px]:px-[15px]">
          <h2 className="m-0 text-[14px] font-[660] text-[#28364d]">{title}</h2>
          <button className="grid size-[32px] place-items-center rounded-[6px] text-[#818da0] hover:bg-[#f1f4f9] hover:text-[#435675]" aria-label="Close dialog" onClick={onClose}><X size={19} /></button>
        </header>
        {children}
      </section>
    </div>
  )
}
