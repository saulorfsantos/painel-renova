import { STATUS_CONFIG } from '../lib/status'

export default function StatusBadge({ status, small = false }) {
  const config = STATUS_CONFIG[status] || { color: 'bg-muted text-muted-fg', dot: 'bg-muted-fg', label: status }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${small ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'} ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  )
}
