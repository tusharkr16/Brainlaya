// Human-readable sentence for an AuditLog entry.
export function activityLabel(entry) {
  const target = entry.meta?.name || entry.meta?.title || entry.meta?.email || `#${String(entry.targetId).slice(-6)}`
  switch (entry.action) {
    case 'user.create':
      return <>Added new user <span className="font-medium">{target}</span></>
    case 'user.role_change':
      return <>Changed a user&apos;s role</>
    case 'user.suspend':
      return <>Suspended <span className="font-medium">{target}</span></>
    case 'user.reactivate':
      return <>Reactivated a user</>
    case 'user.delete':
      return <>Removed <span className="font-medium">{target}</span></>
    case 'user.update':
      return <>Updated <span className="font-medium">{target}</span></>
    case 'user.password_change':
      return <>Reset a user&apos;s password</>
    case 'course.approve':
      return <>Approved <span className="font-medium">{target}</span></>
    case 'course.reject':
      return <>Rejected <span className="font-medium">{target}</span></>
    case 'course.archive':
      return <>Archived <span className="font-medium">{target}</span></>
    default:
      return entry.action
  }
}
