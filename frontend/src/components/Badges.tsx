import type { CSSProperties } from 'react'
import { gradeInfo, STATUS_TONE, type OrderStatus } from '../lib/catalog'

const tone = (t: string) => ({ '--tone': t }) as CSSProperties

export function GradeBadge({ grade, showLabel = true }: { grade: string; showLabel?: boolean }) {
  const info = gradeInfo(grade)
  return (
    <span className="badge" style={tone(info.tone)} title={info.meaning}>
      Grade {grade}
      {showLabel && <span style={{ fontWeight: 600 }}>· {info.label}</span>}
    </span>
  )
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className="badge" style={tone(STATUS_TONE[status] ?? 'var(--muted)')}>
      {status}
    </span>
  )
}

export function SoldOutBadge() {
  return <span className="badge solid sold-out">Sold out</span>
}
