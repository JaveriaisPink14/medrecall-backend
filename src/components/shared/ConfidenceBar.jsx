export default function ConfidenceBar({ confidence }) {
  const color =
    confidence >= 80 ? '#2F6E62' : confidence >= 60 ? '#D9A441' : '#C1613F'

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] uppercase tracking-wide text-ink2 font-medium">
          Confidence
        </span>
        <span className="text-xs font-mono font-semibold" style={{ color }}>
          {confidence}%
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-mist2 overflow-hidden">
        <div
          className="h-full rounded-full"
          style={{ width: `${confidence}%`, backgroundColor: color, transition: 'width 0.5s ease' }}
        />
      </div>
    </div>
  )
}
