import { useState, useRef, useEffect } from 'react'
import {
  QrCode,
  Sparkles,
  Sun,
  Moon,
  Link2,
  Eye,
  LayoutPanelLeft,
  ChevronDown,
  RotateCcw,
  Check,
  Coffee,
  UtensilsCrossed,
  Plus,
  LogOut,
} from 'lucide-react'
import { SAMPLE_PRESETS } from '../data/presets'
import StoreSwitcher from './StoreSwitcher'

export default function AppHeader({
  userEmail,
  onSignOut,
  stores,
  activeStoreId,
  onSelectStore,
  onOpenCreateStore,
  onDuplicateStore,
  onDeleteStore,
  activeTab,
  onTabChange,
  onOpenPublicView,
  onLoadPreset,
  onCopyShareLink,
  isDark,
  onToggleDark,
  saveStatus,
  activePresetHint,
}) {
  const [presetOpen, setPresetOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setPresetOpen(false)
      }
    }
    if (presetOpen) document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [presetOpen])

  const statusMeta =
    saveStatus === 'saving'
      ? { dot: 'bg-amber-500 animate-pulse', text: 'Menyimpan ke cloud...' }
      : saveStatus === 'error'
        ? { dot: 'bg-rose-500', text: 'Gagal menyimpan' }
        : saveStatus === 'slug_conflict'
          ? { dot: 'bg-amber-500', text: 'Slug sudah dipakai' }
          : { dot: 'bg-emerald-500', text: 'Tersimpan di cloud' }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-stone-200/80 bg-white/85 backdrop-blur-md dark:border-stone-800/80 dark:bg-stone-950/85">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand + Autosave indicator + Desktop Store Switcher */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm dark:bg-stone-100 dark:text-stone-900">
            <QrCode className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[15px] font-bold tracking-tight text-stone-900 dark:text-stone-50">
                MenuKita
              </span>
              <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                QR
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-stone-500 dark:text-stone-400">
              <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
              <span className="truncate">{statusMeta.text}</span>
            </div>
          </div>

          {/* Multi-store switcher (md+) */}
          <div className="hidden md:flex md:items-center md:gap-2.5">
            <span className="h-6 w-px bg-stone-200 dark:bg-stone-800" />
            <StoreSwitcher
              stores={stores}
              activeStoreId={activeStoreId}
              onSelectStore={onSelectStore}
              onOpenCreateStore={onOpenCreateStore}
              onDuplicateStore={onDuplicateStore}
              onDeleteStore={onDeleteStore}
            />
          </div>
        </div>

        {/* Desktop primary view switch */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-xl border border-stone-200/80 bg-stone-100/80 p-1 lg:flex dark:border-stone-800 dark:bg-stone-900"
        >
          <button
            type="button"
            onClick={() => onTabChange('editor')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
              activeTab === 'editor' || activeTab === 'preview'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-50'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
            }`}
          >
            <LayoutPanelLeft className="h-4 w-4" />
            Builder &amp; Preview
          </button>
          <button
            type="button"
            onClick={() => onTabChange('qr')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
              activeTab === 'qr'
                ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-50'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
            }`}
          >
            <QrCode className="h-4 w-4" />
            QR &amp; Kartu Meja
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Muat Contoh dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setPresetOpen((prev) => !prev)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 text-xs font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 sm:px-3 sm:text-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              <span className="hidden sm:inline">Muat Contoh</span>
              <span className="sm:hidden">Contoh</span>
              <ChevronDown className="h-3.5 w-3.5 text-stone-400" />
            </button>

            {presetOpen && (
              <div className="animate-toast-in absolute right-0 mt-2 w-64 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-xl shadow-stone-900/10 dark:border-stone-800 dark:bg-stone-900 dark:shadow-black/50">
                <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                  Ganti Isi Toko Aktif
                </p>
                {Object.values(SAMPLE_PRESETS).map((preset) => {
                  const Icon = preset.id === 'kopi' ? Coffee : UtensilsCrossed
                  const isActive = activePresetHint === preset.id
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        onLoadPreset(preset.id)
                        setPresetOpen(false)
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-stone-100 dark:hover:bg-stone-800"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                          {preset.label}
                        </p>
                        <p className="truncate text-xs text-stone-500 dark:text-stone-400">
                          {preset.subtitle}
                        </p>
                      </div>
                      {isActive && (
                        <Check className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </button>
                  )
                })}
                <div className="my-1 border-t border-stone-100 dark:border-stone-800" />
                <button
                  type="button"
                  onClick={() => {
                    onLoadPreset('empty')
                    setPresetOpen(false)
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-stone-600 transition hover:bg-rose-50 hover:text-rose-700 dark:text-stone-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Kosongkan toko aktif
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPresetOpen(false)
                    onOpenCreateStore()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah sebagai toko baru...
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onCopyShareLink}
            title="Salin link katalog untuk dibagikan"
            className="hidden h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 text-sm font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 sm:inline-flex dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            <Link2 className="h-4 w-4" />
            <span className="hidden md:inline">Salin Link</span>
          </button>

          <button
            type="button"
            onClick={onOpenPublicView}
            title="Lihat halaman katalog publik layar penuh"
            className="hidden h-9 items-center gap-1.5 rounded-xl bg-stone-900 px-3 text-sm font-semibold text-white transition hover:bg-stone-800 xl:inline-flex dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
          >
            <Eye className="h-4 w-4" />
            Katalog Publik
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode terang' : 'Mode gelap'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title={userEmail ? `Keluar dari ${userEmail}` : 'Keluar akun'}
              aria-label="Keluar akun"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 text-xs font-semibold text-stone-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-rose-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden 2xl:inline">Keluar</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Store Switcher & Tab Switch */}
      <div className="space-y-2 border-t border-stone-200/70 bg-stone-50/90 px-4 py-2 lg:hidden dark:border-stone-800/80 dark:bg-stone-950/90">
        <div className="mx-auto max-w-md md:hidden">
          <StoreSwitcher
            stores={stores}
            activeStoreId={activeStoreId}
            onSelectStore={onSelectStore}
            onOpenCreateStore={onOpenCreateStore}
            onDuplicateStore={onDuplicateStore}
            onDeleteStore={onDeleteStore}
            fullWidth
          />
        </div>
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1 rounded-xl bg-stone-200/70 p-1 dark:bg-stone-900">
          {[
            { id: 'editor', label: 'Editor' },
            { id: 'preview', label: 'Preview' },
            { id: 'qr', label: 'QR Code' },
          ].map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-50'
                    : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
