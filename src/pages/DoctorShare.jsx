import { useState } from 'react'
import { shareLinks as initialLinks } from '../data/mockData'
import { Share2, Eye, Copy, Check, Clock } from 'lucide-react'

function formatDateTime(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
    ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export default function DoctorShare() {
  const [links, setLinks] = useState(initialLinks)
  const [expiry, setExpiry] = useState('7')
  const [copiedId, setCopiedId] = useState(null)

  function generateLink() {
    const created = new Date('2026-07-01')
    const expires = new Date(created)
    expires.setDate(expires.getDate() + Number(expiry))
    const newLink = {
      id: `s${Date.now()}`,
      url: `medrecall.com/share/${Math.random().toString(36).slice(2, 10)}`,
      createdDate: created.toISOString().slice(0, 10),
      expiresDate: expires.toISOString().slice(0, 10),
      active: true,
      viewLog: [],
    }
    setLinks((prev) => [newLink, ...prev])
  }

  function copyLink(link) {
    navigator.clipboard?.writeText(`https://${link.url}`).catch(() => {})
    setCopiedId(link.id)
    setTimeout(() => setCopiedId(null), 1600)
  }

  return (
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-8 space-y-6">
      <div>
        <h2 className="font-display text-xl text-ink">Doctor Share</h2>
        <p className="text-sm text-ink2">Give any doctor a read-only view — no login required for them.</p>
      </div>

      <div className="bg-white rounded-card shadow-card border border-mist2 p-5 flex flex-wrap items-end gap-4">
        <div>
          <label className="text-xs text-ink2 block mb-1">Link expires in</label>
          <select value={expiry} onChange={(e) => setExpiry(e.target.value)} className="rounded-md border border-mist2 p-2 text-sm">
            <option value="7">7 days</option>
            <option value="30">30 days</option>
            <option value="90">90 days</option>
          </select>
        </div>
        <button
          onClick={generateLink}
          className="flex items-center gap-2 bg-teal text-white rounded-md px-4 py-2.5 text-sm font-medium hover:bg-teal-dark transition-colors"
        >
          <Share2 size={16} /> Generate share link
        </button>
      </div>

      <div className="space-y-4">
        {links.map((link) => (
          <div key={link.id} className="bg-white rounded-card shadow-card border border-mist2 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-mono text-sm text-teal-dark">{link.url}</div>
                <div className="text-xs text-ink2 mt-1 flex items-center gap-1.5">
                  <Clock size={12} /> Created {link.createdDate} · expires {link.expiresDate}
                </div>
              </div>
              <button
                onClick={() => copyLink(link)}
                className="flex items-center gap-1.5 text-xs border border-mist2 rounded-md px-3 py-1.5 text-ink2 hover:border-ink shrink-0"
              >
                {copiedId === link.id ? <Check size={13} /> : <Copy size={13} />}
                {copiedId === link.id ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="mt-4 border-t border-mist2 pt-3">
              <div className="text-xs font-medium text-ink2 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <Eye size={13} /> View audit trail
              </div>
              {link.viewLog.length === 0 ? (
                <p className="text-sm text-ink2 italic">No views yet.</p>
              ) : (
                <ul className="space-y-1.5">
                  {link.viewLog.map((v, i) => (
                    <li key={i} className="text-sm text-ink">
                      <span className="font-medium">{v.viewer}</span>{' '}
                      <span className="text-ink2">viewed your data on {formatDateTime(v.date)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
