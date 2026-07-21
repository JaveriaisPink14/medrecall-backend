import { useState } from 'react'
import Sidebar from './components/layout/Sidebar'
import TopBar from './components/layout/TopBar'
import Dashboard from './pages/Dashboard'
import SymptomLogging from './pages/SymptomLogging'
import Medicines from './pages/Medicines'
import LabResults from './pages/LabResults'
import PatternDetection from './pages/PatternDetection'
import VisitSummary from './pages/VisitSummary'
import DoctorShare from './pages/DoctorShare'
import DrugInteractions from './pages/DrugInteractions'

const PAGES = {
  dashboard: { title: 'Today', subtitle: 'Your daily overview', Component: Dashboard },
  symptoms: { title: 'Symptom Log', subtitle: 'Track how you feel, day by day', Component: SymptomLogging },
  medicines: { title: 'Medicines', subtitle: 'Schedules, doses, and adherence', Component: Medicines },
  labs: { title: 'Lab Results', subtitle: 'Values over time, against reference ranges', Component: LabResults },
  patterns: { title: 'Patterns', subtitle: 'What the AI has noticed in your data', Component: PatternDetection },
  visit: { title: 'Visit Summary', subtitle: 'A doctor-ready snapshot of the last 30 days', Component: VisitSummary },
  share: { title: 'Doctor Share', subtitle: 'Read-only links with a view audit trail', Component: DoctorShare },
  interactions: { title: 'Interactions', subtitle: 'Check a new medicine before you start it', Component: DrugInteractions },
}


export default function App() {

  const [active, setActive] = useState('dashboard')
  const [menuOpen, setMenuOpen] = useState(false)

  const page = PAGES[active] || PAGES.dashboard
  const { Component } = page

  return (
    <div className="min-h-screen flex bg-paper paper-grain">
      <Sidebar active={active} onNavigate={setActive} open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex-1 min-w-0">
        <TopBar title={page.title} subtitle={page.subtitle} onMenuClick={() => setMenuOpen(true)} />
        <main>
          <Component onNavigate={setActive} />
        </main>
      </div>
    </div>
  )
}
