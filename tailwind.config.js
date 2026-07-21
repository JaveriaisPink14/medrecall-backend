/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#EDEFEA',
        paper2: '#E4E7E0',
        ink: '#1E2A26',
        ink2: '#3C4A44',
        teal: {
          DEFAULT: '#2F6E62',
          light: '#4A8B7D',
          dark: '#1F4A42',
        },
        clay: {
          DEFAULT: '#C1613F',
          light: '#D88A6C',
          dark: '#94472C',
        },
        amber: {
          DEFAULT: '#D9A441',
          light: '#EBC373',
          dark: '#A87A26',
        },
        mist: '#B9C4BC',
        mist2: '#D6DAD3',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['IBM Plex Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(30,42,38,0.06), 0 4px 16px rgba(30,42,38,0.06)',
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
  plugins: [],
}
