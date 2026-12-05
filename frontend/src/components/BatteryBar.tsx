export default function BatteryBar({ pct }: { pct: number }) {
  const color = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 48, height: 12, border: '1px solid #ccc', borderRadius: 3,
        overflow: 'hidden', background: '#eee',
      }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color }} />
      </div>
      <span style={{ fontSize: 13, color: '#555' }}>{pct}%</span>
    </div>
  )
}
