import { useState, useMemo } from 'react'
import { symptomLogs as initialLogs, symptomTagOptions } from '../data/mockData'
import Badge from '../components/shared/Badge'
import SeverityDial from '../components/shared/SeverityDial'
import { Sparkles, Moon, Utensils, Check } from 'lucide-react'

const KEYWORD_MAP = {
  'sir mein dard': 'Headache',
  'sir dard': 'Headache',
  headache: 'Headache',
  thakaan: 'Fatigue',
  fatigue: 'Fatigue',
  ulti: 'Nausea',
  nausea: 'Nausea',
  ghutno: 'Joint Pain',
  joint: 'Joint Pain',
  chakkar: 'Dizziness',
}

function suggestTagsFromText(text) {
  const lower = text.toLowerCase()
  const found = new Set()
  Object.entries(KEYWORD_MAP).forEach(([key, tag]) => {
    if (lower.includes(key)) found.add(tag)
  })
  return Array.from(found)
}

export default function SymptomLogging() {
  const [logs, setLogs] = useState(initialLogs)
  const [severity, setSeverity] = useState(5)
  const [tags, setTags] = useState([])
  const [note, setNote] = useState('')
  const [sleepHours, setSleepHours] = useState(7)
  const [diet, setDiet] = useState('')
  const [saved, setSaved] = useState(false)

  const suggested = useMemo(() => suggestTagsFromText(note), [note])

  function toggleTag(tag) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  function acceptSuggestion(tag) {
    if (!tags.includes(tag)) setTags((prev) => [...prev, tag])
  }

  function handleSubmit(e) {
    e.preventDefault()
    const newLog = {
      id: `l${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      severity,
      tags,
      note,
      sleepHours,
      diet: diet || 'Not logged',
    }
    setLogs((prev) => [...prev, newLog])
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
    setNote('')
    setDiet('')
  }

  const recent = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6)

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-8 grid lg:grid-cols-[1fr_1.1fr] gap-6">
      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-card shadow-card border border-mist2 p-6 space-y-6 h-fit">
        <div>
          <h2 className="font-display text-lg text-ink">How are you today?</h2>
          <p className="text-sm text-ink2">Rozana ek form bharega — takes under a minute.</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-ink">Severity</label>
            <span className="font-mono text-sm text-clay-dark font-semibold">{severity}/10</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={severity}
            onChange={(e) => setSeverity(Number(e.target.value))}
            className="w-full accent-clay"
          />
          <div className="flex justify-between text-[11px] text-ink2 font-mono mt-1">
            <span>mild</span>
            <span>severe</span>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-ink block mb-2">Symptoms</label>
          <div className="flex flex-wrap gap-2">
            {symptomTagOptions.filter((t, i) => symptomTagOptions.indexOf(t) === i).map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  tags.includes(tag)
                    ? 'bg-clay text-white border-clay'
                    : 'border-mist2 text-ink2 hover:border-clay'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-ink block mb-2">What happened, in your words</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Aaj subah utha toh sir mein tez dard tha..."
            className="w-full rounded-md border border-mist2 p-3 text-sm focus:border-teal outline-none resize-none"
          />
          {suggested.length > 0 && (
            <div className="mt-2 flex items-start gap-2 bg-teal/5 border border-teal/20 rounded-md p-2.5">
              <Sparkles size={14} className="text-teal-dark mt-0.5 shrink-0" />
              <div className="text-xs text-ink2">
                <span className="font-medium text-teal-dark">AI noticed: </span>
                {suggested.map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => acceptSuggestion(tag)}
                    className="underline text-teal-dark mx-0.5 hover:text-teal"
                  >
                    +{tag}
                  </button>
                ))}
                <span> — tap to add as a tag.</span>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-ink flex items-center gap-1.5 mb-2">
              <Moon size={14} /> Sleep (hrs)
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              max="14"
              value={sleepHours}
              onChange={(e) => setSleepHours(Number(e.target.value))}
              className="w-full rounded-md border border-mist2 p-2.5 text-sm focus:border-teal outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-ink flex items-center gap-1.5 mb-2">
              <Utensils size={14} /> Diet notes
            </label>
            <input
              type="text"
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              placeholder="Kya khaaya?"
              className="w-full rounded-md border border-mist2 p-2.5 text-sm focus:border-teal outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-ink text-paper rounded-md py-3 text-sm font-medium hover:bg-teal-dark transition-colors flex items-center justify-center gap-2"
        >
          {saved ? (<><Check size={16} /> Saved</>) : 'Save today\'s log'}
        </button>
      </form>

      {/* Recent logs */}
      <div className="space-y-3">
        <h2 className="font-display text-lg text-ink px-1">Recent entries</h2>
        {recent.map((log) => (
          <div key={log.id} className="bg-white rounded-card shadow-card border border-mist2 p-4 flex gap-4">
            <SeverityDial value={log.severity} size={48} />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-ink2">{log.date}</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1 mb-1.5">
                {log.tags.map((t) => <Badge key={t} tone="clay">{t}</Badge>)}
              </div>
              <p className="text-sm text-ink2">{log.note}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
