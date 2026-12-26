import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react'

const STYLES = {
  success: {
    icon: CheckCircle2,
    classes:
      'border-emerald-200/80 bg-white text-stone-800 dark:border-emerald-800/60 dark:bg-stone-900 dark:text-stone-100',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
  },
  info: {
    icon: Info,
    classes:
      'border-stone-200 bg-white text-stone-800 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100',
    iconClass: 'text-sky-600 dark:text-sky-400',
  },
  error: {
    icon: AlertTriangle,
    classes:
      'border-rose-200/80 bg-white text-stone-800 dark:border-rose-800/60 dark:bg-stone-900 dark:text-stone-100',
    iconClass: 'text-rose-600 dark:text-rose-400',
  },
}

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      className="no-print pointer-events-none fixed bottom-20 left-4 right-4 z-[80] flex flex-col items-end gap-2 sm:bottom-5 sm:left-auto sm:right-5"
    >
      {toasts.map((toast) => {
        const style = STYLES[toast.type] || STYLES.success
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-2xl border px-3.5 py-3 shadow-lg shadow-stone-900/10 dark:shadow-black/40 ${style.classes}`}
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconClass}`} />
            <div className="min-w-0 flex-1 text-sm leading-snug">
              <p className="font-medium">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="rounded-lg p-0.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
