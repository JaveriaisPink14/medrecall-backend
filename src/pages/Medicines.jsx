import { useState } from 'react'
import { medicines as initialMeds } from '../data/mockData'
import { Plus, CheckCircle2, Circle, Flame, X } from 'lucide-react'

const TODAY = '2026-07-01'

function computeAdherence(med) {
  const days = Object.values(med.doseLog)
  if (days.length === 0) return 100
  let total = 0
  let taken = 0
  days.forEach((day) => {
    Object.values(day).forEach((status) => {
      total += 1
      if (status === 'taken') taken += 1
    })
  })
  return total ? Math.round((taken / total) * 100) : 100
}

export default function Medicines() {
  const [meds, setMeds] = useState(initialMeds)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', dosage: '', time1: '08:00', time2: '' })

  function toggleDose(medId, time) {
    setMeds((prev) =>
      prev.map((m) => {
        if (m.id !== medId) return m
        const dayLog = { ...(m.doseLog[TODAY] || {}) }
        const current = dayLog[time]
        dayLog[time] = current === 'taken' ? 'pending' : 'taken'
        return { ...m, doseLog: { ...m.doseLog, [TODAY]: dayLog } }
      })
    )
  }

  function addMedicine(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    const schedule = [form.time1, form.time2].filter(Boolean)
    const newMed = {
      id: `m${Date.now()}`,
      name: form.name,
      dosage: form.dosage || '—',
      schedule: schedule.length ? schedule : ['as-needed'],
      active: true,
      startDate: TODAY,
      doseLog: {},
    }
    setMeds((prev) => [...prev, newMed])
    setForm({ name: '', dosage: '', time1: '08:00', time2: '' })
    setShowForm(false)
  }

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl text-ink">Medicines</h2>
          <p className="text-sm text-ink2">Track schedules and mark doses as you take them.</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1.5 bg-teal text-white rounded-md px-3.5 py-2 text-sm font-medium hover:bg-teal-dark transition-colors"
        >
          <Plus size={16} /> Add medicine
        </button>
      </div>

      {showForm && (
        <form onSubmit={addMedicine} className="bg-white rounded-card shadow-card border border-mist2 p-5 grid sm:grid-cols-4 gap-3 items-end relative">
          <button type="button" onClick={() => setShowForm(false)} className="absolute top-3 right-3 text-ink2 hover:text-ink">
            <X size={16} />
          </button>
          <div>
            <label className="text-xs text-ink2 block mb-1">Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-md border border-mist2 p-2 text-sm" placeholder="e.g. Lisinopril" />
          </div>
          <div>
            <label className="text-xs text-ink2 block mb-1">Dosage</label>
            <input value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} className="w-full rounded-md border border-mist2 p-2 text-sm" placeholder="e.g. 10mg" />
          </div>
          <div>
            <label className="text-xs text-ink2 block mb-1">Time 1</label>
            <input type="time" value={form.time1} onChange={(e) => setForm({ ...form, time1: e.target.value })} className="w-full rounded-md border border-mist2 p-2 text-sm" />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-ink2 block mb-1">Time 2 (optional)</label>
              <input type="time" value={form.time2} onChange={(e) => setForm({ ...form, time2: e.target.value })} className="w-full rounded-md border border-mist2 p-2 text-sm" />
            </div>
            <button type="submit" className="bg-ink text-paper rounded-md px-3 py-2 text-sm h-fit self-end">Save</button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {meds.map((med) => {
          const adherence = computeAdherence(med)
          const todayLog = med.doseLog[TODAY] || {}
          return (
            <div key={med.id} className="bg-white rounded-card shadow-card border border-mist2 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="font-display text-lg text-ink">{med.name} <span className="text-ink2 font-body text-base font-normal">{med.dosage}</span></div>
                  <div className="text-xs text-ink2 font-mono mt-0.5">
                    {med.schedule.map((s) => (s === 'as-needed' ? 'As needed' : s)).join(' · ')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-lg font-semibold text-teal-dark">{adherence}%</div>
                  <div className="text-[11px] text-ink2">adherence this month</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {med.schedule.map((time) => {
                  const status = todayLog[time]
                  const taken = status === 'taken'
                  return (
                    <button
                      key={time}
                      onClick={() => toggleDose(med.id, time)}
                      className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full border transition-colors ${
                        taken ? 'bg-teal text-white border-teal' : 'border-mist2 text-ink2 hover:border-teal'
                      }`}
                    >
                      {taken ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                      {time === 'as-needed' ? 'Take now' : time}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <div className="bg-ink text-paper rounded-card p-5 flex items-center gap-3">
        <Flame size={22} className="text-clay-light" />
        <div>
          <div className="font-display text-lg">5 days in a row</div>
          <div className="text-sm text-mist2">You've taken every scheduled dose this week. Keep it going.</div>
        </div>
      </div>
    </div>
  )
}
