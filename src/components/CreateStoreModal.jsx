import { useState, useEffect } from 'react'
import { X, Store, FileText, Coffee, UtensilsCrossed } from 'lucide-react'
import { normalizeIndonesianPhone, slugifyStoreSlug } from '../utils/format'

const TEMPLATE_OPTIONS = [
  {
    id: 'empty',
    label: 'Template Kosong',
    desc: 'Mulai bersih dengan 2 kategori dasar',
    icon: FileText,
  },
  {
    id: 'kopi',
    label: 'Kedai Kopi',
    desc: 'Contoh 9 menu kopi & snack lokal',
    icon: Coffee,
  },
  {
    id: 'warung',
    label: 'Warung Makan',
    desc: 'Contoh 6 menu masakan rumahan',
    icon: UtensilsCrossed,
  },
]

export default function CreateStoreModal({
  isOpen,
  onClose,
  onCreate,
  onNotify,
  submitting = false,
}) {
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [whatsapp, setWhatsapp] = useState('')
  const [template, setTemplate] = useState('empty')

  useEffect(() => {
    if (!isOpen) return
    setName('')
    setSlug('')
    setSlugTouched(false)
    setWhatsapp('')
    setTemplate('empty')
  }, [isOpen])

  if (!isOpen) return null

  const shortHost =
    typeof window !== 'undefined' ? window.location.host : 'menukita.vercel.app'

  function handleSubmit(e) {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      onNotify?.('Nama toko wajib diisi.', 'error')
      return
    }
    const normalizedWa = whatsapp.trim()
      ? normalizeIndonesianPhone(whatsapp)
      : ''
    onCreate({
      name: trimmedName,
      slug: slugifyStoreSlug(slug || trimmedName),
      whatsapp: normalizedWa,
      template,
    })
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-store-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up w-full overflow-hidden rounded-t-3xl border border-stone-200 bg-white shadow-2xl sm:max-w-md sm:rounded-3xl dark:border-stone-800 dark:bg-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900">
              <Store className="h-4 w-4" />
            </span>
            <h2
              id="create-store-title"
              className="text-base font-bold text-stone-900 dark:text-stone-100"
            >
              Tambah Toko Baru
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="rounded-xl p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label
              htmlFor="new-store-name"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
            >
              Nama Toko / Cabang <span className="text-rose-500">*</span>
            </label>
            <input
              id="new-store-name"
              autoFocus
              type="text"
              value={name}
              onChange={(e) => {
                const val = e.target.value
                setName(val)
                if (!slugTouched) setSlug(slugifyStoreSlug(val))
              }}
              placeholder="Mis. Bakso Pak Joko — Cabang Timur"
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10"
            />
          </div>

          <div>
            <label
              htmlFor="new-store-slug"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
            >
              Link Pendek QR (Otomatis)
            </label>
            <div className="flex overflow-hidden rounded-xl border border-stone-200 bg-stone-50/70 focus-within:border-stone-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-stone-900/10 dark:border-stone-700 dark:bg-stone-800/60 dark:focus-within:border-stone-500 dark:focus-within:bg-stone-800 dark:focus-within:ring-stone-100/10">
              <span className="flex shrink-0 items-center border-r border-stone-200 bg-stone-100 px-2.5 font-mono text-[11px] text-stone-500 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-400">
                {shortHost}/s/
              </span>
              <input
                id="new-store-slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, '-')
                      .replace(/-+/g, '-')
                  )
                }}
                placeholder="bakso-pak-joko"
                className="w-full bg-transparent px-2.5 py-2 font-mono text-xs text-stone-900 focus:outline-none dark:text-stone-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="new-store-wa"
              className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
            >
              Nomor WhatsApp (Opsional)
            </label>
            <input
              id="new-store-wa"
              type="tel"
              inputMode="numeric"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="6281234567890"
              className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10"
            />
            <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
              Format 628... (bisa dilengkapi nanti di tab Profil &amp; Tema).
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-stone-700 dark:text-stone-300">
              Mulai Dari Template
            </p>
            <div className="space-y-2">
              {TEMPLATE_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const selected = template === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTemplate(opt.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition ${
                      selected
                        ? 'border-stone-900 bg-stone-50 shadow-xs dark:border-stone-200 dark:bg-stone-800'
                        : 'border-stone-200 bg-white hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700'
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        selected
                          ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                          : 'bg-stone-100 text-stone-500 dark:bg-stone-800 dark:text-stone-400'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {opt.label}
                      </p>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {opt.desc}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
            >
              {submitting ? 'Membuat...' : 'Buat Toko'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
