import LZString from 'lz-string'
import { createId, normalizeSocialUrl, safeUrl } from './format.js'

const HASH_PREFIX = '#m='

function isInlineDataImage(val) {
  return typeof val === 'string' && val.startsWith('data:image/')
}

function compactHandle(url, platform) {
  const normalized = normalizeSocialUrl(url, platform)
  if (!normalized) return ''
  try {
    const parsed = new URL(normalized)
    if (platform === 'instagram' && parsed.hostname.endsWith('instagram.com')) {
      return parsed.pathname.replace(/^\/+|\/+$/g, '')
    }
    if (platform === 'tiktok' && parsed.hostname.endsWith('tiktok.com')) {
      return parsed.pathname.replace(/^\/+|\/+$/g, '').replace(/^@/, '')
    }
  } catch {
    // keep normalized URL
  }
  return normalized
}

function compactPayload(data) {
  let omittedImagesCount = 0

  const profileLogo = isInlineDataImage(data.profile.logo)
    ? (omittedImagesCount += 1, '')
    : safeUrl(data.profile.logo)

  const categories = data.categories || []
  const catIndexMap = new Map(categories.map((cat, idx) => [cat.id, idx]))

  // Compact v2 positional arrays significantly reduce QR code density
  const p = [
    data.profile.name || '',
    data.profile.tagline || '',
    data.profile.whatsapp || '',
    data.profile.address || '',
    safeUrl(data.profile.mapsUrl),
    data.profile.hours || '',
    compactHandle(data.profile.instagram, 'instagram'),
    compactHandle(data.profile.tiktok, 'tiktok'),
    profileLogo,
    data.profile.theme || 'terracotta',
    data.profile.theme === 'custom' ? data.profile.customColor || '#C2410C' : '',
  ]

  const c = categories.map((cat) => cat.name || 'Kategori')

  const i = (data.items || []).map((item) => {
    let img = ''
    if (isInlineDataImage(item.image)) {
      omittedImagesCount += 1
    } else {
      img = safeUrl(item.image)
    }
    const catIdx = catIndexMap.has(item.categoryId) ? catIndexMap.get(item.categoryId) : 0
    const row = [
      item.name || '',
      catIdx,
      Number(item.price) || 0,
      item.description || '',
      item.available === false ? 0 : 1,
    ]
    if (img) row.push(img)
    return row
  })

  return { compact: [2, p, c, i], omittedImagesCount }
}

function expandPayload(parsed) {
  if (!parsed) return null

  // v2 ultra-compact array format
  if (Array.isArray(parsed) && parsed[0] === 2 && Array.isArray(parsed[1]) && Array.isArray(parsed[2]) && Array.isArray(parsed[3])) {
    const [, p, cRaw, iRaw] = parsed
    const categories = cRaw.map((name, idx) => ({
      id: `cat-${idx}`,
      name: String(name || 'Kategori'),
    }))

    const items = iRaw
      .filter((row) => Array.isArray(row) && row.length >= 3)
      .map((row, idx) => {
        const catIdx = Number(row[1])
        const catId = categories[catIdx]?.id ?? categories[0]?.id ?? 'cat-0'
        return {
          id: createId(`item-${idx}`),
          name: String(row[0] || 'Menu'),
          categoryId: catId,
          price: Math.max(0, Number(row[2]) || 0),
          description: String(row[3] || ''),
          available: row[4] !== 0,
          image: safeUrl(row[5] || ''),
        }
      })

    const theme = String(p[9] || 'terracotta')
    return {
      profile: {
        name: String(p[0] || 'Nama Usaha'),
        tagline: String(p[1] || ''),
        whatsapp: String(p[2] || ''),
        address: String(p[3] || ''),
        mapsUrl: safeUrl(p[4] || ''),
        hours: String(p[5] || ''),
        instagram: normalizeSocialUrl(p[6] || '', 'instagram'),
        tiktok: normalizeSocialUrl(p[7] || '', 'tiktok'),
        logo: safeUrl(p[8] || ''),
        theme,
        customColor: /^#[0-9a-fA-F]{6}$/.test(p[10] || '') ? p[10] : '#C2410C',
      },
      categories,
      items,
    }
  }

  // v1 backward-compatible object format
  if (typeof parsed === 'object' && parsed.v === 1 && parsed.p && Array.isArray(parsed.c) && Array.isArray(parsed.i)) {
    const categories = parsed.c
      .filter((entry) => Array.isArray(entry) && entry.length >= 2)
      .map(([id, name]) => ({
        id: String(id),
        name: String(name || 'Kategori'),
      }))

    const items = parsed.i.map((raw, idx) => ({
      id: createId(`item-${idx}`),
      name: String(raw.n || 'Menu'),
      categoryId: String(raw.c || (categories[0]?.id ?? '')),
      price: Math.max(0, Number(raw.pr) || 0),
      description: String(raw.d || ''),
      available: raw.a !== 0,
      image: safeUrl(raw.im || ''),
    }))

    return {
      profile: {
        name: String(parsed.p.n || 'Nama Usaha'),
        tagline: String(parsed.p.t || ''),
        whatsapp: String(parsed.p.w || ''),
        address: String(parsed.p.a || ''),
        mapsUrl: safeUrl(parsed.p.m || ''),
        hours: String(parsed.p.h || ''),
        instagram: normalizeSocialUrl(parsed.p.ig || '', 'instagram'),
        tiktok: normalizeSocialUrl(parsed.p.tt || '', 'tiktok'),
        logo: safeUrl(parsed.p.lg || ''),
        theme: String(parsed.p.th || 'terracotta'),
        customColor: /^#[0-9a-fA-F]{6}$/.test(parsed.p.cc || '')
          ? parsed.p.cc
          : '#C2410C',
      },
      categories,
      items,
    }
  }

  return null
}

export function encodeMenuToShareUrl(data, baseUrl) {
  const { compact, omittedImagesCount } = compactPayload(data)
  const json = JSON.stringify(compact)
  const compressed = LZString.compressToEncodedURIComponent(json)
  const origin =
    baseUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://menukita.vercel.app')
  const url = `${origin}/katalog${HASH_PREFIX}${compressed}`

  return {
    url,
    compressed,
    length: url.length,
    rawBytes: json.length,
    omittedImagesCount,
    health: getQrReadabilityStatus(url.length),
  }
}

export function getQrReadabilityStatus(urlLength) {
  if (urlLength <= 900) {
    return {
      level: 'good',
      label: 'Ringan & Cepat Scan',
      detail: 'Ukuran tautan ideal untuk dicetak di kartu meja ukuran kecil maupun besar.',
    }
  }
  if (urlLength <= 1550) {
    return {
      level: 'medium',
      label: 'Kepadatan Sedang',
      detail: 'Masih aman di-scan HP. Cetak minimal lebar 6–7 cm agar hasil maksimal.',
    }
  }
  if (urlLength <= 2400) {
    return {
      level: 'dense',
      label: 'Cukup Padat',
      detail: 'Perpendek deskripsi menu atau hapus URL gambar panjang agar QR makin mudah di-scan.',
    }
  }
  return {
    level: 'too-long',
    label: 'Terlalu Panjang untuk QR',
    detail: 'Data menu melebihi batas ideal QR code. Ringkas jumlah item atau deskripsi terlebih dahulu.',
  }
}

export function decodeMenuFromHash(hashString) {
  const rawHash = typeof hashString === 'string'
    ? hashString
    : typeof window !== 'undefined'
      ? window.location.hash
      : ''

  if (!rawHash || !rawHash.includes('m=')) return null

  const idx = rawHash.indexOf('m=')
  const encoded = rawHash.slice(idx + 2).split('&')[0]
  if (!encoded) return null

  try {
    const decompressed = LZString.decompressFromEncodedURIComponent(encoded)
    if (!decompressed) return null
    const parsed = JSON.parse(decompressed)
    return expandPayload(parsed)
  } catch {
    return null
  }
}

export function getPublicSlugFromPath(pathname) {
  const path =
    typeof pathname === 'string'
      ? pathname
      : typeof window !== 'undefined'
        ? window.location.pathname
        : ''
  const match = path.match(/^\/s\/([a-z0-9][a-z0-9-]{1,58}[a-z0-9])\/?$/i)
  return match ? match[1].toLowerCase() : ''
}

export function buildShortStoreUrl(slug, baseUrl) {
  const origin =
    baseUrl ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://menukita.vercel.app')
  return `${origin}/s/${slug}`
}

export function isCatalogRoute() {
  if (typeof window === 'undefined') return false
  return (
    Boolean(getPublicSlugFromPath(window.location.pathname)) ||
    window.location.pathname.startsWith('/katalog') ||
    window.location.hash.includes('m=')
  )
}
