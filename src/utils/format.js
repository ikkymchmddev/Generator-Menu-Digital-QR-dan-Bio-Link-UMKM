export function formatRupiah(amount) {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

export function getInitials(name) {
  const words = String(name || 'UM')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (words.length === 0) return 'MK'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

export function safeUrl(raw) {
  if (!raw || typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^\/images\/[a-zA-Z0-9._-]+$/.test(trimmed)) return trimmed
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed
  }
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    const parsed = new URL(withProto)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href
    }
    return ''
  } catch {
    return ''
  }
}

export function slugifyFilename(text) {
  return (
    String(text || 'menu-umkm')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'menu-umkm'
  )
}

export function slugifyStoreSlug(text) {
  const cleaned = String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
  return cleaned
}

export function isValidStoreSlug(slug) {
  return /^[a-z0-9][a-z0-9-]{1,58}[a-z0-9]$/.test(String(slug || ''))
}

export function createId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function normalizeSocialUrl(raw, platform) {
  if (!raw || !raw.trim()) return ''
  const val = raw.trim()
  if (/^https?:\/\//i.test(val)) return safeUrl(val)
  const handle = val.replace(/^@/, '').trim()
  if (!handle) return ''
  if (platform === 'instagram') return `https://instagram.com/${encodeURIComponent(handle)}`
  if (platform === 'tiktok') return `https://tiktok.com/@${encodeURIComponent(handle)}`
  return safeUrl(val)
}

export function formatSocialHandle(raw, platform) {
  if (!raw || !raw.trim()) return ''
  const val = raw.trim()
  try {
    if (/^https?:\/\//i.test(val)) {
      const url = new URL(val)
      const cleanPath = url.pathname.replace(/^\/+|\/+$/g, '')
      if (cleanPath) return cleanPath.startsWith('@') ? cleanPath : `@${cleanPath}`
    }
  } catch {
    // fallback below
  }
  const clean = val.replace(/^@/, '')
  return platform ? `@${clean}` : val
}

export function normalizeIndonesianPhone(raw) {
  let digits = String(raw || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`
  } else if (digits.startsWith('8')) {
    digits = `62${digits}`
  }
  return digits
}

export function isValidIndonesianPhone(raw) {
  const digits = normalizeIndonesianPhone(raw)
  return /^628\d{7,12}$/.test(digits)
}
