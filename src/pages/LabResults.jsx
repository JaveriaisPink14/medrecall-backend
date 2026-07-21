import { useState } from 'react'
import { labResults as initialLabs } from '../data/mockData'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceArea } from 'recharts'
import { Plus, X, CheckCircle2, AlertTriangle } from 'lucide-react'

function statusFor(value, range) {
  const [low, high] = range
  if (value < low || value > high) return 'abnormal'
  return 'normal'
}

export default function LabResults() {
  const [labs, setLabs] = useState(initialLabs)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ test: '', value: '', unit: '', low: '', high: '' })

  function addResult(e) {
    e.preventDefault()
    if (!form.test || !form.value) return
    const existing = labs.find((l) => l.test.toLowerCase() === form.test.toLowerCase())
    const entry = { date: '2026-07-01', value: Number(form.value) }
    if (existing) {
      setLabs((prev) => prev.map((l) => (l.id === existing.id ? { ...l, history: [...l.history, entry] } : l)))
    } else {
      setLabs((prev) => [
        ...prev,
        {
          id: `lab${Date.now()}`,
          test: form.test,
          unit: form.unit || '',
          range: [Number(form.low) || 0, Number(form.high) || 100],
          history: [entry],
        },
      ])
    }
    setForm({ test: '', value: '', unit: '', low: '', high: '' })
    setShowForm(false)
  }

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl text-ink">Lab Results</h2>
          <p className="text-sm text-ink2">Enter values from your reports and watch the trend over time.</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1.5 bg-teal text-white rounded-md px-3.5 py-2 text-sm font-medium hover:bg-teal-dark transition-colors"
        >
          <Plus size={16} /> Add result
        </button>
      </div>

      {showForm && (
        <form onSubmit={addResult} className="bg-white rounded-card shadow-card border border-mist2 p-5 grid sm:grid-cols-5 gap-3 items-end relative">
          <button type="button" onClick={() => setShowForm(false)} className="absolute top-3 right-3 text-ink2 hover:text-ink">
            <X size={16} />
          </button>
          <div className="sm:col-span-2">
            <label className="text-xs text-ink2 block mb-1">Test name</label>
            <input value={form.test} onChange={(e) => setForm({ ...form, test: e.target.value })} className="w-full rounded-md border border-mist2 p-2 text-sm" placeholder="e.g. Hemoglobin" />
          </div>
          <div>
            <label className="text-xs text-ink2 block mb-1">Value</label>
            <input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="w-full rounded-md border border-mist2 p-2 text-sm" placeholder="14.2" />
          </div>
          <div>
            <label className="text-xs text-ink2 block mb-1">Unit</label>
            <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full rounded-md border border-mist2 p-2 text-sm" placeholder="g/dL" />
          </div>
          <div className="flex gap-2">
            <div>
              <label className="text-xs text-ink2 block mb-1">Range low-high</label>
              <div className="flex gap-1">
                <input value={form.low} onChange={(e) => setForm({ ...form, low: e.target.value })} className="w-14 rounded-md border border-mist2 p-2 text-sm" placeholder="12" />
                <input value={form.high} onChange={(e) => setForm({ ...form, high: e.target.value })} className="w-14 rounded-md border border-mist2 p-2 text-sm" placeholder="16" />
              </div>
            </div>
            <button type="submit" className="bg-ink text-paper rounded-md px-3 py-2 text-sm h-fit self-end">Save</button>
          </div>
        </form>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        {labs.map((lab) => {
          const latest = lab.history[lab.history.length - 1]
          const status = statusFor(latest.value, lab.range)
          return (
            <div key={lab.id} className="bg-white rounded-card shadow-card border border-mist2 p-5">
              <div className="flex items-start justify-between mb-1">
                <div>
                  <div className="font-display text-base text-ink">{lab.test}</div>
                  <div className="text-xs text-ink2 font-mono">Reference: {lab.range[0]}–{lab.range[1]} {lab.unit}</div>
                </div>
                <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${status === 'normal' ? 'bg-teal/10 text-teal-dark' : 'bg-clay/10 text-clay-dark'}`}>
                  {status === 'normal' ? <CheckCircle2 size={13} /> : <AlertTriangle size={13} />}
                  {status === 'normal' ? 'Normal' : 'Out of range'}
                </span>
              </div>
              <div className="font-mono text-2xl font-semibold text-ink mt-2">
                {latest.value} <span className="text-sm text-ink2 font-body">{lab.unit}</span>
              </div>

              <div className="h-32 mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lab.history} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#3C4A44' }} tickFormatter={(d) => d.slice(5)} />
                    <YAxis tick={{ fontSize: 10, fill: '#3C4A44' }} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #D6DAD3' }}
                      labelStyle={{ color: '#1E2A26' }}
                    />
                    <ReferenceArea y1={lab.range[0]} y2={lab.range[1]} fill="#2F6E62" fillOpacity={0.08} />
                    <Line type="monotone" dataKey="value" stroke="#C1613F" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-ink2 mt-1">
                {lab.history.length > 1 && lab.history[lab.history.length - 1].value < lab.history[lab.history.length - 2].value
                  ? 'Trending down since your last report.'
                  : 'Trending up since your last report.'}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
