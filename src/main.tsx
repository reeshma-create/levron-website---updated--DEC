import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { applyAssetCssVars } from '@/utils/assets'
import '@/styles/index.css'
import { EnquiryModalProvider } from '@/components/enquiry/EnquiryModalContext'
import { ErrorBoundary } from '@/components/seo/ErrorBoundary'
import App from './App.tsx'

applyAssetCssVars()

const root = document.getElementById('root')
if (!root) {
  const message = document.createElement('p')
  message.style.padding = '2rem'
  message.textContent = 'Root missing.'
  document.body.replaceChildren(message)
} else {
  createRoot(root).render(
    <StrictMode>
      <HelmetProvider>
        <ErrorBoundary>
          <EnquiryModalProvider>
            <App />
          </EnquiryModalProvider>
        </ErrorBoundary>
      </HelmetProvider>
    </StrictMode>,
  )
}
