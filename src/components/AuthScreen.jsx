import { useState } from 'react'
import {
  QrCode,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
  Database,
  Sparkles,
  Store,
  Smartphone,
} from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { translateSupabaseError } from '../services/storesApi'

export default function AuthScreen({ isDark, onToggleDark, onNotify }) {
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!supabase) return
    setErrorMsg('')
    setInfoMsg('')

    const cleanEmail = email.trim()
    if (!cleanEmail || !password) {
      setErrorMsg('Email dan kata sandi wajib diisi.')
      return
    }
    if (mode === 'register' && password.length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })
        if (error) {
          setErrorMsg(translateSupabaseError(error))
          return
        }
        onNotify?.('Berhasil masuk! Memuat daftar tokomu...', 'success')
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: fullName.trim(),
            },
          },
        })
        if (error) {
          setErrorMsg(translateSupabaseError(error))
          return
        }
        if (data.session) {
          onNotify?.('Akun berhasil dibuat! Selamat datang di MenuKita QR.', 'success')
        } else {
          setInfoMsg(
            'Akun berhasil didaftarkan! Silakan cek kotak masuk email kamu untuk konfirmasi, lalu kembali ke tab Masuk.'
          )
          setMode('login')
          setPassword('')
        }
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 dark:bg-stone-950 dark:text-stone-100">
      {/* Top minimal bar */}
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm dark:bg-stone-100 dark:text-stone-900">
            <QrCode className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[15px] font-bold tracking-tight">MenuKita</span>
            <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
              QR
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleDark}
          aria-label={isDark ? 'Mode terang' : 'Mode gelap'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-14">
        {/* Left editorial pitch */}
        <section className="space-y-6 lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Platform Menu Digital &amp; Bio-Link UMKM
          </span>

          <h1 className="font-display text-4xl font-bold leading-[1.12] tracking-tight text-stone-900 sm:text-5xl dark:text-stone-50">
            Satu akun untuk semua katalog QR tokomu.
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-stone-600 sm:text-base dark:text-stone-300">
            Daftar gratis, buat toko dan cabangnya, unggah foto produk ke cloud,
            lalu cetak kartu meja dengan <strong>link pendek</strong>{' '}
            (<code className="rounded bg-stone-200/70 px-1.5 py-0.5 font-mono text-xs dark:bg-stone-800">/s/nama-toko</code>)
            yang super cepat di-scan pelanggan.
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            {[
              {
                icon: Store,
                title: 'Multi-Toko Cloud',
                desc: 'Tersinkron di HP & laptop tiap pemilik akun.',
              },
              {
                icon: QrCode,
                title: 'Link QR Pendek',
                desc: 'URL rapi /s/slug, mudah dicetak kecil.',
              },
              {
                icon: Smartphone,
                title: 'Order WhatsApp',
                desc: 'Pelanggan pesan tanpa wajib login.',
              },
            ].map((feat) => {
              const Icon = feat.icon
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-stone-200/80 bg-white/80 p-3.5 dark:border-stone-800 dark:bg-stone-900/60"
                >
                  <Icon className="mb-2 h-4 w-4 text-amber-700 dark:text-amber-400" />
                  <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {feat.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-stone-500 dark:text-stone-400">
                    {feat.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Right: Auth Card or Setup Guide */}
        <section className="lg:col-span-6 lg:pl-8">
          <div className="mx-auto max-w-md overflow-hidden rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xl shadow-stone-900/5 sm:p-7 dark:border-stone-800 dark:bg-stone-900 dark:shadow-black/40">
            {!isSupabaseConfigured ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                    <Database className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
                      Hubungkan Supabase Terlebih Dahulu
                    </h2>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      Environment variable belum diisi di proyek ini.
                    </p>
                  </div>
                </div>

                <ol className="space-y-2.5 rounded-2xl border border-stone-200/80 bg-stone-50 p-4 text-xs leading-relaxed text-stone-700 dark:border-stone-800 dark:bg-stone-950/60 dark:text-stone-300">
                  <li>
                    <strong>1.</strong> Buat project gratis di{' '}
                    <span className="font-semibold text-stone-900 dark:text-stone-100">
                      supabase.com
                    </span>
                    .
                  </li>
                  <li>
                    <strong>2.</strong> Buka <strong>SQL Editor</strong>, lalu jalankan isi file{' '}
                    <code className="rounded bg-stone-200 px-1 py-0.5 font-mono text-[11px] dark:bg-stone-800">
                      supabase/schema.sql
                    </code>
                    .
                  </li>
                  <li>
                    <strong>3.</strong> Salin <code className="rounded bg-stone-200 px-1 py-0.5 font-mono text-[11px] dark:bg-stone-800">.env.example</code> menjadi <code className="rounded bg-stone-200 px-1 py-0.5 font-mono text-[11px] dark:bg-stone-800">.env</code> lalu isi:
                    <pre className="mt-2 overflow-x-auto rounded-xl bg-stone-900 p-2.5 font-mono text-[11px] text-stone-100">
{`VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...`}
                    </pre>
                  </li>
                  <li>
                    <strong>4.</strong> Restart <code className="rounded bg-stone-200 px-1 py-0.5 font-mono text-[11px] dark:bg-stone-800">npm run dev</code> (atau tambahkan env yang sama di Vercel).
                  </li>
                </ol>
              </div>
            ) : (
              <>
                {/* Mode tabs */}
                <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-stone-100 p-1 dark:bg-stone-800">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login')
                      setErrorMsg('')
                    }}
                    className={`rounded-xl py-2 text-sm font-semibold transition ${
                      mode === 'login'
                        ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-900 dark:text-stone-50'
                        : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
                    }`}
                  >
                    Masuk
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register')
                      setErrorMsg('')
                      setInfoMsg('')
                    }}
                    className={`rounded-xl py-2 text-sm font-semibold transition ${
                      mode === 'register'
                        ? 'bg-white text-stone-900 shadow-xs dark:bg-stone-900 dark:text-stone-50'
                        : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
                    }`}
                  >
                    Daftar Akun
                  </button>
                </div>

                <h2 className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
                  {mode === 'login' ? 'Selamat datang kembali' : 'Buat akun UMKM baru'}
                </h2>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {mode === 'login'
                    ? 'Masuk untuk mengelola katalog menu & QR Code tokomu.'
                    : 'Daftar dalam hitungan detik dan mulai buat menu digital pertamamu.'}
                </p>

                {errorMsg && (
                  <div className="mt-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-200">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {infoMsg && (
                  <div className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{infoMsg}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-name"
                        className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
                      >
                        Nama Lengkap
                      </label>
                      <div className="relative">
                        <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                        <input
                          id="auth-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Mis. Budi Santoso"
                          className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pl-9 pr-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
                    >
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="kamu@email.com"
                        className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pl-9 pr-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-password"
                      className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
                    >
                      Kata Sandi
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        required
                        minLength={mode === 'register' ? 6 : undefined}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={mode === 'register' ? 'Minimal 6 karakter' : '••••••••'}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-2.5 pl-9 pr-10 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-stone-900/10 dark:border-stone-700 dark:bg-stone-800/60 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus:border-stone-500 dark:focus:bg-stone-800 dark:focus:ring-stone-100/10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-stone-900 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-stone-800 disabled:opacity-60 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white"
                  >
                    {submitting
                      ? 'Memproses...'
                      : mode === 'login'
                        ? 'Masuk ke Dashboard'
                        : 'Daftar & Mulai Buat Toko'}
                  </button>
                </form>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
