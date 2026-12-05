export function batteryTone(pct: number) {
  if (pct >= 80) return 'var(--ok)'
  if (pct >= 50) return 'var(--warn)'
  return 'var(--danger)'
}

export default function BatteryBar({ pct, large = false }: { pct: number; large?: boolean }) {
  const value = Math.max(0, Math.min(100, Math.round(pct)))
  return (
    <span
      className={`battery${large ? ' lg' : ''}`}
      role="meter"
      aria-label="Battery health"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span className="battery-shell">
        <span className="battery-fill" style={{ display: 'block', width: `${value}%`, background: batteryTone(value) }} />
      </span>
      <span>{value}%</span>
    </span>
  )
}
