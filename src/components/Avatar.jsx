import { mediaUrl } from '../lib/media'

const TINTS = ['#dbe4fb', '#d5efe3', '#f9dceb', '#e6dcfb', '#f8e5c8', '#d3eef4']

function Avatar({ src, name = '', size = 32, className = '' }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.4) }
  if (src) return <img src={mediaUrl(src)} alt="" style={style} className={`shrink-0 rounded-full object-cover ${className}`} />
  const tint = TINTS[(name.charCodeAt(0) || 0) % TINTS.length]
  return (
    <span style={{ ...style, background: tint }} className={`flex shrink-0 items-center justify-center rounded-full font-medium text-on-surface ${className}`}>
      {name[0]?.toUpperCase()}
    </span>
  )
}

export default Avatar
