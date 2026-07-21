export default function Badge({ children, tone = 'mist' }) {
  const tones = {
    mist: 'bg-mist2 text-ink2 border-mist',
    teal: 'bg-teal/10 text-teal-dark border-teal/30',
    clay: 'bg-clay/10 text-clay-dark border-clay/30',
    amber: 'bg-amber/15 text-amber-dark border-amber/30',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone] || tones.mist}`}
    >
      {children}
    </span>
  )
}
