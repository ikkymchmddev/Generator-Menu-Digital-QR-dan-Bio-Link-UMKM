import { useState, useRef, useEffect } from 'react'
import {
  ChevronDown,
  Plus,
  Check,
  Copy,
  Trash2,
  Store,
} from 'lucide-react'
import { resolveTheme } from '../data/themes'
import { getInitials } from '../utils/format'

export default function StoreSwitcher({
  stores,
  activeStoreId,
  onSelectStore,
  onOpenCreateStore,
  onDuplicateStore,
  onDeleteStore,
  fullWidth = false,
}) {
  const [open, setOpen] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const wrapperRef = useRef(null)

  const activeStore =
    stores.find((s) => s.id === activeStoreId) || stores[0]

  useEffect(() => {
    function handleOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
        setConfirmDeleteId(null)
      }
    }
    if (open) document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  if (!activeStore) return null
  const activeTheme = resolveTheme(
    activeStore.data.profile.theme,
    activeStore.data.profile.customColor
  )

  return (
    <div
      className={`relative ${fullWidth ? 'w-full' : 'min-w-0'}`}
      ref={wrapperRef}
    >
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
          setConfirmDeleteId(null)
        }}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`flex h-9 items-center gap-2 rounded-xl border border-stone-200 bg-white px-2 text-left transition hover:border-stone-300 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:hover:bg-stone-800 ${
          fullWidth ? 'w-full' : 'max-w-[230px]'
        }`}
      >
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-lg text-[10px] font-bold"
          style={{
            backgroundColor: activeTheme.primary,
            color: activeTheme.onPrimary,
          }}
        >
          {activeStore.data.profile.logo ? (
            <img
              src={activeStore.data.profile.logo}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-display">
              {getInitials(activeStore.data.profile.name)}
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-stone-800 sm:text-[13px] dark:text-stone-100">
          {activeStore.data.profile.name || 'Toko Tanpa Nama'}
        </span>
        {stores.length > 1 && (
          <span className="shrink-0 rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-stone-600 dark:bg-stone-800 dark:text-stone-300">
            {stores.length}
          </span>
        )}
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-stone-400" />
      </button>

      {open && (
        <div
          className={`animate-toast-in absolute z-50 mt-2 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl shadow-stone-900/12 dark:border-stone-800 dark:bg-stone-900 dark:shadow-black/50 ${
            fullWidth ? 'left-0 right-0' : 'left-0 w-80'
          }`}
        >
          <div className="flex items-center justify-between border-b border-stone-100 px-3.5 py-2.5 dark:border-stone-800">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500">
              <Store className="h-3.5 w-3.5" />
              Daftar Toko ({stores.length})
            </span>
          </div>

          <ul
            role="listbox"
            className="thin-scroll max-h-64 divide-y divide-stone-100 overflow-y-auto p-1.5 dark:divide-stone-800/70"
          >
            {stores.map((store) => {
              const isActive = store.id === activeStoreId
              const theme = resolveTheme(
                store.data.profile.theme,
                store.data.profile.customColor
              )
              const confirmingDelete = confirmDeleteId === store.id
              return (
                <li key={store.id} className="group flex items-center gap-1 rounded-xl p-1 transition hover:bg-stone-50 dark:hover:bg-stone-800/70">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    onClick={() => {
                      onSelectStore(store.id)
                      setOpen(false)
                      setConfirmDeleteId(null)
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-xl text-[11px] font-bold shadow-2xs"
                      style={{
                        backgroundColor: theme.primary,
                        color: theme.onPrimary,
                      }}
                    >
                      {store.data.profile.logo ? (
                        <img
                          src={store.data.profile.logo}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-display">
                          {getInitials(store.data.profile.name)}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-stone-900 sm:text-sm dark:text-stone-100">
                        {store.data.profile.name || 'Toko Tanpa Nama'}
                      </p>
                      <p className="truncate text-[11px] text-stone-500 dark:text-stone-400">
                        {store.data.items.length} menu · {store.data.categories.length} kategori
                      </p>
                    </div>
                    {isActive && (
                      <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </button>

                  {/* Row Actions */}
                  <div className="flex shrink-0 items-center gap-0.5 pr-1">
                    {confirmingDelete ? (
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteStore(store.id)
                          setConfirmDeleteId(null)
                        }}
                        className="rounded-lg bg-rose-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-rose-700"
                      >
                        Hapus?
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDuplicateStore(store.id)
                            setOpen(false)
                          }}
                          title="Duplikat toko ini"
                          aria-label={`Duplikat ${store.data.profile.name}`}
                          className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-200/70 hover:text-stone-700 dark:hover:bg-stone-700 dark:hover:text-stone-200"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        {stores.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(store.id)}
                            title="Hapus toko ini"
                            aria-label={`Hapus ${store.data.profile.name}`}
                            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="border-t border-stone-100 bg-stone-50/70 p-2 dark:border-stone-800 dark:bg-stone-950/50">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                setConfirmDeleteId(null)
                onOpenCreateStore()
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Toko Baru
            </button>
            {stores.length === 1 && (
              <p className="mt-1.5 px-1 text-center text-[10px] leading-snug text-stone-500 dark:text-stone-400">
                Simpan banyak cabang atau klien UMKM tanpa saling menimpa.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
