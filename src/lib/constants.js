export const CATEGORIES = ['Technology', 'Science', 'Design', 'Mathematics', 'Business', 'Marketing', 'Arts', 'Other']

export const STATUS_BADGE = {
  draft: { label: 'Draft', className: 'bg-surface-container-high text-on-surface-variant' },
  pending_approval: { label: 'Pending review', className: 'bg-amber-100 text-amber-700' },
  approved: { label: 'Approved', className: 'bg-brand-green/15 text-brand-green' },
  rejected: { label: 'Rejected', className: 'bg-red-100 text-red-700' },
  archived: { label: 'Archived', className: 'bg-surface-container-high text-on-surface-variant' },
}

// Each category gets its own hue so course lists read at a glance.
export const CATEGORY_STYLE = {
  Technology: { cover: '#1e3a8a', tint: '#dbe4fb', text: '#1e3a8a' },
  Science: { cover: '#065f46', tint: '#d5efe3', text: '#065f46' },
  Design: { cover: '#9d174d', tint: '#f9dceb', text: '#9d174d' },
  Mathematics: { cover: '#5b21b6', tint: '#e6dcfb', text: '#5b21b6' },
  Business: { cover: '#92400e', tint: '#f8e5c8', text: '#92400e' },
  Marketing: { cover: '#c2410c', tint: '#fde1d2', text: '#c2410c' },
  Arts: { cover: '#0e7490', tint: '#d3eef4', text: '#0e7490' },
  Other: { cover: '#3f3f46', tint: '#e7e5e4', text: '#3f3f46' },
}
export const categoryStyle = (c) => CATEGORY_STYLE[c] || CATEGORY_STYLE.Other
