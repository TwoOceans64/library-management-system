import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import { ReadingListProvider } from './context/ReadingListContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ReadingListProvider>
          <App />
        </ReadingListProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)