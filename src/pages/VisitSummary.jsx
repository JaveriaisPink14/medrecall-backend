import { useState } from 'react'
import { symptomLogs, medicines, labResults, patientProfile } from '../data/mockData'
import { FileText, Printer, Link2, Loader2 } from 'lucide-react'
import Badge from '../components/shared/Badge'

function summarize() {
  const totalLogs = symptomLogs.length
  const avgSeverity = (symptomLogs.reduce((s, l) => s + l.severity, 0) / totalLogs).toFixed(1)
  const tagCounts = {}
  symptomLogs.forEach((l) => l.tags.forEach((t) => (tagCounts[t] = (tagCounts[t] || 0) + 1)))
  const commonSymptoms = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]).slice(0, 4)

  let takenTotal = 0, doseTotal = 0
  medicines.forEach((m) => Object.values(m.doseLog).forEach((day) => Object.values(day).forEach((s) => {
    doseTotal += 1
    if (s === 'taken') takenTotal += 1
  })))
  const adherence = doseTotal ? Math.round((takenTotal / doseTotal) * 100) : 100

  const timeline = [...symptomLogs]
    .filter((l) => l.severity >= 6)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((l) => ({ date: l.date, event: `${l.tags.join(', ') || 'Symptom'} — severity ${l.severity}/10` }))

  return { totalLogs, avgSeverity, commonSymptoms, adherence, timeline }
}

export default function VisitSummary() {
  const [generated, setGenerated] = useState(false)
  const [loading, setLoading] = useState(false)
  const summary = summarize()

  function handleGenerate() {
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setGenerated(true)
    }, 900)
  }

  return (
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-xl text-ink">Visit Summary</h2>
          <p className="text-sm text-ink2">A clean, doctor-readable summary of the last 30 days.</p>
        </div>
        {!generated ? (
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 bg-teal text-white rounded-md px-4 py-2.5 text-sm font-medium hover:bg-teal-dark transition-colors disabled:opacity-70"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <FileText size={16} />}
            {loading ? 'Generating…' : 'Generate visit summary'}
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="flex items-center gap-1.5 border border-mist2 rounded-md px-3.5 py-2 text-sm text-ink2 hover:border-ink">
              <Printer size={15} /> Print / Save PDF
            </button>
            <button className="flex items-center gap-1.5 border border-mist2 rounded-md px-3.5 py-2 text-sm text-ink2 hover:border-ink">
              <Link2 size={15} /> Copy link
            </button>
          </div>
        )}
      </div>

      {generated && (
        <div className="bg-white rounded-card shadow-card border border-mist2 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-mist2 pb-4">
            <div>
              <div className="font-display text-lg text-ink">{patientProfile.name}</div>
              <div className="text-xs text-ink2">{patientProfile.condition} · Age {patientProfile.age}</div>
            </div>
            <div className="text-right text-xs text-ink2 font-mono">
              Generated 2026-07-01<br />Period: last 30 days
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-paper2 rounded-md p-3">
              <div className="font-mono text-2xl font-semibold text-ink">{summary.totalLogs}</div>
              <div className="text-[11px] text-ink2 mt-0.5">total logs</div>
            </div>
            <div className="bg-paper2 rounded-md p-3">
              <div className="font-mono text-2xl font-semibold text-clay-dark">{summary.avgSeverity}</div>
              <div className="text-[11px] text-ink2 mt-0.5">avg severity</div>
            </div>
            <div className="bg-paper2 rounded-md p-3">
              <div className="font-mono text-2xl font-semibold text-teal-dark">{summary.adherence}%</div>
              <div className="text-[11px] text-ink2 mt-0.5">med adherence</div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-ink mb-2">Most common symptoms</h4>
            <div className="flex gap-2 flex-wrap">
              {summary.commonSymptoms.map(([tag, count]) => (
                <Badge key={tag} tone="clay">{tag} × {count}</Badge>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-ink mb-2">Lab results</h4>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink2 text-xs uppercase tracking-wide border-b border-mist2">
                  <th className="py-1.5 font-medium">Test</th>
                  <th className="py-1.5 font-medium">Latest value</th>
                  <th className="py-1.5 font-medium">Reference range</th>
                </tr>
              </thead>
              <tbody>
                {labResults.map((lab) => {
                  const latest = lab.history[lab.history.length - 1]
                  return (
                    <tr key={lab.id} className="border-b border-mist2/60">
                      <td className="py-2 text-ink">{lab.test}</td>
                      <td className="py-2 font-mono">{latest.value} {lab.unit}</td>
                      <td className="py-2 text-ink2 font-mono">{lab.range[0]}–{lab.range[1]}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div>
            <h4 className="text-sm font-medium text-ink mb-2">Timeline of key events</h4>
            <ul className="space-y-2">
              {summary.timeline.map((item, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="font-mono text-ink2 w-24 shrink-0">{item.date}</span>
                  <span className="text-ink">{item.event}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
