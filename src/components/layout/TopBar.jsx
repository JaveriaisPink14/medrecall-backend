import { Menu } from 'lucide-react'
import { patientProfile } from '../../data/mockData'

export default function TopBar({ title, subtitle, onMenuClick }) {
  return (
    <header className="flex items-center justify-between border-b border-mist2 bg-paper/90 backdrop-blur px-5 lg:px-8 py-4 sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden p-1.5 -ml-1.5 rounded-md hover:bg-mist2"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="font-display text-xl sm:text-2xl text-ink leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-ink2 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="text-right hidden sm:block">
        <div className="text-sm font-medium text-ink">{patientProfile.name}</div>
        <div className="text-xs text-ink2 font-mono">{patientProfile.condition}</div>
      </div>
    </header>
  )
}
