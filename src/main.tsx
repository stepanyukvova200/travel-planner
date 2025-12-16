import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App.tsx'
import './index.css'
import 'leaflet/dist/leaflet.css'
import { configureLeafletDefaults } from './services/mapDefaults'

configureLeafletDefaults()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
