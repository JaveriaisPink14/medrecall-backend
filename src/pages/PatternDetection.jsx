import { useState } from 'react'
import { patterns } from '../data/mockData'
import ConfidenceBar from '../components/shared/ConfidenceBar'
import Badge from '../components/shared/Badge'
import { Sparkles, Pill, Moon, Utensils } from 'lucide-react'

const TYPE_ICON = { medication: Pill, lifestyle: Moon, diet: Utensils }
const TYPE_TONE = { medication: 'teal', lifestyle: 'amber', diet: 'clay' }

const NLP_DEMO = {
  input: 'Aaj subah utha toh sir mein tez dard tha',
  output: [
    { field: 'Symptom Type', value: 'Headache' },
    { field: 'Severity', value: '7 / 10' },
    { field: 'Time of day', value: 'Morning' },
    { field: 'Possible trigger', value: 'Waking up' },
  ],
}

export default function PatternDetection() {
  const [activeType, setActiveType] = useState('all')

  const filtered = activeType === 'all' ? patterns : patterns.filter((p) => p.type === activeType)

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-8 space-y-8">
      <div>
        <h2 className="font-display text-xl text-ink">AI Pattern Detection</h2>
        <p className="text-sm text-ink2">
          Statistical correlations across your logs, translated into plain language.
        </p>
      </div>

      {/* NLP parsing demo */}
      <section className="bg-white rounded-card shadow-card border border-mist2 p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={16} className="text-teal-dark" />
          <h3 className="font-display text-base text-ink">Step 1 — reading your note</h3>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-paper2 rounded-md p-4 border border-mist2">
            <div className="text-[11px] uppercase tracking-wide text-ink2 mb-1.5">You wrote</div>
            <p className="font-body text-sm text-ink italic">"{NLP_DEMO.input}"</p>
          </div>
          <div className="bg-teal/5 rounded-md p-4 border border-teal/20">
            <div className="text-[11px] uppercase tracking-wide text-teal-dark mb-1.5">AI extracted</div>
            <dl className="space-y-1.5">
              {NLP_DEMO.output.map((row) => (
                <div key={row.field} className="flex justify-between text-sm">
                  <dt className="text-ink2">{row.field}</dt>
                  <dd className="font-medium text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Correlation cards */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <h3 className="font-display text-base text-ink">Step 2 — patterns found</h3>
        </div>
        <div className="flex gap-2 mb-4">
          {['all', 'medication', 'lifestyle', 'diet'].map((t) => (
            <button
              key={t}
              onClick={() => setActiveType(t)}
              className={`text-xs px-3 py-1.5 rounded-full border capitalize transition-colors ${
                activeType === t ? 'bg-ink text-paper border-ink' : 'border-mist2 text-ink2 hover:border-ink'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((p) => {
            const Icon = TYPE_ICON[p.type] || Sparkles
            return (
              <div key={p.id} className="bg-white rounded-card shadow-card border border-mist2 p-5 relative overflow-hidden">
                <div className="absolute -right-3 -top-3 w-16 h-16 rounded-full bg-teal/5" />
                <div className="flex items-start gap-3 relative">
                  <div className="p-2 rounded-md bg-mist2 text-ink2 shrink-0">
                    <Icon size={16} />
                  </div>
                  <div className="flex-1">
                    <Badge tone={TYPE_TONE[p.type]}>{p.type}</Badge>
                    <h4 className="font-display text-[15px] text-ink mt-2 leading-snug">{p.title}</h4>
                    <p className="text-sm text-ink2 mt-1.5 leading-relaxed">{p.description}</p>
                    <div className="text-xs text-ink2 font-mono mt-2">Based on {p.occurrences} occurrences</div>
                    <div className="mt-3">
                      <ConfidenceBar confidence={p.confidence} />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
