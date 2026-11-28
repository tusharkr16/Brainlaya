import { useState } from 'react'
import { ChevronDown, ImagePlus } from 'lucide-react'
import { CATEGORIES } from '../lib/constants'
import { api } from '../lib/api'
import { mediaUrl } from '../lib/media'
import { useAuthStore } from '../store/authStore'
import { ListFieldEditor, inputClass, selectClass, labelClass } from './ListFieldEditor'
import CourseCard from './CourseCard'

// Shared by "create course" and the teacher's course edit tab. Owns the
// cover upload (multer route) so both callers get it for free.
function CourseForm({ initial, submitLabel, onSubmit, submitting, error, onCancel, freeToggle = true }) {
  const user = useAuthStore((s) => s.user)
  const [form, setForm] = useState({
    title: initial?.title || '',
    category: initial?.category || '',
    description: initial?.description || '',
    price: initial?.price ?? '',
    thumbnail: initial?.thumbnail || null,
    outcomes: initial?.outcomes?.length ? initial.outcomes : [''],
    requirements: initial?.requirements?.length ? initial.requirements : [''],
  })
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [isFree, setIsFree] = useState(initial ? !initial.price : false)

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleThumbnail = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadError('')
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await api.upload('/uploads', fd)
      setForm((f) => ({ ...f, thumbnail: res.data.url }))
    } catch (err) {
      setUploadError(err.message || 'Upload failed. Try a smaller image')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      price: isFree ? null : Number(form.price) || 0,
      thumbnail: form.thumbnail || null,
      outcomes: form.outcomes.map((o) => o.trim()).filter(Boolean),
      requirements: form.requirements.map((r) => r.trim()).filter(Boolean),
    })
  }

  const preview = {
    _id: 'preview',
    title: form.title || 'Your course title',
    category: form.category || 'Other',
    price: isFree ? 0 : Number(form.price) || 0,
    thumbnail: form.thumbnail,
    teacherId: { name: user?.name, avatar: user?.avatar },
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-[minmax(0,1fr)_300px] gap-6 max-lg:grid-cols-1">
      <div className="overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest">
        <div className="space-y-6 p-6 sm:p-8">
          {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-error">{error}</p>}

          <div className="space-y-1.5">
            <label className={labelClass} htmlFor="title">Title</label>
            <input id="title" type="text" required minLength={3} placeholder="e.g. Advanced calculus for class 12" value={form.title} onChange={update('title')} className={inputClass} />
          </div>

          <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
            <div className="space-y-1.5">
              <label className={labelClass} htmlFor="category">Category</label>
              <div className="relative">
                <select id="category" required value={form.category} onChange={update('category')} className={selectClass}>
                  <option value="" disabled>Choose a category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown size={16} strokeWidth={1.5} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-on-surface-variant" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className={labelClass} htmlFor="price">Price in USD</label>
              <div className="flex items-center gap-3">
                <input
                  id="price"
                  type="number"
                  min="0"
                  disabled={isFree}
                  required={!isFree}
                  placeholder="e.g. 49"
                  value={isFree ? '' : form.price}
                  onChange={update('price')}
                  className={`${inputClass} disabled:opacity-50`}
                />
                {freeToggle && (
                  <label className="flex shrink-0 items-center gap-2 text-sm text-on-surface-variant">
                    <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} className="accent-primary" />
                    Free
                  </label>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelClass} htmlFor="description">Description</label>
            <textarea
              id="description"
              required
              minLength={10}
              rows={4}
              placeholder="Who is this for, and what will they be able to do afterwards?"
              value={form.description}
              onChange={update('description')}
              className={`${inputClass} resize-none`}
            />
          </div>

          <ListFieldEditor label="What students will learn" placeholder="e.g. Solve integration problems step by step" items={form.outcomes} onChange={(outcomes) => setForm((f) => ({ ...f, outcomes }))} />
          <ListFieldEditor label="Before they start" placeholder="e.g. Comfortable with class 11 algebra" items={form.requirements} onChange={(requirements) => setForm((f) => ({ ...f, requirements }))} />

          <div className="space-y-1.5">
            <span className={labelClass}>Cover image</span>
            {form.thumbnail ? (
              <div className="relative overflow-hidden rounded-lg border border-surface-dim">
                <img src={mediaUrl(form.thumbnail)} alt="" className="h-44 w-full object-cover" />
                <button type="button" onClick={() => setForm((f) => ({ ...f, thumbnail: null }))} className="absolute top-2 right-2 rounded-md bg-black/60 px-2.5 py-1 text-xs text-white">
                  Remove
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-outline/50 bg-surface px-6 py-10 text-center transition-colors hover:bg-surface-container-low">
                <ImagePlus size={22} strokeWidth={1.5} className="text-on-surface-variant" aria-hidden="true" />
                <span className="text-sm font-medium text-on-surface">{uploading ? 'Uploading' : 'Choose an image'}</span>
                <span className="text-xs text-on-surface-variant">PNG, JPG or WEBP up to 50 MB. A 16:10 photo looks best</span>
                <input type="file" accept="image/*" onChange={handleThumbnail} className="hidden" disabled={uploading} />
              </label>
            )}
            {uploadError && <p role="alert" className="text-sm text-error">{uploadError}</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-surface-dim px-6 py-4 sm:px-8">
          {onCancel && (
            <button type="button" onClick={onCancel} className="h-10 rounded-lg border border-surface-dim px-4 text-sm font-medium text-on-surface hover:bg-surface-container-low">
              Cancel
            </button>
          )}
          <button type="submit" disabled={submitting || uploading} className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-60">
            {submitting ? 'Saving' : submitLabel}
          </button>
        </div>
      </div>

      <aside className="self-start max-lg:hidden lg:sticky lg:top-0">
        <p className="mb-3 text-sm text-on-surface-variant">How students will see it</p>
        <div className="pointer-events-none">
          <CourseCard course={preview} />
        </div>
      </aside>
    </form>
  )
}

export default CourseForm
