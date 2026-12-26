const LEGACY_STORAGE_KEY = 'menukita_qr_state_v1'
const STORES_STORAGE_KEY = 'menukita_qr_stores_v2'
const DARK_MODE_KEY = 'menukita_qr_theme_mode'

function isValidMenuData(data) {
  return (
    data &&
    typeof data === 'object' &&
    data.profile &&
    Array.isArray(data.categories) &&
    Array.isArray(data.items)
  )
}

export function createStoreRecord(data, id) {
  return {
    id:
      id ||
      `store-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    updatedAt: Date.now(),
    data,
  }
}

export function loadStoresState() {
  try {
    const raw = window.localStorage.getItem(STORES_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (
        parsed &&
        typeof parsed === 'object' &&
        Array.isArray(parsed.stores) &&
        parsed.stores.length > 0
      ) {
        const validStores = parsed.stores.filter(
          (s) => s && typeof s.id === 'string' && isValidMenuData(s.data)
        )
        if (validStores.length > 0) {
          const activeExists = validStores.some((s) => s.id === parsed.activeStoreId)
          return {
            activeStoreId: activeExists ? parsed.activeStoreId : validStores[0].id,
            stores: validStores,
          }
        }
      }
    }

    // Seamless migration from legacy single-store schema (v1)
    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY)
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw)
      if (isValidMenuData(legacy)) {
        const migrated = createStoreRecord(legacy)
        const state = {
          activeStoreId: migrated.id,
          stores: [migrated],
        }
        saveStoresState(state)
        return state
      }
    }

    return null
  } catch {
    return null
  }
}

export function saveStoresState(storesState) {
  try {
    window.localStorage.setItem(STORES_STORAGE_KEY, JSON.stringify(storesState))
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err?.name || 'QuotaExceededError' }
  }
}

export function loadDarkModePreference() {
  try {
    const saved = window.localStorage.getItem(DARK_MODE_KEY)
    if (saved === 'dark') return true
    if (saved === 'light') return false
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false
  } catch {
    return false
  }
}

export function saveDarkModePreference(isDark) {
  try {
    window.localStorage.setItem(DARK_MODE_KEY, isDark ? 'dark' : 'light')
  } catch {
    // ignore storage errors
  }
}
