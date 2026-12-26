import { useState } from 'react'
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Pencil,
  Check,
  X,
  Tag,
} from 'lucide-react'
import { createId } from '../utils/format'

export default function CategoryManager({
  categories,
  items,
  onChangeCategories,
  onDeleteCategory,
  onNotify,
}) {
  const [newName, setNewName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingName, setEditingName] = useState('')

  const countFor = (catId) => items.filter((i) => i.categoryId === catId).length

  function handleAdd(e) {
    e.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      onNotify?.('Nama kategori sudah ada.', 'error')
      return
    }
    onChangeCategories([...categories, { id: createId('cat'), name: trimmed }])
    setNewName('')
    onNotify?.(`Kategori "${trimmed}" ditambahkan.`, 'success')
  }

  function startEdit(cat) {
    setEditingId(cat.id)
    setEditingName(cat.name)
  }

  function commitEdit(id) {
    const trimmed = editingName.trim()
    if (!trimmed) {
      setEditingId(null)
      return
    }
    onChangeCategories(
      categories.map((c) => (c.id === id ? { ...c, name: trimmed } : c))
    )
    setEditingId(null)
    onNotify?.(`Kategori diubah menjadi "${trimmed}".`, 'success')
  }

  function moveCategory(index, delta) {
    const target = index + delta
    if (target < 0 || target >= categories.length) return
    const next = [...categories]
    const [moved] = next.splice(index, 1)
    next.splice(target, 0, moved)
    onChangeCategories(next)
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nama kategori baru (mis. Kopi Dingin)"
          className="flex-1 rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700/80 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          Tambah
        </button>
      </form>

      {categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 px-4 py-10 text-center dark:border-stone-700">
          <Tag className="mx-auto mb-2 h-6 w-6 text-stone-400" />
          <p className="text-sm font-medium text-stone-600 dark:text-stone-300">
            Belum ada kategori menu
          </p>
          <p className="mt-0.5 text-xs text-stone-400">
            Tambahkan kategori seperti Makanan, Minuman, atau Snack.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {categories.map((cat, idx) => {
            const isEditing = editingId === cat.id
            const itemCount = countFor(cat.id)
            return (
              <li
                key={cat.id}
                className="flex items-center gap-2 rounded-2xl border border-stone-200/80 bg-white px-3.5 py-2.5 shadow-xs dark:border-stone-800 dark:bg-stone-900/80"
              >
                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveCategory(idx, -1)}
                    aria-label="Naikkan urutan kategori"
                    className="rounded p-0.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-800 disabled:opacity-25 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => moveCategory(idx, 1)}
                    aria-label="Turunkan urutan kategori"
                    className="rounded p-0.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-800 disabled:opacity-25 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                {isEditing ? (
                  <div className="flex flex-1 items-center gap-1.5">
                    <input
                      autoFocus
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEdit(cat.id)
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                      className="flex-1 rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-sm font-medium text-stone-900 focus:outline-none dark:border-stone-600 dark:bg-stone-800 dark:text-stone-100"
                    />
                    <button
                      type="button"
                      onClick={() => commitEdit(cat.id)}
                      aria-label="Simpan nama kategori"
                      className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Batal ubah"
                      className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {cat.name}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400">
                        {itemCount} item menu
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      aria-label={`Ubah kategori ${cat.name}`}
                      className="rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={categories.length <= 1}
                      onClick={() => onDeleteCategory(cat.id)}
                      title={
                        categories.length <= 1
                          ? 'Sisakan minimal satu kategori'
                          : 'Hapus kategori'
                      }
                      aria-label={`Hapus kategori ${cat.name}`}
                      className="rounded-lg p-1.5 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <p className="text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
        Urutan kategori di atas menentukan urutan chip filter pada halaman katalog pelanggan.
        Jika sebuah kategori dihapus, item di dalamnya akan otomatis dipindahkan ke kategori pertama yang tersisa.
      </p>
    </div>
  )
}
