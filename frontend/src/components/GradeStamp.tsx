import type { CSSProperties } from 'react'
import { gradeInfo } from '../lib/catalog'

/** The inspection tag every device carries: its cosmetic grade as a large letter. */
export default function GradeStamp({ grade, size = 'sm' }: { grade: string; size?: 'sm' | 'lg' }) {
  const info = gradeInfo(grade)
  return (
    <span
      className={`stamp stamp-${size}${grade.length > 1 ? ' stamp-word' : ''}`}
      style={{ '--tone': info.tone } as CSSProperties}
      title={`Grade ${grade}: ${info.meaning}`}
      aria-label={`Grade ${grade}, ${info.label}`}
      role="img"
    >
      <span aria-hidden>{grade}</span>
    </span>
  )
}
