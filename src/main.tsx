import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import SingleQuoteTool from './SingleQuoteTool'
import './styles.css'

const quoteTool = document.getElementById('single-quote-tool')
createRoot(quoteTool ?? document.getElementById('root')!).render(
  <StrictMode>
    {quoteTool ? <SingleQuoteTool /> : <App />}
  </StrictMode>,
)
