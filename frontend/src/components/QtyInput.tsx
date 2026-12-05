export default function QtyInput({
  value, max, onChange, label = 'Quantity',
}: { value: number; max: number; onChange: (n: number) => void; label?: string }) {
  return (
    <span className="qty">
      <button type="button" aria-label="Decrease" disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <input
        type="number" aria-label={label} min={1} max={max} value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10)
          if (!Number.isNaN(n)) onChange(Math.min(Math.max(1, n), max))
        }}
      />
      <button type="button" aria-label="Increase" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </span>
  )
}
