import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
{agentText && (
  <div className="message">
    <h3>AI Assistant</h3>
    <p>{agentText}</p>
  </div>
)}

{transcript && (
  <div className="message">
    <h3>You</h3>
    <p>{transcript}</p>
  </div>
)}