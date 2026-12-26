import { useState, useRef, useEffect } from 'react'
import { X, Upload, Link as LinkIcon, Trash2, Info, Utensils } from 'lucide-react'
import { createId, formatRupiah } from '../utils/format'
import { uploadStoreImage } from '../services/storesApi'

export default function MenuItemModal({
  isOpen,
  initialItem,
  categories,
  defaultCategoryId,
  userId,
  storeId,
  onSave,
  onClose,
  onNotify,
}) {
  const isEditing = Boolean(initialItem)
  const fileRef = useRef(null)

  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [available, setAvailable] = useState(true)
  const [image, setImage] = useState('')
  const [imageMode, setImageMode] = useState('url')
  const [compressing, setCompressing] = useState(false)
  const [compressedInfo, setCompressedInfo] = useState(null)

  useEffect(() => {
    if (!isOpen) return
    if (initialItem) {
      setName(initialItem.name || '')
      setCategoryId(initialItem.categoryId || categories[0]?.id || '')
      setPrice(String(initialItem.price ?? ''))
      setDescription(initialItem.description || '')
      setAvailable(initialItem.available !== false)
      setImage(initialItem.image || '')
      setImageMode(initialItem.image?.startsWith('data:image/') ? 'upload' : 'url')
      setCompressedInfo(null)
    } else {
      setName('')
      setCategoryId(defaultCategoryId || categories[0]?.id || '')
      setPrice('')
      setDescription('')
      setAvailable(true)
      setImage('')
      setImageMode('url')
      setCompressedInfo(null)
    }
  }, [isOpen, initialItem, categories, defaultCategoryId])

  if (!isOpen) return null

  const isInlineBase64 = image.startsWith('data:image/')

  async function handleFileChange(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setCompressing(true)
    try {
      const result = await uploadStoreImage(userId, storeId, file, {
        maxSize: 480,
        quality: 0.74,
      })
      setImage(result.dataUrl)
      setCompressedInfo(
        result.uploaded
          ? `Tersimpan di cloud · ${result.width}×${result.height}px · ${result.sizeKB} KB`
          : `${result.width}×${result.height}px · ${result.sizeKB} KB`
      )
      onNotify?.(
        result.uploaded
          ? `Foto produk diunggah ke cloud (${result.sizeKB} KB).`
          : `Foto berhasil dikompresi menjadi ${result.sizeKB} KB.`,
        'success'
      )
    } catch (err) {
      onNotify?.(err.message || 'Gagal memproses foto.', 'error')
    } finally {
      setCompressing(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      onNotify?.('Nama menu wajib diisi.', 'error')
      return
    }
    const parsedPrice = Math.max(0, Math.round(Number(String(price).replace(/\D/g, '')) || 0))
    onSave({
      id: initialItem?.id || createId('item'),
      name: trimmedName,
      categoryId: categoryId || categories[0]?.id || '',
      price: parsedPrice,
      description: description.trim(),
      available,
      image: image.trim(),
    })
  }

  const inputClass =
    'w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700/80 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-stone-200 bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl dark:border-stone-800 dark:bg-stone-900 thin-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white/95 px-5 py-4 backdrop-blur-xs dark:border-stone-800 dark:bg-stone-900/95">
          <h2
            id="menu-modal-title"
            className="text-base font-bold text-stone-900 dark:text-stone-100"
          >
            {isEditing ? 'Edit Item Menu' : 'Tambah Item Menu'}
          </h2>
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
            <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Nama Menu / Produk <span className="text-rose-500">*</span>
            </label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mis. Es Kopi Susu Gula Aren"
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                Kategori
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputClass}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
                Harga (Rp)
              </label>
              <input
                type="number"
                min="0"
                step="500"
                inputMode="numeric"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="22000"
                className={inputClass}
              />
              {Number(price) > 0 && (
                <p className="mt-1 text-[11px] font-medium text-stone-500 tabular-nums dark:text-stone-400">
                  Tampil sebagai: {formatRupiah(price)}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Deskripsi Singkat
            </label>
            <textarea
              rows={2}
              maxLength={140}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan bahan unggulan, rasa, atau ukuran porsi..."
              className={`${inputClass} resize-none`}
            />
            <p className="mt-1 text-right text-[11px] text-stone-400">
              {description.length}/140
            </p>
          </div>

          {/* Availability toggle */}
          <div className="flex items-center justify-between rounded-2xl border border-stone-200/80 bg-stone-50/60 px-4 py-3 dark:border-stone-800 dark:bg-stone-800/40">
            <div>
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                Status Ketersediaan
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {available
                  ? 'Menu aktif dan bisa ditambahkan ke keranjang.'
                  : 'Menu ditandai "Habis" dan tidak bisa dipesan.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={available}
              onClick={() => setAvailable((v) => !v)}
              className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                available ? 'bg-emerald-600' : 'bg-stone-300 dark:bg-stone-700'
              }`}
            >
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all ${
                  available ? 'left-6' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Image picker */}
          <div className="space-y-3 rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-800/40">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Foto Produk (Opsional)
              </span>
              <div className="inline-flex rounded-lg bg-stone-200/70 p-0.5 dark:bg-stone-800">
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    imageMode === 'url'
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-700 dark:text-stone-100'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  <LinkIcon className="h-3 w-3" />
                  Link URL
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('upload')}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    imageMode === 'upload'
                      ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-700 dark:text-stone-100'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  <Upload className="h-3 w-3" />
                  Upload
                </button>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-white text-stone-400 dark:border-stone-700 dark:bg-stone-900">
                {image ? (
                  <img
                    src={image}
                    alt="Preview menu"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Utensils className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                {imageMode === 'url' ? (
                  <input
                    type="text"
                    value={isInlineBase64 ? '' : image}
                    onChange={(e) => {
                      setImage(e.target.value)
                      setCompressedInfo(null)
                    }}
                    placeholder="https://... atau /images/es-kopi-susu.jpg"
                    className={inputClass}
                  />
                ) : (
                  <div className="space-y-1.5">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={compressing}
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-white px-3 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                      <Upload className="h-4 w-4" />
                      {compressing ? 'Mengompres foto...' : 'Pilih foto (auto-kompres ringan)'}
                    </button>
                    {compressedInfo && (
                      <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        Tersimpan lokal: {compressedInfo}
                      </p>
                    )}
                  </div>
                )}

                {image && (
                  <button
                    type="button"
                    onClick={() => {
                      setImage('')
                      setCompressedInfo(null)
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:underline dark:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" />
                    Hapus foto
                  </button>
                )}
              </div>
            </div>

            {isInlineBase64 && (
              <p className="flex items-start gap-1.5 text-[11px] leading-snug text-amber-700 dark:text-amber-300">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Foto hasil upload disimpan di browser &amp; tampil di preview lokal, tetapi tidak
                disertakan ke dalam link QR agar kode tetap ringan &amp; mudah di-scan. Gunakan Link URL untuk menampilkan foto di HP pelanggan.
              </p>
            )}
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
              className="rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
            >
              {isEditing ? 'Simpan Perubahan' : 'Tambahkan Menu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
