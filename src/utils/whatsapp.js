import { formatRupiah, normalizeIndonesianPhone } from './format.js'

export function buildOrderMessage({
  storeName,
  cartEntries,
  customerName = '',
  tableNumber = '',
  notes = '',
}) {
  const lines = []
  lines.push(`Halo *${storeName || 'Kak'}*, saya mau pesan:`)
  lines.push('')

  let total = 0
  let totalQty = 0
  cartEntries.forEach((entry, idx) => {
    const subtotal = entry.item.price * entry.qty
    total += subtotal
    totalQty += entry.qty
    lines.push(
      `${idx + 1}. *${entry.item.name}* x${entry.qty} — ${formatRupiah(subtotal)}`
    )
  })

  lines.push('')
  lines.push(`*Total (${totalQty} item): ${formatRupiah(total)}*`)

  const details = []
  if (customerName.trim()) details.push(`Nama: ${customerName.trim()}`)
  if (tableNumber.trim()) details.push(`Meja: ${tableNumber.trim()}`)
  if (notes.trim()) details.push(`Catatan: ${notes.trim()}`)

  if (details.length > 0) {
    lines.push('')
    lines.push(...details)
  }

  lines.push('')
  lines.push('Terima kasih!')
  return lines.join('\n')
}

export function buildWhatsAppUrl({ phone, message }) {
  const normalized = normalizeIndonesianPhone(phone)
  if (!normalized) return ''
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}
