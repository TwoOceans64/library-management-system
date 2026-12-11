export function StarDisplay({ value, count }) {
  if (!count) return <span className="text-sm text-slate-500">No reviews yet</span>
  return (
    <span
      className="text-sm text-slate-700"
      aria-label={`Rated ${value} out of 5 from ${count} ${count === 1 ? 'review' : 'reviews'}`}
    >
      <span aria-hidden="true" className="text-amber-600">★</span> {value} ({count})
    </span>
  )
}

export function StarInput({ value, onChange }) {
  return (
    <div role="group" aria-label="Your rating" className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-pressed={value === n}
          aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
          className={`text-3xl leading-none ${n <= value ? 'text-amber-600' : 'text-slate-300'}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}