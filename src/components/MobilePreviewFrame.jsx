import { ExternalLink, Link2, Smartphone } from 'lucide-react'
import CatalogView from './CatalogView'

export default function MobilePreviewFrame({
  profile,
  categories,
  items,
  cart,
  onUpdateQty,
  onClearCart,
  onCopyShareLink,
  onOpenPublicView,
  onNotify,
}) {
  return (
    <div className="flex flex-col items-center">
      {/* Preview Toolbar */}
      <div className="mb-3 flex w-full max-w-[390px] items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400">
          <Smartphone className="h-3.5 w-3.5" />
          Live Preview Mobile
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onCopyShareLink}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-600 transition hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <Link2 className="h-3 w-3" />
            Salin Link
          </button>
          <button
            type="button"
            onClick={onOpenPublicView}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-600 transition hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800"
          >
            <ExternalLink className="h-3 w-3" />
            Layar Penuh
          </button>
        </div>
      </div>

      {/* Realistic Phone Frame */}
      <div className="w-full max-w-[390px] rounded-[44px] border-[10px] border-stone-900 bg-stone-900 shadow-2xl shadow-stone-900/20 dark:border-stone-800 dark:shadow-black/60">
        {/* Top Notch Bar */}
        <div className="relative flex h-7 items-center justify-between rounded-t-[34px] bg-stone-900 px-6 text-[10px] font-semibold text-stone-300 dark:bg-stone-800">
          <span className="tabular-nums">09:41</span>
          <div className="absolute left-1/2 top-1.5 h-3.5 w-20 -translate-x-1/2 rounded-full bg-black" />
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="text-[9px] text-stone-400">5G</span>
          </div>
        </div>

        {/* Inner Viewport */}
        <div className="relative h-[660px] w-full overflow-hidden rounded-b-[34px] bg-stone-50 dark:bg-stone-950">
          <CatalogView
            profile={profile}
            categories={categories}
            items={items}
            cart={cart}
            onUpdateQty={onUpdateQty}
            onClearCart={onClearCart}
            embedded
            onNotify={onNotify}
          />
        </div>
      </div>
    </div>
  )
}
