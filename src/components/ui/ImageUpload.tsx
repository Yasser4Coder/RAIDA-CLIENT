import { useState, type ChangeEvent } from 'react'
import { ImagePlus } from 'lucide-react'
import { uploadApi } from '../../lib/catalog'
import { safeImageSrc } from '../../lib/safe'

export default function ImageUpload({
  label,
  value,
  onChange,
  required = false,
  /** CSS aspect ratio, e.g. "4 / 5" for Instagram feed post (1080×1350). */
  aspectRatio,
  hint,
}: {
  label: string
  value?: string | null
  onChange: (url: string) => void
  required?: boolean
  aspectRatio?: string
  hint?: string
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isInstagramPost = aspectRatio === '4 / 5' || aspectRatio === '4/5'

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const result = await uploadApi.image(file)
      onChange(result.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر رفع الصورة')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <p className="block text-[11px] font-semibold text-muted mb-1.5">
        {label}
        {required ? ' *' : ''}
      </p>
      {aspectRatio ? (
        <label className="block cursor-pointer group">
          <div
            className="relative w-full max-w-[220px] overflow-hidden rounded-[16px] border border-dashed border-separator bg-ivory hover:border-rose/40 pressable-soft"
            style={{ aspectRatio }}
          >
            {value ? (
              <img
                src={safeImageSrc(value) || undefined}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-3 text-center">
                <ImagePlus className="w-6 h-6 text-muted" />
                <span className="text-[12px] font-semibold text-navy">
                  {uploading ? 'جاري الرفع...' : 'ارفع صورة الدورة'}
                </span>
              </span>
            )}
            {value && (
              <span className="absolute inset-x-0 bottom-0 bg-navy/70 py-1.5 text-center text-[11px] font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                {uploading ? 'جاري الرفع...' : 'تغيير الصورة'}
              </span>
            )}
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            required={required && !value}
            disabled={uploading}
            onChange={(e) => void handleChange(e)}
          />
          <p className="mt-2 text-[11px] text-muted max-w-[260px]">
            {hint ||
              (isInstagramPost
                ? 'أبعاد منشور إنستغرام: 1080×1350 بكسل (نسبة 4:5) — JPEG أو PNG أو WebP حتى 5MB'
                : 'JPEG أو PNG أو WebP — حتى 5MB')}
          </p>
        </label>
      ) : (
        <label className="flex items-center gap-3 p-3 rounded-[14px] border border-dashed border-separator bg-ivory cursor-pointer hover:border-rose/40 pressable-soft">
          {value ? (
            <img
              src={safeImageSrc(value) || undefined}
              alt=""
              className="w-14 h-14 rounded-[10px] object-cover shrink-0"
            />
          ) : (
            <span className="w-14 h-14 rounded-[10px] bg-white hairline flex items-center justify-center shrink-0">
              <ImagePlus className="w-5 h-5 text-muted" />
            </span>
          )}
          <span className="min-w-0">
            <span className="block text-[13px] font-semibold text-navy">
              {uploading ? 'جاري الرفع...' : value ? 'تغيير الصورة' : 'ارفع صورة'}
            </span>
            <span className="block text-[11px] text-muted mt-0.5">
              {hint || 'JPEG أو PNG أو WebP — حتى 5MB'}
            </span>
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            required={required && !value}
            disabled={uploading}
            onChange={(e) => void handleChange(e)}
          />
        </label>
      )}
      {error && <p className="text-sm text-rose mt-1">{error}</p>}
    </div>
  )
}
