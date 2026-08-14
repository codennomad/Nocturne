import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { seedDiaryPages } from './lib/userPages.ts'
import { seedRoadmap } from './lib/roadmap.ts'

// ship the real diary scans as editable Studio pages + a starter roadmap.
// nunca deixar o seed derrubar o boot (localStorage restrito / modo privado etc.)
try {
  seedDiaryPages()
  seedRoadmap()
} catch (err) {
  console.warn('Nocturne — seed inicial falhou (seguindo mesmo assim):', err)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
