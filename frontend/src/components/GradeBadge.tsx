import { GRADE_COLORS, GRADE_LABELS } from '../api/client'

export default function GradeBadge({ grade }: { grade: string }) {
  return (
    <span style={{
      background: GRADE_COLORS[grade] ?? '#888',
      color: '#fff', borderRadius: 4, padding: '2px 8px',
      fontSize: 12, fontWeight: 600,
    }}>
      {grade} — {GRADE_LABELS[grade] ?? grade}
    </span>
  )
}
