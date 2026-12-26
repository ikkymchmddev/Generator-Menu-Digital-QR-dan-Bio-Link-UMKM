import { useState, useMemo } from 'react'
import {
  Clock,
  MapPin,
  MessageCircle,
  Search,
  X,
  Plus,
  Minus,
  ShoppingBag,
  Utensils,
  ArrowLeft,
  QrCode,
  Sparkles,
} from 'lucide-react'
import { InstagramIcon, TikTokIcon } from './SocialIcons'
import { getThemeCssVars } from '../data/themes'
import {
  formatRupiah,
  getInitials,
  normalizeIndonesianPhone,
  normalizeSocialUrl,
  safeUrl,
} from '../utils/format'
import CheckoutDrawer from './CheckoutDrawer'

export default function CatalogView({
  profile,
  categories,
  items,
  cart,
  onUpdateQty,
  onClearCart,
  embedded = false,
  isCustomerShared = false,
  onBackToEditor,
  onOpenBuilderFresh,
  onNotify,
}) {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)

  const themeVars = useMemo(
    () => getThemeCssVars(profile.theme, profile.customColor),
    [profile.theme, profile.customColor]
  )

  const visibleCategories = useMemo(() => {
    const usedIds = new Set(items.map((i) => i.categoryId))
    return categories.filter((c) => usedIds.has(c.id))
  }, [categories, items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false
      }
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q)
      )
    })
  }, [items, selectedCategory, searchQuery])

  const cartEntries = useMemo(() => {
    const map = new Map(items.map((item) => [item.id, item]))
    return Object.entries(cart)
      .map(([id, qty]) => ({ item: map.get(id), qty }))
      .filter((entry) => entry.item && entry.item.available !== false && entry.qty > 0)
  }, [cart, items])

  const totalQty = cartEntries.reduce((acc, e) => acc + e.qty, 0)
  const subtotal = cartEntries.reduce((acc, e) => acc + e.item.price * e.qty, 0)

  const igUrl = normalizeSocialUrl(profile.instagram, 'instagram')
  const ttUrl = normalizeSocialUrl(profile.tiktok, 'tiktok')
  const mapsUrl = safeUrl(profile.mapsUrl)
  const waDigits = normalizeIndonesianPhone(profile.whatsapp)
  const waDirectUrl = waDigits ? `https://wa.me/${waDigits}` : ''

  const hasBioLinks = Boolean(mapsUrl || igUrl || ttUrl || waDirectUrl)

  const getCategoryName = (catId) =>
    categories.find((c) => c.id === catId)?.name || ''

  return (
    <div
      style={themeVars}
      className={`relative flex flex-col bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100 ${
        embedded ? 'h-full overflow-hidden' : 'min-h-screen'
      }`}
    >
      {/* Top floating bar only in full-screen standalone catalog mode */}
      {!embedded && (onBackToEditor || isCustomerShared) && (
        <div className="sticky top-0 z-30 border-b border-stone-200/70 bg-white/85 backdrop-blur-md dark:border-stone-800/80 dark:bg-stone-950/85">
          <div className="mx-auto flex h-12 max-w-2xl items-center justify-between px-4">
            {onBackToEditor ? (
              <button
                type="button"
                onClick={onBackToEditor}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Editor
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <QrCode className="h-3.5 w-3.5" />
                Menu Digital
              </div>
            )}
            {onOpenBuilderFresh && (
              <button
                type="button"
                onClick={onOpenBuilderFresh}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
              >
                <Sparkles className="h-3 w-3" />
                Buat Menu Sendiri
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Scrollable Catalog */}
      <div
        className={`flex-1 ${
          embedded ? 'thin-scroll overflow-y-auto' : ''
        } ${totalQty > 0 ? 'pb-24' : 'pb-10'}`}
      >
        {/* Bio-Link Profile Header */}
        <div
          className="relative overflow-hidden border-b border-stone-200/70 px-4 pb-5 pt-6 dark:border-stone-800/80"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--accent) 12%, transparent) 0%, transparent 100%)',
          }}
        >
          <div className={embedded ? '' : 'mx-auto max-w-2xl'}>
            <div className="flex flex-col items-center text-center">
              {/* Avatar / Logo */}
              <div
                className="mb-3 flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-3xl border-[3px] border-white text-2xl font-bold shadow-lg shadow-stone-900/10 dark:border-stone-900"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-on)',
                }}
              >
                {profile.logo ? (
                  <img
                    src={profile.logo}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-display">{getInitials(profile.name)}</span>
                )}
              </div>

              <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-stone-900 dark:text-stone-50">
                {profile.name || 'Nama Usaha'}
              </h1>

              {profile.tagline && (
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-stone-600 sm:text-sm dark:text-stone-300">
                  {profile.tagline}
                </p>
              )}

              {/* Hours & Address meta pills */}
              {(profile.hours || profile.address) && (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                  {profile.hours && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-stone-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-stone-700 shadow-2xs dark:border-stone-700 dark:bg-stone-900/80 dark:text-stone-200">
                      <Clock className="h-3 w-3 shrink-0" style={{ color: 'var(--accent)' }} />
                      {profile.hours}
                    </span>
                  )}
                  {profile.address && (
                    <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-stone-200/80 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-stone-700 shadow-2xs dark:border-stone-700 dark:bg-stone-900/80 dark:text-stone-200">
                      <MapPin className="h-3 w-3 shrink-0" style={{ color: 'var(--accent)' }} />
                      <span className="truncate">{profile.address}</span>
                    </span>
                  )}
                </div>
              )}

              {/* Bio-Link Action Pills */}
              {hasBioLinks && (
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                  {waDirectUrl && (
                    <a
                      href={waDirectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold shadow-xs transition hover:opacity-90"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-on)',
                      }}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  )}
                  {mapsUrl && (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 shadow-2xs transition hover:border-stone-300 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Maps
                    </a>
                  )}
                  {igUrl && (
                    <a
                      href={igUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 shadow-2xs transition hover:border-stone-300 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                      <InstagramIcon className="h-3.5 w-3.5" />
                      Instagram
                    </a>
                  )}
                  {ttUrl && (
                    <a
                      href={ttUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 shadow-2xs transition hover:border-stone-300 hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
                    >
                      <TikTokIcon className="h-3.5 w-3.5" />
                      TikTok
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Search & Category Filter */}
        <div
          className={`sticky z-20 border-b border-stone-200/70 bg-stone-50/92 px-4 py-3 backdrop-blur-md dark:border-stone-800/80 dark:bg-stone-950/92 ${
            !embedded && (onBackToEditor || isCustomerShared) ? 'top-12' : 'top-0'
          }`}
        >
          <div className={`space-y-2.5 ${embedded ? '' : 'mx-auto max-w-2xl'}`}>
            {/* Search bar */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kopi, makanan, atau snack..."
                className="w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-8 text-xs text-stone-900 placeholder:text-stone-400 transition focus:border-stone-400 focus:outline-none sm:text-sm dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Category filter chips */}
            {visibleCategories.length > 0 && (
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === 'all'
                      ? 'shadow-xs'
                      : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
                  }`}
                  style={
                    selectedCategory === 'all'
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-on)' }
                      : undefined
                  }
                >
                  Semua
                </button>
                {visibleCategories.map((cat) => {
                  const active = selectedCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'shadow-xs'
                          : 'border border-stone-200 bg-white text-stone-600 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300'
                      }`}
                      style={
                        active
                          ? { backgroundColor: 'var(--accent)', color: 'var(--accent-on)' }
                          : undefined
                      }
                    >
                      {cat.name}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Menu List */}
        <div className={`px-4 pt-4 ${embedded ? '' : 'mx-auto max-w-2xl'}`}>
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 px-4 py-12 text-center dark:border-stone-800 dark:bg-stone-900/40">
              <Utensils className="mx-auto mb-2 h-6 w-6 text-stone-400" />
              <p className="text-sm font-semibold text-stone-700 dark:text-stone-200">
                {items.length === 0 ? 'Daftar menu belum tersedia' : 'Menu tidak ditemukan'}
              </p>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                {items.length === 0
                  ? 'Tambahkan produk dari mode Editor untuk menampilkannya di sini.'
                  : 'Coba kata kunci lain atau pilih kategori "Semua".'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredItems.map((item) => {
                const qty = cart[item.id] || 0
                const isAvailable = item.available !== false
                const categoryName = getCategoryName(item.categoryId)
                return (
                  <article
                    key={item.id}
                    className={`flex gap-3 rounded-2xl border border-stone-200/80 bg-white p-3 shadow-2xs transition dark:border-stone-800/90 dark:bg-stone-900/90 ${
                      !isAvailable ? 'opacity-70' : 'hover:border-stone-300 dark:hover:border-stone-700'
                    }`}
                  >
                    {/* Thumbnail */}
                    <div className="relative h-[84px] w-[84px] shrink-0 overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className={`h-full w-full object-cover ${!isAvailable ? 'grayscale' : ''}`}
                        />
                      ) : (
                        <div
                          className="flex h-full w-full items-center justify-center"
                          style={{
                            backgroundColor:
                              'color-mix(in srgb, var(--accent) 10%, transparent)',
                            color: 'var(--accent)',
                          }}
                        >
                          <Utensils className="h-6 w-6 opacity-75" />
                        </div>
                      )}
                      {!isAvailable && (
                        <span className="absolute inset-x-1 bottom-1 rounded-md bg-stone-900/85 px-1.5 py-0.5 text-center text-[10px] font-bold uppercase tracking-wide text-white">
                          Habis
                        </span>
                      )}
                    </div>

                    {/* Text & Cart Control */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h2 className="text-[13px] font-bold leading-snug text-stone-900 sm:text-sm dark:text-stone-100">
                            {item.name}
                          </h2>
                          {selectedCategory === 'all' && categoryName && (
                            <span className="hidden shrink-0 rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-semibold text-stone-500 sm:inline-block dark:bg-stone-800 dark:text-stone-400">
                              {categoryName}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-stone-500 sm:text-xs dark:text-stone-400">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold tabular-nums text-stone-900 dark:text-stone-50">
                          {formatRupiah(item.price)}
                        </span>

                        {!isAvailable ? (
                          <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-400 dark:bg-stone-800 dark:text-stone-500">
                            Tidak tersedia
                          </span>
                        ) : qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Tambah ${item.name} ke keranjang`}
                            className="inline-flex h-7 items-center gap-1 rounded-full px-3 text-[11px] font-bold shadow-xs transition hover:opacity-90 active:scale-95"
                            style={{
                              backgroundColor: 'var(--accent)',
                              color: 'var(--accent-on)',
                            }}
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Tambah
                          </button>
                        ) : (
                          <div className="inline-flex h-7 items-center gap-1 rounded-full border border-stone-200 bg-stone-50 p-0.5 dark:border-stone-700 dark:bg-stone-800">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, qty - 1)}
                              aria-label={`Kurangi ${item.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-stone-700 shadow-2xs transition hover:bg-stone-100 dark:bg-stone-700 dark:text-stone-100"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[1.2rem] text-center text-xs font-bold tabular-nums text-stone-900 dark:text-stone-100">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, qty + 1)}
                              aria-label={`Tambah lagi ${item.name}`}
                              className="flex h-6 w-6 items-center justify-center rounded-full shadow-2xs transition hover:opacity-90"
                              style={{
                                backgroundColor: 'var(--accent)',
                                color: 'var(--accent-on)',
                              }}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {/* Subtle footer attribution */}
          <footer className="mt-8 border-t border-stone-200/70 pt-4 text-center text-[11px] text-stone-400 dark:border-stone-800 dark:text-stone-500">
            Menu digital oleh <span className="font-semibold text-stone-600 dark:text-stone-300">MenuKita QR</span>
          </footer>
        </div>
      </div>

      {/* Sticky Bottom Cart Bar */}
      {totalQty > 0 && (
        <div
          className={`${
            embedded ? 'absolute inset-x-0 bottom-0 z-20 p-3' : 'fixed inset-x-0 bottom-0 z-30 p-3 sm:p-4'
          } pointer-events-none`}
        >
          <div className={embedded ? '' : 'mx-auto max-w-2xl'}>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="pointer-events-auto flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left shadow-xl shadow-stone-900/20 transition hover:opacity-95 active:scale-[0.99]"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-on)',
              }}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/15">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium opacity-90">
                    {totalQty} item dipilih
                  </p>
                  <p className="text-sm font-extrabold tabular-nums">
                    {formatRupiah(subtotal)}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-black/15 px-3 py-1.5 text-xs font-bold">
                <MessageCircle className="h-3.5 w-3.5" />
                Pesan
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Checkout Drawer */}
      <CheckoutDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        profile={profile}
        cartEntries={cartEntries}
        totalQty={totalQty}
        subtotal={subtotal}
        onUpdateQty={onUpdateQty}
        onClearCart={() => {
          onClearCart()
          setDrawerOpen(false)
        }}
        embedded={embedded}
        onNotify={onNotify}
      />
    </div>
  )
}
