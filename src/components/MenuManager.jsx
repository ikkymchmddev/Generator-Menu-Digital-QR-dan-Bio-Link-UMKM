import { useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Utensils,
  Sparkles,
} from 'lucide-react'
import { formatRupiah } from '../utils/format'

export default function MenuManager({
  categories,
  items,
  onAddClick,
  onEditClick,
  onDeleteItem,
  onToggleAvailable,
  onReorderItems,
  onLoadSample,
}) {
  const [filterCat, setFilterCat] = useState('all')
  const [draggedId, setDraggedId] = useState(null)
  const [dragOverId, setDragOverId] = useState(null)

  const getCategoryName = (catId) =>
    categories.find((c) => c.id === catId)?.name || 'Tanpa Kategori'

  const filteredItems =
    filterCat === 'all' ? items : items.filter((i) => i.categoryId === filterCat)

  function moveById(id, delta) {
    const idx = items.findIndex((i) => i.id === id)
    if (idx === -1) return
    const nextIdx = idx + delta
    if (nextIdx < 0 || nextIdx >= items.length) return
    const next = [...items]
    const [moved] = next.splice(idx, 1)
    next.splice(nextIdx, 0, moved)
    onReorderItems(next)
  }

  function handleDrop(targetId) {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null)
      setDragOverId(null)
      return
    }
    const fromIdx = items.findIndex((i) => i.id === draggedId)
    const toIdx = items.findIndex((i) => i.id === targetId)
    if (fromIdx === -1 || toIdx === -1) return
    const next = [...items]
    const [moved] = next.splice(fromIdx, 1)
    next.splice(toIdx, 0, moved)
    onReorderItems(next)
    setDraggedId(null)
    setDragOverId(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
            Daftar Menu ({items.length})
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Seret ikon titik atau gunakan panah untuk mengatur urutan tampil.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAddClick(filterCat === 'all' ? categories[0]?.id : filterCat)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 sm:text-sm dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
        >
          <Plus className="h-4 w-4" />
          Tambah Menu
        </button>
      </div>

      {/* Category Filter Pills */}
      {categories.length > 0 && items.length > 0 && (
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={() => setFilterCat('all')}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
              filterCat === 'all'
                ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
            }`}
          >
            Semua ({items.length})
          </button>
          {categories.map((cat) => {
            const count = items.filter((i) => i.categoryId === cat.id).length
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setFilterCat(cat.id)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  filterCat === cat.id
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700'
                }`}
              >
                {cat.name} ({count})
              </button>
            )
          })}
        </div>
      )}

      {/* List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 px-5 py-10 text-center dark:border-stone-700">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-stone-100 text-stone-400 dark:bg-stone-800">
            <Utensils className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-stone-700 dark:text-stone-200">
            {items.length === 0 ? 'Belum ada menu di katalog' : 'Tidak ada menu di kategori ini'}
          </p>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            {items.length === 0
              ? 'Mulai tambahkan produk pertamamu atau muat data contoh dalam 1 klik.'
              : 'Tambahkan item baru ke kategori ini.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => onAddClick(filterCat === 'all' ? categories[0]?.id : filterCat)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Menu
            </button>
            {items.length === 0 && (
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                Muat Contoh
              </button>
            )}
          </div>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {filteredItems.map((item) => {
            const globalIndex = items.findIndex((x) => x.id === item.id)
            const isOver = dragOverId === item.id && draggedId !== item.id
            return (
              <li
                key={item.id}
                draggable
                onDragStart={() => setDraggedId(item.id)}
                onDragEnd={() => {
                  setDraggedId(null)
                  setDragOverId(null)
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (dragOverId !== item.id) setDragOverId(item.id)
                }}
                onDrop={() => handleDrop(item.id)}
                className={`group flex items-center gap-2.5 rounded-2xl border bg-white p-2.5 shadow-xs transition sm:gap-3 sm:p-3 dark:bg-stone-900/90 ${
                  isOver
                    ? 'border-amber-500 ring-2 ring-amber-500/20'
                    : 'border-stone-200/80 hover:border-stone-300 dark:border-stone-800 dark:hover:border-stone-700'
                } ${draggedId === item.id ? 'opacity-50' : ''}`}
              >
                {/* Drag + Arrow reorder controls */}
                <div className="flex shrink-0 flex-col items-center gap-0.5 text-stone-400">
                  <button
                    type="button"
                    disabled={globalIndex === 0}
                    onClick={() => moveById(item.id, -1)}
                    aria-label={`Naikkan urutan ${item.name}`}
                    className="rounded p-0.5 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-20 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <span
                    className="hidden cursor-grab active:cursor-grabbing sm:block"
                    title="Seret untuk mengurutkan"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>
                  <button
                    type="button"
                    disabled={globalIndex === items.length - 1}
                    onClick={() => moveById(item.id, 1)}
                    aria-label={`Turunkan urutan ${item.name}`}
                    className="rounded p-0.5 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-20 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                </div>

                {/* Thumbnail */}
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-stone-200/70 bg-stone-100 dark:border-stone-700 dark:bg-stone-800">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`h-full w-full object-cover ${item.available === false ? 'grayscale opacity-60' : ''}`}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-stone-400">
                      <Utensils className="h-5 w-5" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p
                      className={`truncate text-sm font-bold ${
                        item.available === false
                          ? 'text-stone-400 line-through dark:text-stone-500'
                          : 'text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      {item.name}
                    </p>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className="font-bold text-stone-700 tabular-nums dark:text-stone-200">
                      {formatRupiah(item.price)}
                    </span>
                    <span className="text-stone-300 dark:text-stone-600">·</span>
                    <span className="text-stone-500 dark:text-stone-400">
                      {getCategoryName(item.categoryId)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => onToggleAvailable(item.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                      item.available !== false
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25'
                    }`}
                  >
                    {item.available !== false ? 'Tersedia' : 'Habis'}
                  </button>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => onEditClick(item)}
                      aria-label={`Edit ${item.name}`}
                      className="rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      aria-label={`Hapus ${item.name}`}
                      className="rounded-lg p-1.5 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
