import { supabase } from '../lib/supabase'
import { isValidStoreSlug, slugifyStoreSlug } from '../utils/format'
import { compressImageFile } from '../utils/imageCompress'

const OWNER_STORE_COLUMNS =
  'id, owner_id, slug, name, tagline, whatsapp, address, maps_url, hours, instagram, tiktok, logo_url, theme, custom_color, categories, items, updated_at'

const PUBLIC_STORE_COLUMNS =
  'id, slug, name, tagline, whatsapp, address, maps_url, hours, instagram, tiktok, logo_url, theme, custom_color, categories, items, updated_at'

export function dbRowToStoreRecord(row) {
  return {
    id: row.id,
    slug: row.slug,
    updatedAt: row.updated_at ? new Date(row.updated_at).getTime() : Date.now(),
    data: {
      profile: {
        name: row.name || '',
        tagline: row.tagline || '',
        whatsapp: row.whatsapp || '',
        address: row.address || '',
        mapsUrl: row.maps_url || '',
        hours: row.hours || '',
        instagram: row.instagram || '',
        tiktok: row.tiktok || '',
        logo: row.logo_url || '',
        theme: row.theme || 'terracotta',
        customColor: /^#[0-9a-fA-F]{6}$/.test(row.custom_color || '')
          ? row.custom_color
          : '#C2410C',
      },
      categories: Array.isArray(row.categories) ? row.categories : [],
      items: Array.isArray(row.items) ? row.items : [],
    },
  }
}

export function storeRecordToDbPatch(record) {
  const { profile, categories, items } = record.data
  // Strip inline data:image strings only if accidentally present; cloud uploads store https URLs
  return {
    slug: record.slug,
    name: profile.name || 'Toko Tanpa Nama',
    tagline: profile.tagline || '',
    whatsapp: profile.whatsapp || '',
    address: profile.address || '',
    maps_url: profile.mapsUrl || '',
    hours: profile.hours || '',
    instagram: profile.instagram || '',
    tiktok: profile.tiktok || '',
    logo_url: profile.logo || '',
    theme: profile.theme || 'terracotta',
    custom_color: /^#[0-9a-fA-F]{6}$/.test(profile.customColor || '')
      ? profile.customColor
      : '#C2410C',
    categories: Array.isArray(categories) ? categories : [],
    items: Array.isArray(items) ? items : [],
  }
}

export function ensureValidSlugCandidate(raw, fallback = 'toko-umkm') {
  let slug = slugifyStoreSlug(raw)
  if (!slug) slug = fallback
  if (slug.length < 3) {
    slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`
  }
  return slug.slice(0, 60).replace(/-+$/g, '')
}

function randomSlugSuffix() {
  return Math.random().toString(36).slice(2, 6)
}

export function translateSupabaseError(err) {
  if (!err) return 'Terjadi kesalahan. Coba lagi.'
  const msg = String(err.message || '').toLowerCase()
  const code = err.code || ''

  if (code === '23505' || msg.includes('duplicate key') || msg.includes('stores_slug_key')) {
    return 'Slug link toko sudah dipakai pengguna lain. Silakan pilih nama slug lain.'
  }
  if (code === '23514' || msg.includes('stores_slug_format')) {
    return 'Format slug harus 3–60 karakter (huruf kecil, angka, dan tanda hubung -).'
  }
  if (msg.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah.'
  }
  if (msg.includes('user already registered')) {
    return 'Email ini sudah terdaftar. Silakan pindah ke tab Masuk.'
  }
  if (msg.includes('email not confirmed')) {
    return 'Email belum dikonfirmasi. Cek kotak masuk (atau spam) email kamu terlebih dahulu.'
  }
  if (msg.includes('password should be at least')) {
    return 'Kata sandi minimal 6 karakter.'
  }
  if (msg.includes('rate limit')) {
    return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.'
  }
  return err.message || 'Gagal terhubung ke server.'
}

export async function listMyStores(userId) {
  if (!supabase || !userId) return { ok: false, error: 'Belum login.' }
  const { data, error } = await supabase
    .from('stores')
    .select(OWNER_STORE_COLUMNS)
    .eq('owner_id', userId)
    .order('updated_at', { ascending: false })

  if (error) return { ok: false, error: translateSupabaseError(error), raw: error }
  return { ok: true, stores: (data || []).map(dbRowToStoreRecord) }
}

export async function fetchPublicStoreBySlug(slug) {
  if (!supabase) {
    return { ok: false, notConfigured: true, error: 'Supabase belum dikonfigurasi.' }
  }
  if (!isValidStoreSlug(slug)) {
    return { ok: false, notFound: true, error: 'Link toko tidak valid.' }
  }
  const { data, error } = await supabase
    .from('stores')
    .select(PUBLIC_STORE_COLUMNS)
    .eq('slug', slug.toLowerCase())
    .maybeSingle()

  if (error) return { ok: false, error: translateSupabaseError(error) }
  if (!data) return { ok: false, notFound: true, error: 'Toko tidak ditemukan.' }
  return { ok: true, store: dbRowToStoreRecord(data) }
}

export async function createStoreInDb(userId, menuData, requestedSlug, autoSuffixOnConflict = true) {
  if (!supabase || !userId) return { ok: false, error: 'Belum login.' }

  let slug = ensureValidSlugCandidate(requestedSlug || menuData.profile.name)
  const payload = storeRecordToDbPatch({ slug, data: menuData })

  const attemptInsert = async (targetSlug) => {
    return supabase
      .from('stores')
      .insert({ ...payload, slug: targetSlug, owner_id: userId })
      .select(OWNER_STORE_COLUMNS)
      .single()
  }

  let { data, error } = await attemptInsert(slug)

  // Retry once with random suffix if slug collides on auto-generated creation
  if (error && error.code === '23505' && autoSuffixOnConflict) {
    const trimmed = slug.slice(0, 54).replace(/-+$/g, '')
    slug = `${trimmed}-${randomSlugSuffix()}`
    const retry = await attemptInsert(slug)
    data = retry.data
    error = retry.error
  }

  if (error) {
    return {
      ok: false,
      code: error.code,
      error: translateSupabaseError(error),
    }
  }
  return { ok: true, store: dbRowToStoreRecord(data) }
}

export async function saveStoreInDb(storeRecord, userId) {
  if (!supabase || !userId) return { ok: false, error: 'Belum login.' }
  if (!isValidStoreSlug(storeRecord.slug)) {
    return {
      ok: false,
      code: 'invalid_slug',
      error: 'Slug link harus 3–60 karakter (huruf kecil, angka, dan tanda hubung -).',
    }
  }

  const patch = storeRecordToDbPatch(storeRecord)
  const { data, error } = await supabase
    .from('stores')
    .update(patch)
    .eq('id', storeRecord.id)
    .eq('owner_id', userId)
    .select(OWNER_STORE_COLUMNS)
    .single()

  if (error) {
    return {
      ok: false,
      code: error.code,
      error: translateSupabaseError(error),
    }
  }
  return { ok: true, store: dbRowToStoreRecord(data) }
}

export async function deleteStoreInDb(storeId, userId) {
  if (!supabase || !userId) return { ok: false, error: 'Belum login.' }
  const { error } = await supabase
    .from('stores')
    .delete()
    .eq('id', storeId)
    .eq('owner_id', userId)

  if (error) return { ok: false, error: translateSupabaseError(error) }
  return { ok: true }
}

function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',')
  const mimeMatch = header.match(/data:([^;]+);base64/)
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg'
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return { blob: new Blob([bytes], { type: mime }), mime }
}

export async function uploadStoreImage(userId, storeId, file, options = {}) {
  const compressed = await compressImageFile(file, options)
  if (!supabase || !userId || !storeId) {
    return { ...compressed, uploaded: false }
  }

  const { blob, mime } = dataUrlToBlob(compressed.dataUrl)
  const ext = mime === 'image/webp' ? 'webp' : 'jpg'
  const filename = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const path = `${userId}/${storeId}/${filename}`

  const { error } = await supabase.storage
    .from('menu-images')
    .upload(path, blob, {
      contentType: mime,
      cacheControl: '31536000',
      upsert: false,
    })

  if (error) {
    throw new Error(translateSupabaseError(error))
  }

  const { data } = supabase.storage.from('menu-images').getPublicUrl(path)
  return {
    dataUrl: data.publicUrl,
    publicUrl: data.publicUrl,
    width: compressed.width,
    height: compressed.height,
    sizeKB: compressed.sizeKB,
    uploaded: true,
  }
}
