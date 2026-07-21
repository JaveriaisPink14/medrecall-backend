import {
  NotebookPen,
  Pill,
  FlaskConical,
  FileText,
  Sparkles,
  Share2,
  Users,
  ShieldAlert,
  LayoutDashboard,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
  { id: 'symptoms', label: 'Symptom Log', icon: NotebookPen },
  { id: 'medicines', label: 'Medicines', icon: Pill },
  { id: 'labs', label: 'Lab Results', icon: FlaskConical },
  { id: 'patterns', label: 'Patterns', icon: Sparkles },
  { id: 'visit', label: 'Visit Summary', icon: FileText },
  { id: 'share', label: 'Doctor Share', icon: Share2 },
  { id: 'interactions', label: 'Interactions', icon: ShieldAlert },
]


export default function Sidebar({ active, onNavigate, open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-ink/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:static top-0 left-0 h-full lg:h-auto w-64 shrink-0 bg-ink text-paper z-30 transform transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 py-6 border-b border-white/10">
          <div className="font-display text-2xl tracking-tight">MedRecall</div>
          <div className="text-xs text-mist2 mt-0.5 font-mono">
            chronic care journal
          </div>
        </div>
        <nav className="px-3 py-4 flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = active === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id)
                  onClose && onClose()
                }}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors text-left ${
                  isActive
                    ? 'bg-teal text-white font-medium'
                    : 'text-mist2 hover:bg-white/5 hover:text-paper'
                }`}
              >
                <Icon size={17} strokeWidth={1.75} />
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto px-6 py-5 text-[11px] text-mist2/70 font-mono border-t border-white/10 absolute bottom-0 w-full">
          v1.0 — demo data
        </div>
      </aside>
    </>
  )
}
