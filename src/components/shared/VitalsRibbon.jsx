function colorForSeverity(value) {
  if (value === undefined) return '#D6DAD3'
  if (value <= 2) return '#4A8B7D'
  if (value <= 4) return '#2F6E62'
  if (value <= 6) return '#D9A441'
  if (value <= 8) return '#C1613F'
  return '#94472C'
}

export default function VitalsRibbon({ logs, selectedId, onSelect }) {
  const ordered = [...logs].sort((a, b) => new Date(a.date) - new Date(b.date))

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="flex items-end gap-[3px] min-w-max px-1">
        {ordered.map((log) => {
          const isSelected = log.id === selectedId
          const height = 24 + log.severity * 5
          return (
            <button
              key={log.id}
              onClick={() => onSelect(log.id)}
              title={`${log.date} — severity ${log.severity}/10`}
              className="group relative flex flex-col items-center justify-end focus-visible:outline-none"
              style={{ width: 16 }}
            >
              <div
                className="w-full rounded-[2px] transition-all"
                style={{
                  height,
                  backgroundColor: colorForSeverity(log.severity),
                  opacity: isSelected ? 1 : 0.55,
                  outline: isSelected ? '2px solid #1E2A26' : 'none',
                  outlineOffset: '1px',
                }}
              />
              <span
                className="mt-1 text-[9px] font-mono text-ink2 rotate-0"
                style={{ opacity: isSelected ? 1 : 0.5 }}
              >
                {log.date.slice(8, 10)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
