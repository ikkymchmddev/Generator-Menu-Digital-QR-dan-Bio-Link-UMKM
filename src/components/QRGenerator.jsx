import { useEffect, useState, useMemo } from 'react'
import QRCode from 'qrcode'
import {
  Download,
  Printer,
  Copy,
  Check,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Info,
  ImageDown,
} from 'lucide-react'
import { resolveTheme } from '../data/themes'
import {
  buildShortStoreUrl,
  encodeMenuToShareUrl,
} from '../utils/shareLink'
import {
  getInitials,
  isValidStoreSlug,
  normalizeIndonesianPhone,
  slugifyFilename,
} from '../utils/format'

export default function QRGenerator({
  menuData,
  storeSlug,
  onCopyShareLink,
  onOpenPublicView,
  onNotify,
}) {
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [qrError, setQrError] = useState('')
  const [tableLabel, setTableLabel] = useState('')
  const [ctaText, setCtaText] = useState('Scan untuk Lihat Menu & Pesan')
  const [copied, setCopied] = useState(false)

  const hasShortCloudLink = isValidStoreSlug(storeSlug)
  const shareInfo = useMemo(() => {
    if (hasShortCloudLink) {
      const url = buildShortStoreUrl(storeSlug)
      return {
        isShortLink: true,
        url,
        length: url.length,
        omittedImagesCount: 0,
        health: {
          level: 'good',
          label: 'Link Pendek Cloud (Super Cepat Scan)',
          detail:
            'QR sangat renggang dan mudah di-scan bahkan pada stiker meja berukuran kecil. Semua foto cloud ikut tampil otomatis.',
        },
      }
    }
    return {
      isShortLink: false,
      ...encodeMenuToShareUrl(menuData),
    }
  }, [hasShortCloudLink, storeSlug, menuData])
  const theme = useMemo(
    () => resolveTheme(menuData.profile.theme, menuData.profile.customColor),
    [menuData.profile.theme, menuData.profile.customColor]
  )

  useEffect(() => {
    let active = true
    const errorCorrectionLevel = shareInfo.length > 1400 ? 'L' : 'M'

    QRCode.toDataURL(shareInfo.url, {
      errorCorrectionLevel,
      margin: 2,
      width: 960,
      color: {
        dark: '#1C1917',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url)
          setQrError('')
        }
      })
      .catch(() => {
        if (active) {
          setQrDataUrl('')
          setQrError(
            'Data menu terlalu panjang untuk dikemas menjadi kode QR. Kurangi jumlah item atau persingkat deskripsi.'
          )
        }
      })

    return () => {
      active = false
    }
  }, [shareInfo.url, shareInfo.length])

  function handleCopy() {
    onCopyShareLink()
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  function handleDownloadQrPng() {
    if (!qrDataUrl) return
    const link = document.createElement('a')
    link.href = qrDataUrl
    link.download = `qr-${slugifyFilename(menuData.profile.name)}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()
    onNotify?.('QR Code PNG berhasil diunduh.', 'success')
  }

  async function handleDownloadCardPng() {
    if (!qrDataUrl) return
    try {
      const width = 900
      const height = 1240
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')

      // Background
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, width, height)

      // Top accent bar
      ctx.fillStyle = theme.primary
      ctx.fillRect(0, 0, width, 26)

      // Soft border frame
      ctx.strokeStyle = '#E7E5E4'
      ctx.lineWidth = 4
      ctx.strokeRect(36, 56, width - 72, height - 96)

      // Initials circle badge
      ctx.fillStyle = theme.primary
      ctx.beginPath()
      ctx.arc(width / 2, 162, 54, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = theme.onPrimary
      ctx.font = 'bold 42px Georgia, serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(getInitials(menuData.profile.name), width / 2, 164)

      // Store name
      ctx.fillStyle = '#1C1917'
      ctx.font = 'bold 50px Georgia, serif'
      const storeName = (menuData.profile.name || 'Nama Usaha').slice(0, 32)
      ctx.fillText(storeName, width / 2, 268)

      // Tagline
      ctx.fillStyle = '#57534E'
      ctx.font = '24px "Plus Jakarta Sans", system-ui, sans-serif'
      const tagline = (menuData.profile.tagline || '').slice(0, 62)
      if (tagline) ctx.fillText(tagline, width / 2, 322)

      // Table pill if set
      let qrTopY = 385
      if (tableLabel.trim()) {
        ctx.fillStyle = theme.soft
        const pillW = 240
        const pillH = 52
        const px = width / 2 - pillW / 2
        const py = 356
        ctx.beginPath()
        ctx.roundRect(px, py, pillW, pillH, 26)
        ctx.fill()
        ctx.strokeStyle = theme.primary
        ctx.lineWidth = 2
        ctx.stroke()
        ctx.fillStyle = theme.primary
        ctx.font = 'bold 26px "Plus Jakarta Sans", system-ui, sans-serif'
        ctx.fillText(tableLabel.trim().toUpperCase(), width / 2, py + pillH / 2 + 1)
        qrTopY = 434
      }

      // Draw QR box
      const qrImg = new Image()
      await new Promise((resolve, reject) => {
        qrImg.onload = resolve
        qrImg.onerror = reject
        qrImg.src = qrDataUrl
      })
      const qrBox = 470
      const qrX = width / 2 - qrBox / 2
      ctx.strokeStyle = '#E7E5E4'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.roundRect(qrX - 24, qrTopY - 24, qrBox + 48, qrBox + 48, 28)
      ctx.stroke()
      ctx.drawImage(qrImg, qrX, qrTopY, qrBox, qrBox)

      // CTA text
      const ctaY = qrTopY + qrBox + 92
      ctx.fillStyle = '#1C1917'
      ctx.font = 'bold 34px "Plus Jakarta Sans", system-ui, sans-serif'
      ctx.fillText((ctaText || 'Scan untuk Lihat Menu & Pesan').slice(0, 42), width / 2, ctaY)

      ctx.fillStyle = '#78716C'
      ctx.font = '22px "Plus Jakarta Sans", system-ui, sans-serif'
      ctx.fillText('Arahkan kamera HP ke kode QR di atas', width / 2, ctaY + 46)

      // Bottom footer meta
      const footerParts = []
      if (menuData.profile.hours) footerParts.push(`Buka ${menuData.profile.hours}`)
      const wa = normalizeIndonesianPhone(menuData.profile.whatsapp)
      if (wa) footerParts.push(`WA +${wa}`)
      if (footerParts.length > 0) {
        ctx.fillStyle = '#57534E'
        ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif'
        ctx.fillText(footerParts.join('  •  '), width / 2, height - 92)
      }

      // Bottom accent stripe
      ctx.fillStyle = theme.primary
      ctx.fillRect(0, height - 18, width, 18)

      const url = canvas.toDataURL('image/png')
      const a = document.createElement('a')
      a.href = url
      a.download = `kartu-meja-${slugifyFilename(menuData.profile.name)}.png`
      document.body.appendChild(a)
      a.click()
      a.remove()
      onNotify?.('Kartu Meja PNG berhasil diunduh.', 'success')
    } catch {
      onNotify?.('Gagal membuat gambar kartu meja.', 'error')
    }
  }

  function handlePrint() {
    window.print()
  }

  const healthStyle =
    shareInfo.health.level === 'good'
      ? {
          icon: CheckCircle2,
          bg: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200',
        }
      : shareInfo.health.level === 'medium'
        ? {
            icon: Info,
            bg: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-200',
          }
        : {
            icon: AlertTriangle,
            bg: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200',
          }

  const HealthIcon = healthStyle.icon
  const waDisplay = normalizeIndonesianPhone(menuData.profile.whatsapp)

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left: QR Controls & Share Link (hidden on print) */}
      <div className="no-print space-y-5 lg:col-span-5">
        <div className="rounded-3xl border border-stone-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-stone-800 dark:bg-stone-900">
          <h2 className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-50">
            QR Code &amp; Kartu Meja
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
            {shareInfo.isShortLink ? (
              <>
                QR mengarah ke link pendek permanen tokomu yang tersimpan di cloud Supabase.
                Setiap perubahan menu langsung tampil tanpa perlu mencetak ulang QR!
              </>
            ) : (
              <>
                Seluruh data menu dikompresi otomatis ke dalam tautan QR menggunakan{' '}
                <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[11px] dark:bg-stone-800">
                  lz-string
                </code>
                —pelanggan bisa langsung membuka katalog tanpa database atau backend.
              </>
            )}
          </p>

          {/* Readability indicator */}
          <div className={`mt-4 flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs ${healthStyle.bg}`}>
            <HealthIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-bold">
                {shareInfo.health.label}{' '}
                <span className="font-normal opacity-80 tabular-nums">
                  ({shareInfo.length} karakter)
                </span>
              </p>
              <p className="mt-0.5 leading-snug opacity-90">{shareInfo.health.detail}</p>
            </div>
          </div>

          {shareInfo.omittedImagesCount > 0 && (
            <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p className="leading-snug">
                {shareInfo.omittedImagesCount} foto upload lokal dilewati dari tautan QR agar kode
                tetap ringan dan cepat di-scan. Gunakan link URL foto jika ingin foto tampil di HP pelanggan.
              </p>
            </div>
          )}

          {/* Customizations */}
          <div className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="card-cta"
                className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
              >
                Teks Ajakan di Kartu Meja
              </label>
              <input
                id="card-cta"
                type="text"
                maxLength={48}
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                placeholder="Scan untuk Lihat Menu & Pesan"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10"
              />
            </div>

            <div>
              <label
                htmlFor="card-table"
                className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
              >
                Label Meja (Opsional)
              </label>
              <input
                id="card-table"
                type="text"
                maxLength={18}
                value={tableLabel}
                onChange={(e) => setTableLabel(e.target.value)}
                placeholder="Contoh: Meja 01 atau Kasir"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10"
              />
            </div>
          </div>

          {/* Share URL */}
          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300">
              Link Katalog Publik
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={shareInfo.url}
                className="flex-1 truncate rounded-xl border border-stone-200 bg-stone-100/80 px-3 py-2 font-mono text-[11px] text-stone-600 focus:outline-none dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Disalin' : 'Salin'}
              </button>
            </div>
            <button
              type="button"
              onClick={onOpenPublicView}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-stone-900 hover:underline dark:text-stone-400 dark:hover:text-stone-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Uji buka katalog di layar penuh
            </button>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={!qrDataUrl}
              onClick={handleDownloadQrPng}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
            >
              <Download className="h-4 w-4" />
              Download QR (PNG)
            </button>
            <button
              type="button"
              disabled={!qrDataUrl}
              onClick={handleDownloadCardPng}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
            >
              <ImageDown className="h-4 w-4" />
              Download Kartu
            </button>
            <button
              type="button"
              disabled={!qrDataUrl}
              onClick={handlePrint}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-stone-800 disabled:opacity-50 sm:col-span-2 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
            >
              <Printer className="h-4 w-4" />
              Cetak Kartu Meja
            </button>
          </div>
        </div>
      </div>

      {/* Right: Printable Table Tent Card Preview */}
      <div className="print-only-container flex flex-col items-center lg:col-span-7">
        <p className="no-print mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400 dark:text-stone-500">
          Preview Kartu Meja Siap Cetak
        </p>

        <div className="print-card-zone relative w-full max-w-[390px] overflow-hidden rounded-[28px] border border-stone-200 bg-white text-stone-900 shadow-xl shadow-stone-900/10">
          {/* Accent top bar */}
          <div className="h-3 w-full" style={{ backgroundColor: theme.primary }} />

          <div className="flex flex-col items-center px-7 pb-7 pt-8 text-center">
            {/* Avatar / Initials */}
            <div
              className="mb-3.5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl text-xl font-bold shadow-sm"
              style={{
                backgroundColor: theme.primary,
                color: theme.onPrimary,
              }}
            >
              {menuData.profile.logo ? (
                <img
                  src={menuData.profile.logo}
                  alt={menuData.profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display">{getInitials(menuData.profile.name)}</span>
              )}
            </div>

            <h3 className="font-display text-2xl font-bold leading-tight text-stone-900">
              {menuData.profile.name || 'Nama Usaha'}
            </h3>

            {menuData.profile.tagline && (
              <p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-stone-500">
                {menuData.profile.tagline}
              </p>
            )}

            {tableLabel.trim() && (
              <span
                className="mt-3.5 inline-flex items-center rounded-full border px-4 py-1 text-xs font-extrabold uppercase tracking-widest"
                style={{
                  borderColor: theme.primary,
                  color: theme.primary,
                  backgroundColor: theme.soft,
                }}
              >
                {tableLabel.trim()}
              </span>
            )}

            {/* Centered QR Frame */}
            <div className="my-6 rounded-3xl border border-stone-200 bg-white p-4 shadow-xs">
              {qrError ? (
                <div className="flex h-52 w-52 flex-col items-center justify-center gap-2 p-4 text-center text-xs text-rose-600">
                  <AlertTriangle className="h-7 w-7" />
                  <p>{qrError}</p>
                </div>
              ) : qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR Code Menu ${menuData.profile.name}`}
                  className="h-52 w-52 object-contain sm:h-56 sm:w-56"
                />
              ) : (
                <div className="flex h-52 w-52 items-center justify-center rounded-2xl bg-stone-100 text-xs text-stone-400">
                  Membuat QR...
                </div>
              )}
            </div>

            {/* CTA */}
            <p className="text-base font-extrabold tracking-tight text-stone-900">
              {ctaText || 'Scan untuk Lihat Menu & Pesan'}
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Arahkan kamera HP ke kode QR di atas
            </p>

            {/* Footer info */}
            {(menuData.profile.hours || waDisplay) && (
              <div className="mt-6 flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-stone-100 pt-4 text-[11px] font-medium text-stone-500">
                {menuData.profile.hours && <span>Buka {menuData.profile.hours}</span>}
                {menuData.profile.hours && waDisplay && <span className="text-stone-300">•</span>}
                {waDisplay && <span>WA +{waDisplay}</span>}
              </div>
            )}
          </div>

          <div className="h-2 w-full" style={{ backgroundColor: theme.primary }} />
        </div>

        <p className="no-print mt-3 max-w-sm text-center text-[11px] text-stone-500 dark:text-stone-400">
          Tips: Saat mencetak, aktifkan opsi <strong>Background graphics</strong> di dialog print browser agar warna tema aksen tetap tercetak tajam.
        </p>
      </div>
    </div>
  )
}
