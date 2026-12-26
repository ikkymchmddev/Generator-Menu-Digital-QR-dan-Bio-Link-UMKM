import { useState } from 'react'
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react'
import { formatRupiah, isValidIndonesianPhone } from '../utils/format'
import { buildOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp'

export default function CheckoutDrawer({
  isOpen,
  onClose,
  profile,
  cartEntries,
  totalQty,
  subtotal,
  onUpdateQty,
  onClearCart,
  embedded = false,
  onNotify,
}) {
  const [customerName, setCustomerName] = useState('')
  const [tableNumber, setTableNumber] = useState('')
  const [notes, setNotes] = useState('')
  const [showPreview, setShowPreview] = useState(false)

  if (!isOpen) return null

  const message = buildOrderMessage({
    storeName: profile.name,
    cartEntries,
    customerName,
    tableNumber,
    notes,
  })
  const waValid = isValidIndonesianPhone(profile.whatsapp)
  const waUrl = buildWhatsAppUrl({ phone: profile.whatsapp, message })

  function handleCheckout() {
    if (!waValid) {
      onNotify?.('Nomor WhatsApp toko belum valid (gunakan format 628...).', 'error')
      return
    }
    window.open(waUrl, '_blank', 'noopener,noreferrer')
    onNotify?.('Membuka WhatsApp dengan rincian pesanan...', 'success')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang pesanan"
      className={`${
        embedded ? 'absolute inset-0 z-30' : 'fixed inset-0 z-50'
      } flex flex-col justify-end bg-stone-950/50 backdrop-blur-[2px]`}
      onClick={onClose}
    >
      <div
        className={`animate-sheet-up flex max-h-[88%] w-full flex-col overflow-hidden rounded-t-3xl border-t border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900 ${
          embedded ? '' : 'mx-auto sm:mb-4 sm:max-w-lg sm:rounded-3xl sm:border'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-100 px-4 py-3.5 dark:border-stone-800">
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-on)',
              }}
            >
              <ShoppingBag className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                Keranjang Pesanan
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                {totalQty} item dipilih
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {cartEntries.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Kosongkan
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup keranjang"
              className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="thin-scroll flex-1 space-y-4 overflow-y-auto px-4 py-3.5">
          {cartEntries.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-stone-500 dark:text-stone-400">
                Keranjang masih kosong.
              </p>
              <p className="mt-1 text-xs text-stone-400">
                Tekan tombol + pada menu untuk mulai memesan.
              </p>
            </div>
          ) : (
            <>
              <ul className="divide-y divide-stone-100 dark:divide-stone-800">
                {cartEntries.map(({ item, qty }) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {item.name}
                      </p>
                      <p className="text-xs font-medium text-stone-500 tabular-nums dark:text-stone-400">
                        {formatRupiah(item.price)} × {qty} ={' '}
                        <span className="font-semibold text-stone-800 dark:text-stone-200">
                          {formatRupiah(item.price * qty)}
                        </span>
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 p-0.5 dark:border-stone-700 dark:bg-stone-800">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, qty - 1)}
                        aria-label={`Kurangi ${item.name}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-stone-700 shadow-xs transition hover:bg-stone-100 dark:bg-stone-700 dark:text-stone-100"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[1.25rem] text-center text-xs font-bold tabular-nums text-stone-900 dark:text-stone-100">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, qty + 1)}
                        aria-label={`Tambah ${item.name}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-white shadow-xs transition hover:opacity-90"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-on)',
                        }}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Customer Details (optional) */}
              <div className="space-y-2.5 rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3 dark:border-stone-800 dark:bg-stone-800/40">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  Data Pemesan (Opsional)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama kamu"
                    className="col-span-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  />
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="No. Meja"
                    className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  />
                </div>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan tambahan (mis. kurang manis, tanpa es, sambal dipisah...)"
                  className="w-full resize-none rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                />
              </div>

              {/* Message Preview Toggle */}
              <div className="overflow-hidden rounded-xl border border-stone-200/80 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="flex w-full items-center justify-between px-3 py-2 text-left text-[11px] font-semibold text-stone-600 hover:bg-stone-50 dark:text-stone-300 dark:hover:bg-stone-800/60"
                >
                  <span>Pratinjau pesan WhatsApp</span>
                  {showPreview ? (
                    <ChevronUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </button>
                {showPreview && (
                  <pre className="whitespace-pre-wrap border-t border-stone-100 bg-emerald-50/50 px-3 py-2.5 font-sans text-[11px] leading-relaxed text-stone-700 dark:border-stone-800 dark:bg-emerald-950/20 dark:text-stone-300">
                    {message}
                  </pre>
                )}
              </div>

              {!waValid && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Nomor WhatsApp toko belum lengkap. Lengkapi di tab Profil dengan format 628...
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer CTA */}
        {cartEntries.length > 0 && (
          <div className="border-t border-stone-100 bg-white px-4 py-3.5 dark:border-stone-800 dark:bg-stone-900">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-medium text-stone-500 dark:text-stone-400">
                Estimasi Total
              </span>
              <span className="text-base font-extrabold tabular-nums text-stone-900 dark:text-stone-50">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" />
              Pesan via WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
