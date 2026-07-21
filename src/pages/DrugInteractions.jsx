import { useState } from 'react'
import { medicines, interactionRules } from '../data/mockData'
import { ShieldAlert, ShieldCheck, Search } from 'lucide-react'

const SEVERITY_STYLES = {
  high: 'bg-clay/10 text-clay-dark border-clay/30',
  moderate: 'bg-amber/15 text-amber-dark border-amber/30',
  low: 'bg-teal/10 text-teal-dark border-teal/30',
}

function checkInteractions(newDrug, currentDrugs) {
  const results = []
  currentDrugs.forEach((drug) => {
    const rule = interactionRules.find(
      (r) =>
        (r.pair[0].toLowerCase() === newDrug.toLowerCase() && r.pair[1].toLowerCase() === drug.toLowerCase()) ||
        (r.pair[1].toLowerCase() === newDrug.toLowerCase() && r.pair[0].toLowerCase() === drug.toLowerCase())
    )
    if (rule) results.push({ with: drug, ...rule })
  })
  return results
}

export default function DrugInteractions() {
  const [candidate, setCandidate] = useState('')
  const [checked, setChecked] = useState(false)

  const activeDrugNames = medicines.filter((m) => m.active).map((m) => m.name)
  const results = checked ? checkInteractions(candidate, activeDrugNames) : []

  return (
    <div className="max-w-3xl mx-auto px-5 lg:px-8 py-8 space-y-6">
      <div>
        <h2 className="font-display text-xl text-ink">Drug Interaction Check</h2>
        <p className="text-sm text-ink2">
          Run a new medicine against what you're already taking before you add it.
        </p>
      </div>

      <div className="bg-white rounded-card shadow-card border border-mist2 p-5">
        <label className="text-sm font-medium text-ink block mb-2">New medicine name</label>
        <div className="flex gap-2">
          <input
            value={candidate}
            onChange={(e) => { setCandidate(e.target.value); setChecked(false) }}
            placeholder="e.g. Lisinopril"
            list="drug-suggestions"
            className="flex-1 rounded-md border border-mist2 p-2.5 text-sm focus:border-teal outline-none"
          />
          <datalist id="drug-suggestions">
            {['Lisinopril', 'Warfarin', 'Ibuprofen', 'Metformin', 'Sumatriptan'].map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
          <button
            onClick={() => setChecked(true)}
            disabled={!candidate.trim()}
            className="flex items-center gap-1.5 bg-teal text-white rounded-md px-4 py-2.5 text-sm font-medium hover:bg-teal-dark transition-colors disabled:opacity-50"
          >
            <Search size={15} /> Check
          </button>
        </div>
        <div className="text-xs text-ink2 mt-2">
          Currently taking: {activeDrugNames.join(', ')}
        </div>
      </div>

      {checked && (
        <div className="space-y-3">
          {results.length === 0 ? (
            <div className="bg-teal/5 border border-teal/20 rounded-card p-5 flex items-center gap-3">
              <ShieldCheck size={22} className="text-teal-dark shrink-0" />
              <div>
                <div className="font-medium text-ink text-sm">No known interactions found</div>
                <div className="text-xs text-ink2 mt-0.5">
                  This is a demo check against a small sample list — always confirm with your pharmacist or doctor.
                </div>
              </div>
            </div>
          ) : (
            results.map((r, i) => (
              <div key={i} className={`rounded-card p-5 border flex items-start gap-3 ${SEVERITY_STYLES[r.severity]}`}>
                <ShieldAlert size={22} className="shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-sm">
                    ⚠️ Potential interaction with {r.with} — {r.severity} risk
                  </div>
                  <p className="text-sm mt-1 opacity-90">{r.note}</p>
                  <p className="text-xs mt-1.5 opacity-75">Please consult your doctor before taking both.</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
