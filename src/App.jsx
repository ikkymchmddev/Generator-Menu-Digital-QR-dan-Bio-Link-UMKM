import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Store,
  Tags,
  UtensilsCrossed,
  Loader2,
  QrCode,
  Coffee,
  FileText,
  LogOut,
  AlertCircle,
} from 'lucide-react'
import { clonePreset, SAMPLE_PRESETS } from './data/presets'
import {
  loadDarkModePreference,
  saveDarkModePreference,
} from './utils/storage'
import {
  buildShortStoreUrl,
  decodeMenuFromHash,
  encodeMenuToShareUrl,
  getPublicSlugFromPath,
} from './utils/shareLink'
import { createId, isValidStoreSlug } from './utils/format'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import {
  createStoreInDb,
  deleteStoreInDb,
  fetchPublicStoreBySlug,
  listMyStores,
  saveStoreInDb,
} from './services/storesApi'
import AuthScreen from './components/AuthScreen'
import AppHeader from './components/AppHeader'
import ProfileForm from './components/ProfileForm'
import CategoryManager from './components/CategoryManager'
import MenuManager from './components/MenuManager'
import MenuItemModal from './components/MenuItemModal'
import CreateStoreModal from './components/CreateStoreModal'
import MobilePreviewFrame from './components/MobilePreviewFrame'
import CatalogView from './components/CatalogView'
import QRGenerator from './components/QRGenerator'
import ToastContainer from './components/ToastContainer'

function getInitialRoute() {
  const slug = getPublicSlugFromPath()
  if (slug) return { type: 'slug', slug }
  const legacyData = decodeMenuFromHash()
  if (legacyData) return { type: 'hash', data: legacyData }
  return { type: 'app' }
}

export default function App() {
  const [route, setRoute] = useState(() => getInitialRoute())

  // Theme & toast
  const [isDark, setIsDark] = useState(() => loadDarkModePreference())
  const [toasts, setToasts] = useState([])

  // Public customer view state (/s/:slug or /katalog#m=...)
  const [publicLoading, setPublicLoading] = useState(false)
  const [publicError, setPublicError] = useState('')
  const [publicStoreData, setPublicStoreData] = useState(null)

  // Auth & cloud stores state
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured)
  const [session, setSession] = useState(null)
  const [storesLoading, setStoresLoading] = useState(false)
  const [stores, setStores] = useState([])
  const [activeStoreId, setActiveStoreId] = useState('')
  const [saveStatus, setSaveStatus] = useState('saved') // 'saved' | 'saving' | 'error' | 'slug_conflict'
  const [creatingStore, setCreatingStore] = useState(false)

  // UI view state
  const [activeTab, setActiveTab] = useState('editor') // 'editor' | 'preview' | 'qr'
  const [editorSection, setEditorSection] = useState('menu') // 'profile' | 'categories' | 'menu'
  const [activePresetHint, setActivePresetHint] = useState('')
  const [cart, setCart] = useState({})

  // Modals
  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [defaultModalCategoryId, setDefaultModalCategoryId] = useState('')
  const [createStoreOpen, setCreateStoreOpen] = useState(false)

  // Refs for debounced cloud autosave
  const dirtyStoreIdRef = useRef(null)
  const saveTimerRef = useRef(null)

  const pushToast = useCallback((message, type = 'success') => {
    const id = createId('toast')
    setToasts((prev) => [...prev.slice(-3), { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3400)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  // Sync dark mode class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    saveDarkModePreference(isDark)
  }, [isDark])

  // Browser navigation listener (/s/:slug, /katalog#m=..., /)
  useEffect(() => {
    function handleNav() {
      setRoute(getInitialRoute())
      setCart({})
    }
    window.addEventListener('popstate', handleNav)
    window.addEventListener('hashchange', handleNav)
    return () => {
      window.removeEventListener('popstate', handleNav)
      window.removeEventListener('hashchange', handleNav)
    }
  }, [])

  // Fetch public store when opening /s/:slug
  useEffect(() => {
    if (route.type !== 'slug') return
    let active = true
    setPublicLoading(true)
    setPublicError('')
    setPublicStoreData(null)

    fetchPublicStoreBySlug(route.slug).then((res) => {
      if (!active) return
      if (res.ok) {
        setPublicStoreData(res.store.data)
      } else {
        setPublicError(res.error || 'Toko tidak ditemukan.')
      }
      setPublicLoading(false)
    })

    return () => {
      active = false
    }
  }, [route])

  // Supabase auth session listener
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false)
      return
    }
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session || null)
      setAuthLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession || null)
      if (!nextSession) {
        setStores([])
        setActiveStoreId('')
        setCart({})
      }
    })

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  // Load user's stores when authenticated
  const userId = session?.user?.id || ''
  useEffect(() => {
    if (!userId || !supabase) return
    let active = true
    setStoresLoading(true)

    listMyStores(userId).then((res) => {
      if (!active) return
      if (res.ok) {
        setStores(res.stores)
        setActiveStoreId((prev) =>
          res.stores.some((s) => s.id === prev) ? prev : res.stores[0]?.id || ''
        )
        setSaveStatus('saved')
      } else {
        pushToast(res.error || 'Gagal memuat daftar toko.', 'error')
      }
      setStoresLoading(false)
    })

    return () => {
      active = false
    }
  }, [userId, pushToast])

  // Cleanup pending save timer on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [])

  // Active store shortcut
  const activeStore = stores.find((s) => s.id === activeStoreId) || stores[0] || null
  const menuData = activeStore?.data || null

  // Schedule debounced cloud save whenever active store changes
  const scheduleCloudSave = useCallback(
    (nextRecord) => {
      if (!userId || !nextRecord) return
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
      dirtyStoreIdRef.current = nextRecord.id
      setSaveStatus('saving')

      saveTimerRef.current = setTimeout(async () => {
        if (!isValidStoreSlug(nextRecord.slug)) {
          setSaveStatus('slug_conflict')
          return
        }
        const res = await saveStoreInDb(nextRecord, userId)
        if (res.ok) {
          setSaveStatus('saved')
        } else if (res.code === '23505') {
          setSaveStatus('slug_conflict')
          pushToast(res.error, 'error')
        } else {
          setSaveStatus('error')
          pushToast(res.error || 'Gagal menyimpan perubahan ke cloud.', 'error')
        }
        dirtyStoreIdRef.current = null
      }, 650)
    },
    [userId, pushToast]
  )

  const mutateActiveStore = useCallback(
    (transform) => {
      setStores((prev) => {
        const targetId = prev.some((s) => s.id === activeStoreId)
          ? activeStoreId
          : prev[0]?.id
        if (!targetId) return prev
        let updatedRecord = null
        const nextList = prev.map((store) => {
          if (store.id !== targetId) return store
          updatedRecord = transform({ ...store, updatedAt: Date.now() })
          return updatedRecord
        })
        if (updatedRecord) {
          scheduleCloudSave(updatedRecord)
        }
        return nextList
      })
    },
    [activeStoreId, scheduleCloudSave]
  )

  const updateActiveStoreData = useCallback(
    (updater) => {
      mutateActiveStore((store) => ({
        ...store,
        data: typeof updater === 'function' ? updater(store.data) : updater,
      }))
    },
    [mutateActiveStore]
  )

  // Auth handlers
  async function handleSignOut() {
    if (!supabase) return
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    await supabase.auth.signOut()
    setStores([])
    setActiveStoreId('')
    setCart({})
    pushToast('Kamu sudah keluar dari akun.', 'info')
  }

  // Multi-store CRUD handlers
  function handleSelectStore(storeId) {
    if (storeId === activeStoreId) return
    const target = stores.find((s) => s.id === storeId)
    if (!target) return
    setActiveStoreId(storeId)
    setCart({})
    setActivePresetHint('')
    setSaveStatus('saved')
    pushToast(`Beralih ke "${target.data.profile.name || 'Toko'}".`, 'info')
  }

  async function handleCreateStore({ name, slug, whatsapp, template }) {
    if (!userId) return
    setCreatingStore(true)
    const baseData = clonePreset(template)
    baseData.profile.name = name
    if (whatsapp) {
      baseData.profile.whatsapp = whatsapp
    } else if (template === 'empty') {
      baseData.profile.whatsapp = '628'
    }

    const res = await createStoreInDb(userId, baseData, slug || name, true)
    setCreatingStore(false)

    if (!res.ok) {
      pushToast(res.error || 'Gagal membuat toko baru.', 'error')
      return
    }

    setStores((prev) => [res.store, ...prev])
    setActiveStoreId(res.store.id)
    setCart({})
    setActivePresetHint('')
    setCreateStoreOpen(false)
    setActiveTab('editor')
    setEditorSection(template === 'empty' ? 'profile' : 'menu')
    setSaveStatus('saved')
    pushToast(`Toko "${res.store.data.profile.name}" berhasil dibuat!`, 'success')
  }

  async function handleQuickOnboardingCreate(templateKey) {
    const labelMap = {
      empty: 'Toko Baruku',
      kopi: 'Kopi Senja Nusantara',
      warung: 'Warung Makan Bu Sari',
    }
    await handleCreateStore({
      name: labelMap[templateKey] || 'Toko Baruku',
      slug: '',
      whatsapp: '',
      template: templateKey,
    })
  }

  async function handleDuplicateStore(storeId) {
    if (!userId) return
    const source = stores.find((s) => s.id === storeId)
    if (!source) return
    const clonedData = JSON.parse(JSON.stringify(source.data))
    const baseName = source.data.profile.name || 'Toko'
    clonedData.profile.name = `${baseName} (Salinan)`
    const res = await createStoreInDb(userId, clonedData, `${source.slug}-copy`, true)
    if (!res.ok) {
      pushToast(res.error || 'Gagal menduplikat toko.', 'error')
      return
    }
    setStores((prev) => [res.store, ...prev])
    setActiveStoreId(res.store.id)
    setCart({})
    setActivePresetHint('')
    pushToast(`"${baseName}" berhasil diduplikat.`, 'success')
  }

  async function handleDeleteStore(storeId) {
    if (!userId || stores.length <= 1) return
    const target = stores.find((s) => s.id === storeId)
    const res = await deleteStoreInDb(storeId, userId)
    if (!res.ok) {
      pushToast(res.error || 'Gagal menghapus toko.', 'error')
      return
    }
    setStores((prev) => {
      const remaining = prev.filter((s) => s.id !== storeId)
      if (activeStoreId === storeId) {
        setActiveStoreId(remaining[0]?.id || '')
      }
      return remaining
    })
    setCart({})
    pushToast(`Toko "${target?.data.profile.name || 'Toko'}" dihapus.`, 'info')
  }

  // Editor mutation handlers
  function handleProfileChange(nextProfile) {
    updateActiveStoreData((prev) => ({ ...prev, profile: nextProfile }))
    setActivePresetHint('')
  }

  function handleSlugChange(nextSlug) {
    mutateActiveStore((store) => ({ ...store, slug: nextSlug }))
  }

  function handleCategoriesChange(nextCategories) {
    updateActiveStoreData((prev) => ({ ...prev, categories: nextCategories }))
  }

  function handleDeleteCategory(catId) {
    updateActiveStoreData((prev) => {
      if (prev.categories.length <= 1) return prev
      const remaining = prev.categories.filter((c) => c.id !== catId)
      const fallbackId = remaining[0].id
      const nextItems = prev.items.map((item) =>
        item.categoryId === catId ? { ...item, categoryId: fallbackId } : item
      )
      return { ...prev, categories: remaining, items: nextItems }
    })
    pushToast('Kategori dihapus. Item terkait dipindahkan ke kategori pertama.', 'info')
  }

  function handleOpenAddMenu(categoryId) {
    setEditingItem(null)
    setDefaultModalCategoryId(categoryId || menuData?.categories[0]?.id || '')
    setModalOpen(true)
  }

  function handleOpenEditMenu(item) {
    setEditingItem(item)
    setDefaultModalCategoryId(item.categoryId)
    setModalOpen(true)
  }

  function handleSaveMenuItem(item) {
    updateActiveStoreData((prev) => {
      const exists = prev.items.some((i) => i.id === item.id)
      const nextItems = exists
        ? prev.items.map((i) => (i.id === item.id ? item : i))
        : [...prev.items, item]
      return { ...prev, items: nextItems }
    })
    setModalOpen(false)
    setEditingItem(null)
    pushToast(
      editingItem
        ? `Perubahan "${item.name}" disimpan.`
        : `"${item.name}" ditambahkan ke menu.`,
      'success'
    )
  }

  function handleDeleteMenuItem(itemId) {
    const target = menuData?.items.find((i) => i.id === itemId)
    updateActiveStoreData((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== itemId),
    }))
    setCart((prev) => {
      const next = { ...prev }
      delete next[itemId]
      return next
    })
    pushToast(`"${target?.name || 'Menu'}" dihapus.`, 'info')
  }

  function handleToggleAvailable(itemId) {
    updateActiveStoreData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId ? { ...item, available: item.available === false } : item
      ),
    }))
  }

  function handleReorderItems(nextItems) {
    updateActiveStoreData((prev) => ({ ...prev, items: nextItems }))
  }

  function handleLoadPreset(key) {
    const next = clonePreset(key)
    updateActiveStoreData(next)
    setCart({})
    setActivePresetHint(key === 'empty' ? '' : key)
    if (key === 'empty') {
      pushToast('Isi toko aktif dikosongkan.', 'info')
    } else {
      const preset = SAMPLE_PRESETS[key]
      pushToast(`Contoh "${preset.label}" dimuat ke toko aktif!`, 'success')
    }
  }

  function handleUpdateCartQty(itemId, nextQty) {
    setCart((prev) => {
      const copy = { ...prev }
      if (nextQty <= 0) delete copy[itemId]
      else copy[itemId] = nextQty
      return copy
    })
  }

  async function handleCopyShareLink() {
    if (!activeStore) return
    const url = isValidStoreSlug(activeStore.slug)
      ? buildShortStoreUrl(activeStore.slug)
      : encodeMenuToShareUrl(activeStore.data).url
    try {
      await navigator.clipboard.writeText(url)
      pushToast('Link pendek katalog berhasil disalin!', 'success')
    } catch {
      pushToast('Gagal menyalin otomatis. Salin manual dari tab QR Code.', 'error')
    }
  }

  function handleOpenPublicView() {
    if (!activeStore) return
    if (isValidStoreSlug(activeStore.slug)) {
      window.open(buildShortStoreUrl(activeStore.slug), '_blank', 'noopener,noreferrer')
    }
  }

  function goToAppHome() {
    window.history.pushState({}, '', '/')
    setRoute({ type: 'app' })
    setCart({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // --------------------------------------------------------------------------
  // 1. Public Short URL Route: /s/:slug (no login required)
  // --------------------------------------------------------------------------
  if (route.type === 'slug') {
    if (publicLoading) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 text-stone-600 dark:bg-stone-950 dark:text-stone-300">
          <Loader2 className="mb-3 h-7 w-7 animate-spin text-stone-500" />
          <p className="text-sm font-medium">Memuat menu digital...</p>
        </div>
      )
    }

    if (publicError || !publicStoreData) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 text-center dark:bg-stone-950">
          <div className="max-w-sm rounded-3xl border border-stone-200 bg-white p-7 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <AlertCircle className="mx-auto mb-3 h-9 w-9 text-amber-500" />
            <h1 className="text-lg font-bold text-stone-900 dark:text-stone-50">
              Toko Tidak Ditemukan
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
              {publicError || `Link /s/${route.slug} tidak tersedia atau sudah diubah oleh pemilik toko.`}
            </p>
            <button
              type="button"
              onClick={goToAppHome}
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900"
            >
              Buat Menu Digitalmu Sendiri
            </button>
          </div>
        </div>
      )
    }

    return (
      <>
        <CatalogView
          profile={publicStoreData.profile}
          categories={publicStoreData.categories}
          items={publicStoreData.items}
          cart={cart}
          onUpdateQty={handleUpdateCartQty}
          onClearCart={() => setCart({})}
          isCustomerShared
          onOpenBuilderFresh={goToAppHome}
          onNotify={pushToast}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  // --------------------------------------------------------------------------
  // 2. Legacy Offline Compressed Share Link: /katalog#m=...
  // --------------------------------------------------------------------------
  if (route.type === 'hash' && route.data) {
    return (
      <>
        <CatalogView
          profile={route.data.profile}
          categories={route.data.categories}
          items={route.data.items}
          cart={cart}
          onUpdateQty={handleUpdateCartQty}
          onClearCart={() => setCart({})}
          isCustomerShared
          onOpenBuilderFresh={goToAppHome}
          onNotify={pushToast}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  // --------------------------------------------------------------------------
  // 3. Auth Gate (requires Supabase login before creating/managing stores)
  // --------------------------------------------------------------------------
  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 text-stone-600 dark:bg-stone-950 dark:text-stone-300">
        <Loader2 className="mb-3 h-7 w-7 animate-spin" />
        <p className="text-sm font-medium">Memeriksa sesi akun...</p>
      </div>
    )
  }

  if (!isSupabaseConfigured || !session) {
    return (
      <>
        <AuthScreen
          isDark={isDark}
          onToggleDark={() => setIsDark((v) => !v)}
          onNotify={pushToast}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    )
  }

  // --------------------------------------------------------------------------
  // 4. Loading User's Stores from Supabase
  // --------------------------------------------------------------------------
  if (storesLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 text-stone-600 dark:bg-stone-950 dark:text-stone-300">
        <Loader2 className="mb-3 h-7 w-7 animate-spin" />
        <p className="text-sm font-medium">Memuat daftar tokomu...</p>
      </div>
    )
  }

  // --------------------------------------------------------------------------
  // 5. Empty State Onboarding (first-time logged-in user with 0 stores)
  // --------------------------------------------------------------------------
  if (!activeStore || !menuData) {
    const displayName =
      session.user.user_metadata?.full_name ||
      session.user.email?.split('@')[0] ||
      'Pemilik UMKM'

    return (
      <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
        <header className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900">
              <QrCode className="h-5 w-5" />
            </div>
            <span className="text-[15px] font-bold tracking-tight">MenuKita QR</span>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </header>

        <main className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Halo, {displayName}!
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600 dark:text-stone-400">
            Akunmu siap digunakan. Pilih cara cepat di bawah untuk membuat toko
            digital dan QR Code pertamamu.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                key: 'empty',
                icon: FileText,
                title: 'Mulai Kosong',
                desc: 'Atur nama toko, kategori, dan menu dari awal.',
              },
              {
                key: 'kopi',
                icon: Coffee,
                title: 'Contoh Kedai Kopi',
                desc: 'Langsung terisi 9 menu kopi & snack siap diedit.',
              },
              {
                key: 'warung',
                icon: UtensilsCrossed,
                title: 'Contoh Warung',
                desc: 'Langsung terisi 6 menu masakan rumahan.',
              },
            ].map((opt) => {
              const Icon = opt.icon
              return (
                <button
                  key={opt.key}
                  type="button"
                  disabled={creatingStore}
                  onClick={() => handleQuickOnboardingCreate(opt.key)}
                  className="flex flex-col items-center rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-stone-400 hover:shadow-md disabled:opacity-60 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-600"
                >
                  <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-200">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {opt.title}
                  </span>
                  <span className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                    {opt.desc}
                  </span>
                </button>
              )
            })}
          </div>
        </main>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    )
  }

  // --------------------------------------------------------------------------
  // 6. Authenticated Studio Builder + Multi-Toko + Cloud QR
  // --------------------------------------------------------------------------
  const sectionTabs = [
    { id: 'menu', label: 'Menu', count: menuData.items.length, icon: UtensilsCrossed },
    { id: 'categories', label: 'Kategori', count: menuData.categories.length, icon: Tags },
    { id: 'profile', label: 'Profil & Tema', count: null, icon: Store },
  ]

  return (
    <div className="print-reset min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      <AppHeader
        userEmail={session.user.email}
        onSignOut={handleSignOut}
        stores={stores}
        activeStoreId={activeStore.id}
        onSelectStore={handleSelectStore}
        onOpenCreateStore={() => setCreateStoreOpen(true)}
        onDuplicateStore={handleDuplicateStore}
        onDeleteStore={handleDeleteStore}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenPublicView={handleOpenPublicView}
        onLoadPreset={handleLoadPreset}
        onCopyShareLink={handleCopyShareLink}
        isDark={isDark}
        onToggleDark={() => setIsDark((v) => !v)}
        saveStatus={saveStatus}
        activePresetHint={activePresetHint}
      />

      <main className="print-reset mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-8">
        {activeTab === 'qr' ? (
          <QRGenerator
            key={activeStore.id}
            menuData={menuData}
            storeSlug={activeStore.slug}
            onCopyShareLink={handleCopyShareLink}
            onOpenPublicView={handleOpenPublicView}
            onNotify={pushToast}
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Left Column: Editor Forms */}
            <section
              className={`lg:col-span-7 ${activeTab === 'preview' ? 'hidden lg:block' : 'block'}`}
            >
              <div className="overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-xs dark:border-stone-800 dark:bg-stone-900">
                <div className="border-b border-stone-100 bg-stone-50/70 px-4 pt-3 sm:px-6 dark:border-stone-800 dark:bg-stone-900/80">
                  <div className="no-scrollbar flex gap-1 overflow-x-auto">
                    {sectionTabs.map((tab) => {
                      const Icon = tab.icon
                      const active = editorSection === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setEditorSection(tab.id)}
                          className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 pb-3 pt-1.5 text-sm font-semibold transition ${
                            active
                              ? 'border-stone-900 text-stone-900 dark:border-stone-100 dark:text-stone-50'
                              : 'border-transparent text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{tab.label}</span>
                          {tab.count !== null && (
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                                active
                                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                                  : 'bg-stone-200/80 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                              }`}
                            >
                              {tab.count}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="p-4 sm:p-6">
                  {editorSection === 'profile' && (
                    <ProfileForm
                      profile={menuData.profile}
                      storeSlug={activeStore.slug}
                      onSlugChange={handleSlugChange}
                      userId={userId}
                      storeId={activeStore.id}
                      onChange={handleProfileChange}
                      onNotify={pushToast}
                    />
                  )}
                  {editorSection === 'categories' && (
                    <CategoryManager
                      categories={menuData.categories}
                      items={menuData.items}
                      onChangeCategories={handleCategoriesChange}
                      onDeleteCategory={handleDeleteCategory}
                      onNotify={pushToast}
                    />
                  )}
                  {editorSection === 'menu' && (
                    <MenuManager
                      categories={menuData.categories}
                      items={menuData.items}
                      onAddClick={handleOpenAddMenu}
                      onEditClick={handleOpenEditMenu}
                      onDeleteItem={handleDeleteMenuItem}
                      onToggleAvailable={handleToggleAvailable}
                      onReorderItems={handleReorderItems}
                      onLoadSample={() => handleLoadPreset('kopi')}
                    />
                  )}
                </div>
              </div>
            </section>

            {/* Right Column: Live Mobile Preview */}
            <aside
              className={`lg:sticky lg:top-24 lg:col-span-5 ${
                activeTab === 'editor' ? 'hidden lg:block' : 'block'
              }`}
            >
              <MobilePreviewFrame
                key={activeStore.id}
                profile={menuData.profile}
                categories={menuData.categories}
                items={menuData.items}
                cart={cart}
                onUpdateQty={handleUpdateCartQty}
                onClearCart={() => setCart({})}
                onCopyShareLink={handleCopyShareLink}
                onOpenPublicView={handleOpenPublicView}
                onNotify={pushToast}
              />
            </aside>
          </div>
        )}
      </main>

      <MenuItemModal
        isOpen={modalOpen}
        initialItem={editingItem}
        categories={menuData.categories}
        defaultCategoryId={defaultModalCategoryId}
        userId={userId}
        storeId={activeStore.id}
        onSave={handleSaveMenuItem}
        onClose={() => {
          setModalOpen(false)
          setEditingItem(null)
        }}
        onNotify={pushToast}
      />

      <CreateStoreModal
        isOpen={createStoreOpen}
        onClose={() => setCreateStoreOpen(false)}
        onCreate={handleCreateStore}
        onNotify={pushToast}
        submitting={creatingStore}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
