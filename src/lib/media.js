const BASE = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5001'

// Uploaded files are stored as /uploads/... paths; seeded media are full URLs.
export const mediaUrl = (path) => (!path ? null : /^https?:\/\//.test(path) ? path : `${BASE}${path}`)
export const isVideoFile = (url) => /\.(mp4|webm|mov)(\?|$)/i.test(url || '')
