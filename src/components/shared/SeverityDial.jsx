// A hand-drawn-feeling radial gauge for a 1-10 severity score.
// Colour ramps from teal (mild) through amber to clay (severe).

function colorForSeverity(value) {
  if (value <= 3) return '#2F6E62' // teal
  if (value <= 6) return '#D9A441' // amber
  return '#C1613F' // clay
}

export default function SeverityDial({ value, size = 64, label }) {
  const radius = size / 2 - 6
  const circumference = 2 * Math.PI * radius
  const pct = Math.min(Math.max(value, 0), 10) / 10
  const dash = circumference * pct
  const color = colorForSeverity(value)

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#D6DAD3"
          strokeWidth={6}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dasharray 0.4s ease' }}
        />
        <text
          x="50%"
          y="52%"
          textAnchor="middle"
          dominantBaseline="middle"
          className="font-mono"
          fontSize={size * 0.28}
          fill="#1E2A26"
          fontWeight="600"
        >
          {value}
        </text>
      </svg>
      {label && <span className="text-xs text-ink2 font-body">{label}</span>}
    </div>
  )
}
