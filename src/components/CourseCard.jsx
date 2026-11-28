import { Link } from 'react-router-dom'
import { Bookmark, PlayCircle, UsersRound } from 'lucide-react'
import Avatar from './Avatar'
import { mediaUrl } from '../lib/media'
import { categoryStyle } from '../lib/constants'

export function CategoryTag({ category }) {
  const c = categoryStyle(category)
  return (
    <span className="inline-flex h-6 items-center rounded-md px-2 text-xs font-medium" style={{ background: c.tint, color: c.text }}>
      {category}
    </span>
  )
}

export function Price({ price, className = '' }) {
  return <span className={`font-medium tabular-nums ${className}`}>{price ? `$${price}` : 'Free'}</span>
}

// Cover photo with a category-coloured fallback when a course has no image.
export function CourseCover({ course, className = '' }) {
  const src = mediaUrl(course.thumbnail)
  const c = categoryStyle(course.category)
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: c.cover }}>
      {src ? (
        <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="absolute bottom-3 left-4 font-display text-3xl text-white/90">{course.title?.[0]}</span>
      )}
    </div>
  )
}

function CourseCard({ course, saved, onToggleSave }) {
  const teacher = course.teacherId || {}
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-surface-dim bg-surface-container-lowest transition-shadow hover:shadow-[var(--shadow-card-md)]">
      <CourseCover course={course} className="aspect-[16/10]" />
      {onToggleSave && (
        <button
          type="button"
          onClick={() => onToggleSave(course._id, saved)}
          aria-label={saved ? 'Remove from saved' : 'Save course'}
          aria-pressed={saved}
          className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-on-surface transition-colors hover:bg-white"
        >
          <Bookmark size={16} strokeWidth={1.5} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      )}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <CategoryTag category={course.category} />
          <Price price={course.price} className="text-on-surface" />
        </div>
        <h3 className="mt-3 line-clamp-2 text-[15px] leading-[1.35] font-medium text-on-surface">
          <Link to={`/courses/${course._id}`} className="after:absolute after:inset-0">
            {course.title}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs text-on-surface-variant">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar src={teacher.avatar} name={teacher.name} size={22} />
            <span className="truncate">{teacher.name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-3 font-mono tabular-nums">
            {course.lessonCount != null && (
              <span className="flex items-center gap-1">
                <PlayCircle size={13} strokeWidth={1.5} aria-hidden="true" />
                {course.lessonCount}
              </span>
            )}
            {course.enrollmentCount != null && (
              <span className="flex items-center gap-1">
                <UsersRound size={13} strokeWidth={1.5} aria-hidden="true" />
                {course.enrollmentCount}
              </span>
            )}
          </span>
        </div>
      </div>
    </article>
  )
}

export default CourseCard
