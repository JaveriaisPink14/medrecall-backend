// Mock data — stands in for the MongoDB / AI service responses described
// in the product brief. In production these would be fetched from the API.

export const symptomLogs = [
  { id: 'l14', date: '2026-06-18', severity: 4, tags: ['Fatigue'], note: 'Halka thakaan, par kaam ho gaya.', sleepHours: 6.5, diet: 'Dal chawal, chai' },
  { id: 'l13', date: '2026-06-19', severity: 6, tags: ['Headache', 'Nausea'], note: 'Subah utha toh sir mein tez dard tha.', sleepHours: 5, diet: 'Skipped breakfast' },
  { id: 'l12', date: '2026-06-20', severity: 3, tags: ['Fatigue'], note: 'Theek din tha.', sleepHours: 7, diet: 'Normal' },
  { id: 'l11', date: '2026-06-21', severity: 7, tags: ['Headache'], note: 'Dopahar ke baad dard shuru hua.', sleepHours: 5.5, diet: 'Coffee, no lunch' },
  { id: 'l10', date: '2026-06-22', severity: 2, tags: [], note: 'Achha din, koi issue nahi.', sleepHours: 8, diet: 'Normal' },
  { id: 'l9', date: '2026-06-23', severity: 5, tags: ['Joint Pain'], note: 'Ghutno mein dard, thodi sujan.', sleepHours: 6, diet: 'Normal' },
  { id: 'l8', date: '2026-06-24', severity: 8, tags: ['Headache', 'Fatigue'], note: 'Metformin dose badhaya, uske baad se dard.', sleepHours: 5, diet: 'Light dinner' },
  { id: 'l7', date: '2026-06-25', severity: 6, tags: ['Headache'], note: 'Dard kam par abhi bhi hai.', sleepHours: 6, diet: 'Normal' },
  { id: 'l6', date: '2026-06-26', severity: 3, tags: ['Fatigue'], note: 'Neend poori nahi hui thi.', sleepHours: 5.5, diet: 'Normal' },
  { id: 'l5', date: '2026-06-27', severity: 4, tags: ['Nausea'], note: 'Subah halki ulti jaisa feel.', sleepHours: 7, diet: 'Skipped breakfast' },
  { id: 'l4', date: '2026-06-28', severity: 2, tags: [], note: 'Sab normal.', sleepHours: 7.5, diet: 'Normal' },
  { id: 'l3', date: '2026-06-29', severity: 5, tags: ['Joint Pain', 'Fatigue'], note: 'Thoda dard ghutno mein, thakaan bhi.', sleepHours: 6, diet: 'Normal' },
  { id: 'l2', date: '2026-06-30', severity: 6, tags: ['Headache'], note: 'Sham ko dard shuru hua.', sleepHours: 5.5, diet: 'Late lunch' },
  { id: 'l1', date: '2026-07-01', severity: 3, tags: ['Fatigue'], note: 'Halki thakaan hai abhi.', sleepHours: 6.5, diet: 'Normal' },
]

export const symptomTagOptions = [
  'Headache', 'Fatigue', 'Nausea', 'Joint Pain', 'Dizziness', 'Nausea', 'Stiffness', 'Cramps', 'Insomnia',
]

export const medicines = [
  {
    id: 'm1',
    name: 'Metformin',
    dosage: '500mg',
    schedule: ['08:00', '20:00'],
    active: true,
    startDate: '2026-05-01',
    doseLog: {
      '2026-07-01': { '08:00': 'taken', '20:00': 'pending' },
      '2026-06-30': { '08:00': 'taken', '20:00': 'taken' },
      '2026-06-29': { '08:00': 'taken', '20:00': 'taken' },
      '2026-06-28': { '08:00': 'taken', '20:00': 'missed' },
      '2026-06-27': { '08:00': 'taken', '20:00': 'taken' },
    },
  },
  {
    id: 'm2',
    name: 'Sumatriptan',
    dosage: '50mg',
    schedule: ['as-needed'],
    active: true,
    startDate: '2026-04-12',
    doseLog: {
      '2026-06-24': { 'as-needed': 'taken' },
      '2026-06-21': { 'as-needed': 'taken' },
    },
  },
  {
    id: 'm3',
    name: 'Ibuprofen',
    dosage: '400mg',
    schedule: ['as-needed'],
    active: true,
    startDate: '2026-03-20',
    doseLog: {
      '2026-06-24': { 'as-needed': 'taken' },
    },
  },
]

export const labResults = [
  {
    id: 'lab1',
    test: 'Hemoglobin (HbA1c)',
    unit: '%',
    range: [4.0, 5.6],
    history: [
      { date: '2026-01-15', value: 6.8 },
      { date: '2026-03-10', value: 6.3 },
      { date: '2026-05-05', value: 5.9 },
      { date: '2026-06-25', value: 5.7 },
    ],
  },
  {
    id: 'lab2',
    test: 'Hemoglobin',
    unit: 'g/dL',
    range: [12.0, 16.0],
    history: [
      { date: '2026-01-15', value: 13.1 },
      { date: '2026-03-10', value: 13.6 },
      { date: '2026-05-05', value: 14.0 },
      { date: '2026-06-25', value: 14.2 },
    ],
  },
  {
    id: 'lab3',
    test: 'Fasting Glucose',
    unit: 'mg/dL',
    range: [70, 100],
    history: [
      { date: '2026-01-15', value: 132 },
      { date: '2026-03-10', value: 118 },
      { date: '2026-05-05', value: 108 },
      { date: '2026-06-25', value: 101 },
    ],
  },
]

export const patterns = [
  {
    id: 'p1',
    title: 'Metformin dose increase → headache',
    description: 'Headache severity tends to rise within 2 days after a Metformin dose increase.',
    confidence: 85,
    occurrences: 6,
    type: 'medication',
  },
  {
    id: 'p2',
    title: 'Short sleep → next-day fatigue',
    description: 'Sleeping under 6 hours is followed by higher fatigue scores the next day.',
    confidence: 72,
    occurrences: 12,
    type: 'lifestyle',
  },
  {
    id: 'p3',
    title: 'Ibuprofen relieves headache quickly',
    description: 'Headache severity drops within about 4 hours of taking Ibuprofen.',
    confidence: 90,
    occurrences: 8,
    type: 'medication',
  },
  {
    id: 'p4',
    title: 'Skipped breakfast → nausea',
    description: 'Skipping breakfast is often followed by a nausea log the same morning.',
    confidence: 64,
    occurrences: 5,
    type: 'diet',
  },
]

export const shareLinks = [
  {
    id: 's1',
    url: 'medrecall.com/share/abc123xyz',
    createdDate: '2026-06-20',
    expiresDate: '2026-07-27',
    active: true,
    viewLog: [
      { viewer: 'Dr. Smith', date: '2026-06-28T14:30:00' },
      { viewer: 'Dr. Jones', date: '2026-06-29T09:15:00' },
    ],
  },
]



// Known interaction pairs for the drug-interaction demo checker
export const interactionRules = [
  { pair: ['Metformin', 'Lisinopril'], severity: 'moderate', note: 'May increase risk of low blood sugar. Monitor glucose closely.' },
  { pair: ['Sumatriptan', 'Ibuprofen'], severity: 'low', note: 'Generally safe together, but avoid frequent combined use for chronic headaches.' },
  { pair: ['Metformin', 'Ibuprofen'], severity: 'low', note: 'NSAIDs may affect kidney function relevant to Metformin clearance. Occasional use is usually fine.' },
  { pair: ['Warfarin', 'Ibuprofen'], severity: 'high', note: 'Significantly increases bleeding risk. Avoid combination without doctor guidance.' },
]

export const patientProfile = {
  name: 'Zara Ahmed',
  condition: 'Type 2 Diabetes, Chronic Migraine',
  age: 34,
  since: '2024',
}
