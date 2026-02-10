import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { AuthContextProvider } from '@context/AuthContext.jsx'
import './i18n';

createRoot(document.getElementById('root')).render(
  <BrowserRouter basename='/speed-concept'> 
    <AuthContextProvider>
      <App />
    </AuthContextProvider>
  </BrowserRouter>
)
