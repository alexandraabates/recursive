import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Opening or reloading the site always starts at the top (the landing): don't let the browser
// restore the last scroll position, and drop any #section from the address before it can jump.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
if (window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
