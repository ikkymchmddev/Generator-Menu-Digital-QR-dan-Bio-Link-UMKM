export const ACCENT_THEMES = [
  {
    id: 'terracotta',
    name: 'Terrakota Kopi',
    primary: '#C2410C',
    hover: '#9A3412',
    soft: '#FFF7ED',
    softDark: 'rgba(194, 65, 12, 0.18)',
    border: '#FDBA74',
    onPrimary: '#FFFFFF',
  },
  {
    id: 'emerald',
    name: 'Matcha Hutan',
    primary: '#047857',
    hover: '#065F46',
    soft: '#ECFDF5',
    softDark: 'rgba(4, 120, 87, 0.2)',
    border: '#6EE7B7',
    onPrimary: '#FFFFFF',
  },
  {
    id: 'amber',
    name: 'Karamel Panggang',
    primary: '#B45309',
    hover: '#92400E',
    soft: '#FFFBEB',
    softDark: 'rgba(180, 83, 9, 0.2)',
    border: '#FCD34D',
    onPrimary: '#FFFFFF',
  },
  {
    id: 'rose',
    name: 'Beri Senja',
    primary: '#BE123C',
    hover: '#9F1239',
    soft: '#FFF1F2',
    softDark: 'rgba(190, 18, 60, 0.2)',
    border: '#FDA4AF',
    onPrimary: '#FFFFFF',
  },
  {
    id: 'ocean',
    name: 'Biru Pesisir',
    primary: '#0369A1',
    hover: '#075985',
    soft: '#F0F9FF',
    softDark: 'rgba(3, 105, 161, 0.2)',
    border: '#7DD3FC',
    onPrimary: '#FFFFFF',
  },
  {
    id: 'obsidian',
    name: 'Arang Klasik',
    primary: '#292524',
    hover: '#1C1917',
    soft: '#F5F5F4',
    softDark: 'rgba(168, 162, 158, 0.2)',
    border: '#D6D3D1',
    onPrimary: '#FFFFFF',
  },
]

function hexToRgb(hex) {
  const clean = (hex || '').replace('#', '')
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return { r: 194, g: 65, b: 12 }
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  }
}

function darkenHex(hex, amount = 0.16) {
  const { r, g, b } = hexToRgb(hex)
  const d = (v) => Math.max(0, Math.round(v * (1 - amount)))
  const toHex = (v) => v.toString(16).padStart(2, '0')
  return `#${toHex(d(r))}${toHex(d(g))}${toHex(d(b))}`
}

function getReadableOnColor(hex) {
  const { r, g, b } = hexToRgb(hex)
  // Relative luminance heuristic
  const yiq = (r * 299 + g * 587 + b * 114) / 1000
  return yiq >= 165 ? '#1C1917' : '#FFFFFF'
}

export function resolveTheme(themeId, customHex) {
  if (themeId === 'custom' && /^#[0-9a-fA-F]{6}$/.test(customHex || '')) {
    const { r, g, b } = hexToRgb(customHex)
    return {
      id: 'custom',
      name: 'Kustom',
      primary: customHex,
      hover: darkenHex(customHex, 0.15),
      soft: `rgba(${r}, ${g}, ${b}, 0.1)`,
      softDark: `rgba(${r}, ${g}, ${b}, 0.22)`,
      border: `rgba(${r}, ${g}, ${b}, 0.35)`,
      onPrimary: getReadableOnColor(customHex),
    }
  }
  return ACCENT_THEMES.find((t) => t.id === themeId) || ACCENT_THEMES[0]
}

export function getThemeCssVars(themeId, customHex) {
  const theme = resolveTheme(themeId, customHex)
  return {
    '--accent': theme.primary,
    '--accent-hover': theme.hover,
    '--accent-soft': theme.soft,
    '--accent-soft-dark': theme.softDark,
    '--accent-border': theme.border,
    '--accent-on': theme.onPrimary,
  }
}
