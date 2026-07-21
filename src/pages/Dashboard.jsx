import { useState } from 'react'
import { symptomLogs, medicines } from '../data/mockData'
import VitalsRibbon from '../components/shared/VitalsRibbon'
import SeverityDial from '../components/shared/SeverityDial'
import Badge from '../components/shared/Badge'
import { Flame, CheckCircle2, Circle } from 'lucide-react'

export default function Dashboard({ onNavigate }) {
  const [selectedId, setSelectedId] = useState(symptomLogs[symptomLogs.length - 1].id)
  const selected = symptomLogs.find((l) => l.id === selectedId)

  const last7 = symptomLogs.slice(-7)
  const avgSeverity = (last7.reduce((sum, l) => sum + l.severity, 0) / last7.length).toFixed(1)

  const streak = 5 // demo streak counter

  const todaysMeds = medicines.filter((m) => m.active)

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-8 space-y-8">
      {/* Hero: vitals ribbon */}
      <section className="bg-white rounded-card shadow-card border border-mist2 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-teal-dark font-semibold">
              Last 14 days
            </div>
            <h2 className="font-display text-lg text-ink mt-0.5">
              Your symptom rhythm
            </h2>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono font-semibold text-ink">{avgSeverity}</div>
            <div className="text-xs text-ink2">avg severity / 7d</div>
          </div>
        </div>
        <VitalsRibbon logs={symptomLogs} selectedId={selectedId} onSelect={setSelectedId} />
        <div className="tick-line mt-1" />

        {selected && (
          <div className="mt-5 flex flex-col sm:flex-row gap-5 items-start border-t border-mist2 pt-5">
            <SeverityDial value={selected.severity} label={selected.date} />
            <div className="flex-1">
              <div className="flex flex-wrap gap-1.5 mb-2">
                {selected.tags.length ? (
                  selected.tags.map((t) => <Badge key={t} tone="clay">{t}</Badge>)
                ) : (
                  <Badge tone="teal">No symptoms logged</Badge>
                )}
              </div>
              <p className="text-sm text-ink2 leading-relaxed">{selected.note}</p>
              <div className="flex gap-4 mt-2 text-xs text-ink2 font-mono">
                <span>Sleep: {selected.sleepHours}h</span>
                <span>Diet: {selected.diet}</span>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="grid sm:grid-cols-2 gap-5">
        {/* Quick log CTA */}
        <button
          onClick={() => onNavigate('symptoms')}
          className="text-left bg-teal text-white rounded-card p-5 shadow-card hover:bg-teal-dark transition-colors"
        >
          <div className="font-display text-lg">Log today's symptoms</div>
          <p className="text-sm text-white/80 mt-1">
            Severity, tags, sleep, and a note — takes under a minute.
          </p>
        </button>

        {/* Adherence streak */}
        <div className="bg-white rounded-card p-5 shadow-card border border-mist2">
          <div className="flex items-center gap-2 text-clay-dark">
            <Flame size={18} />
            <span className="font-display text-lg text-ink">{streak}-day streak</span>
          </div>
          <p className="text-sm text-ink2 mt-1">
            You've taken every scheduled dose for {streak} days in a row.
          </p>
        </div>
      </div>

      {/* Today's doses */}
      <section className="bg-white rounded-card shadow-card border border-mist2 p-5 sm:p-6">
        <h2 className="font-display text-lg text-ink mb-4">Today's doses</h2>
        <div className="space-y-3">
          {todaysMeds.map((med) => (
            <div key={med.id} className="flex items-center justify-between border-b border-mist2 last:border-0 pb-3 last:pb-0">
              <div>
                <div className="font-medium text-ink text-sm">{med.name} <span className="text-ink2 font-normal">{med.dosage}</span></div>
                <div className="text-xs text-ink2 font-mono">{med.schedule.join(' · ')}</div>
              </div>
              <div className="flex gap-2">
                {med.schedule.map((time) => {
                  const status = med.doseLog['2026-07-01']?.[time]
                  const taken = status === 'taken'
                  return (
                    <span key={time} className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full ${taken ? 'bg-teal/10 text-teal-dark' : 'bg-mist2 text-ink2'}`}>
                      {taken ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                      {time === 'as-needed' ? 'PRN' : time}
                    </span>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        <button
          onClick={() => onNavigate('medicines')}
          className="mt-4 text-sm text-teal-dark font-medium hover:underline"
        >
          Manage all medicines →
        </button>
      </section>
    </div>
  )
}
