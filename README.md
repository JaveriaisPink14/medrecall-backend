# MedRecall — Frontend

Interactive React frontend for MedRecall, a chronic-illness tracking app.
All data is mocked (`src/data/mockData.js`) — no backend is wired up yet.

## Run it

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Structure

```
src/
  main.jsx                  entry point
  App.jsx                   layout shell + page routing (simple state, no router lib)
  index.css                 Tailwind + global styles / design tokens
  data/mockData.js          mock symptoms, medicines, labs, patterns, shares, caregivers
  components/
    layout/Sidebar.jsx      left nav across all 9 features
    layout/TopBar.jsx       page header + patient identity
    shared/Badge.jsx        tag/status pill
    shared/SeverityDial.jsx radial 1-10 severity gauge
    shared/ConfidenceBar.jsx AI confidence bar for pattern cards
    shared/VitalsRibbon.jsx  14-day severity ribbon (dashboard hero)
  pages/
    Dashboard.jsx           Today overview
    SymptomLogging.jsx      Feature 1 — daily symptom form + AI tag suggestions
    Medicines.jsx           Features 2 & 3 — medication list + dose tracker
    LabResults.jsx          Feature 4 — lab values + trend charts
    PatternDetection.jsx    Feature 6 — NLP parse demo + correlation cards
    VisitSummary.jsx        Feature 5 — generated doctor-readable summary
    DoctorShare.jsx         Feature 7 — shareable read-only links + audit trail
    Caregivers.jsx          Feature 8 — invite/manage caregiver access
    DrugInteractions.jsx    Feature 9 — interaction checker
```

## Design notes

Palette is a warm sage "paper" background with deep teal (medication/trust),
clay (symptom severity/warmth), and amber (warnings) accents — built to feel
like a patient's paper logbook made digital. Display type is Fraunces
(serif), body is IBM Plex Sans, and data/numbers use JetBrains Mono.

## Next steps for a real backend

- Replace `src/data/mockData.js` reads with API calls (MongoDB-backed service).
- Wire the AI tag-suggestion and pattern-detection logic to your NLP/ML service.
- Add real auth for the caregiver invite flow and doctor share links.
