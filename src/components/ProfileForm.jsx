import { useRef, useState } from 'react'
import {
  Check,
  Clock,
  ImagePlus,
  MapPin,
  Phone,
  Palette,
  Trash2,
  Info,
  Link2,
} from 'lucide-react'
import { InstagramIcon, TikTokIcon } from './SocialIcons'
import { ACCENT_THEMES, resolveTheme } from '../data/themes'
import {
  getInitials,
  isValidIndonesianPhone,
  isValidStoreSlug,
  normalizeIndonesianPhone,
  slugifyStoreSlug,
} from '../utils/format'
import { uploadStoreImage } from '../services/storesApi'

export default function ProfileForm({
  profile,
  storeSlug,
  onSlugChange,
  userId,
  storeId,
  onChange,
  onNotify,
}) {
  const fileInputRef = useRef(null)
  const [uploadingLogo, setUploadingLogo] = useState(false)

  const update = (field, value) => {
    onChange({ ...profile, [field]: value })
  }

  const normalizedWa = normalizeIndonesianPhone(profile.whatsapp)
  const waValid = isValidIndonesianPhone(profile.whatsapp)
  const slugValid = isValidStoreSlug(storeSlug)
  const activeTheme = resolveTheme(profile.theme, profile.customColor)
  const isInlineLogo = profile.logo?.startsWith('data:image/')
  const shortHost =
    typeof window !== 'undefined' ? window.location.host : 'menukita.vercel.app'

  async function handleLogoUpload(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingLogo(true)
    try {
      const result = await uploadStoreImage(userId, storeId, file, {
        maxSize: 240,
        quality: 0.78,
      })
      update('logo', result.dataUrl)
      onNotify?.(
        result.uploaded
          ? `Logo berhasil diunggah ke cloud (${result.sizeKB} KB).`
          : `Logo dikompresi (${result.sizeKB} KB) dan dipasang.`,
        'success'
      )
    } catch (err) {
      onNotify?.(err.message || 'Gagal memproses logo.', 'error')
    } finally {
      setUploadingLogo(false)
    }
  }

  const inputClass =
    'w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700/80 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10'

  const labelClass =
    'mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300'

  return (
    <div className="space-y-6">
      {/* Logo + Name */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 sm:flex-row sm:items-center dark:border-stone-800 dark:bg-stone-900/60">
        <div
          className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-lg font-bold shadow-sm"
          style={{
            backgroundColor: activeTheme.primary,
            color: activeTheme.onPrimary,
          }}
        >
          {profile.logo ? (
            <img
              src={profile.logo}
              alt="Logo usaha"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-display">{getInitials(profile.name)}</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Logo / Inisial Toko
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              Kosongkan untuk memakai inisial otomatis ({getInitials(profile.name)}).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingLogo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 disabled:opacity-60 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              {uploadingLogo ? 'Mengompres...' : 'Upload Logo'}
            </button>
            {profile.logo && (
              <button
                type="button"
                onClick={() => update('logo', '')}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            )}
          </div>
          {isInlineLogo && (
            <p className="flex items-start gap-1 text-[11px] text-amber-700 dark:text-amber-300">
              <Info className="mt-0.5 h-3 w-3 shrink-0" />
              Logo upload tampil di perangkat ini; untuk tampil di QR scan pelanggan, pakai URL gambar di bawah.
            </p>
          )}
        </div>
      </div>

      {/* Store Identity */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="profile-name">
            Nama Toko / Usaha <span className="text-rose-500">*</span>
          </label>
          <input
            id="profile-name"
            type="text"
            value={profile.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="Contoh: Kopi Senja Nusantara"
            className={inputClass}
          />
        </div>

        {onSlugChange && (
          <div className="sm:col-span-2">
            <label className={labelClass} htmlFor="profile-slug">
              <Link2 className="h-3.5 w-3.5 text-stone-400" />
              Slug Link Pendek QR <span className="text-rose-500">*</span>
            </label>
            <div className="flex overflow-hidden rounded-xl border border-stone-200 bg-stone-50/70 focus-within:border-stone-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-stone-900/10 dark:border-stone-700/80 dark:bg-stone-800/60 dark:focus-within:border-stone-500 dark:focus-within:bg-stone-800">
              <span className="flex shrink-0 items-center border-r border-stone-200 bg-stone-100/80 px-3 font-mono text-xs text-stone-500 dark:border-stone-700 dark:bg-stone-900/60 dark:text-stone-400">
                {shortHost}/s/
              </span>
              <input
                id="profile-slug"
                type="text"
                value={storeSlug || ''}
                onChange={(e) =>
                  onSlugChange(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]/g, '-')
                      .replace(/-+/g, '-')
                  )
                }
                onBlur={() => onSlugChange(slugifyStoreSlug(storeSlug || profile.name))}
                placeholder="kopi-senja-nusantara"
                className="w-full bg-transparent px-3 py-2.5 font-mono text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none sm:text-sm dark:text-stone-100"
              />
            </div>
            <p
              className={`mt-1 text-[11px] ${
                slugValid
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {slugValid
                ? `Link QR publik aktif: ${shortHost}/s/${storeSlug}`
                : 'Gunakan 3–60 karakter (huruf kecil, angka, dan tanda hubung -).'}
            </p>
          </div>
        )}

        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="profile-tagline">
            Tagline / Deskripsi Singkat
          </label>
          <textarea
            id="profile-tagline"
            rows={2}
            maxLength={140}
            value={profile.tagline}
            onChange={(e) => update('tagline', e.target.value)}
            placeholder="Contoh: Racikan kopi lokal & kudapan rumahan setiap hari."
            className={`${inputClass} resize-none`}
          />
          <p className="mt-1 text-right text-[11px] text-stone-400">
            {(profile.tagline || '').length}/140
          </p>
        </div>

        <div>
          <label className={labelClass} htmlFor="profile-wa">
            <Phone className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Nomor WhatsApp <span className="text-rose-500">*</span>
          </label>
          <input
            id="profile-wa"
            type="tel"
            inputMode="numeric"
            value={profile.whatsapp}
            onChange={(e) => update('whatsapp', e.target.value)}
            onBlur={() => {
              if (profile.whatsapp && normalizedWa) {
                update('whatsapp', normalizedWa)
              }
            }}
            placeholder="6281234567890"
            className={inputClass}
          />
          <p
            className={`mt-1 text-[11px] ${
              waValid
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {waValid
              ? `Siap dipakai: wa.me/${normalizedWa}`
              : 'Gunakan format 628... (otomatis dikonversi dari 08...).'}
          </p>
        </div>

        <div>
          <label className={labelClass} htmlFor="profile-hours">
            <Clock className="h-3.5 w-3.5 text-stone-400" />
            Jam Buka
          </label>
          <input
            id="profile-hours"
            type="text"
            value={profile.hours}
            onChange={(e) => update('hours', e.target.value)}
            placeholder="08.00 – 22.00 WIB"
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="profile-address">
            <MapPin className="h-3.5 w-3.5 text-stone-400" />
            Alamat Singkat
          </label>
          <input
            id="profile-address"
            type="text"
            value={profile.address}
            onChange={(e) => update('address', e.target.value)}
            placeholder="Jl. Braga No. 48, Bandung"
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="profile-maps">
            Link Google Maps (Opsional)
          </label>
          <input
            id="profile-maps"
            type="url"
            value={profile.mapsUrl}
            onChange={(e) => update('mapsUrl', e.target.value)}
            placeholder="https://maps.google.com/?q=..."
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="profile-ig">
            <InstagramIcon className="h-3.5 w-3.5 text-stone-400" />
            Instagram (Opsional)
          </label>
          <input
            id="profile-ig"
            type="text"
            value={profile.instagram}
            onChange={(e) => update('instagram', e.target.value)}
            placeholder="@kopisenja atau https://..."
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass} htmlFor="profile-tt">
            <TikTokIcon className="h-3.5 w-3.5 text-stone-400" />
            TikTok (Opsional)
          </label>
          <input
            id="profile-tt"
            type="text"
            value={profile.tiktok}
            onChange={(e) => update('tiktok', e.target.value)}
            placeholder="@kopisenja atau https://..."
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="profile-logo-url">
            URL Logo Publik (Opsional)
          </label>
          <input
            id="profile-logo-url"
            type="url"
            value={isInlineLogo ? '' : profile.logo}
            onChange={(e) => update('logo', e.target.value)}
            placeholder="https://contoh.com/logo-toko.png"
            className={inputClass}
          />
        </div>
      </div>

      {/* Accent Theme Picker */}
      <div className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 dark:border-stone-800 dark:bg-stone-900/60">
        <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300">
          <Palette className="h-3.5 w-3.5" />
          Tema Warna Aksen Katalog &amp; Kartu Meja
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ACCENT_THEMES.map((theme) => {
            const selected = profile.theme === theme.id
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => update('theme', theme.id)}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition ${
                  selected
                    ? 'border-stone-900 bg-white shadow-sm dark:border-stone-200 dark:bg-stone-800'
                    : 'border-stone-200 bg-white/70 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-stone-700'
                }`}
              >
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full shadow-inner"
                  style={{ backgroundColor: theme.primary, color: theme.onPrimary }}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                </span>
                <span className="truncate text-xs font-semibold text-stone-800 dark:text-stone-200">
                  {theme.name}
                </span>
              </button>
            )
          })}
        </div>

        {/* Custom color option */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200/70 pt-3 dark:border-stone-800">
          <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
            Atau pilih warna brand kustom:
          </span>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
            <input
              type="color"
              value={profile.customColor || '#C2410C'}
              onChange={(e) =>
                onChange({
                  ...profile,
                  theme: 'custom',
                  customColor: e.target.value,
                })
              }
              className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
            />
            <span className="font-mono uppercase">
              {profile.theme === 'custom'
                ? profile.customColor
                : activeTheme.primary}
            </span>
          </label>
        </div>
      </div>
    </div>
  )
}
