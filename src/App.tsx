import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { SEO } from '@/components/seo/SEO'
import { HomePage } from '@/pages/home'
import { InvestorApp } from '@/pages/investor'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <SEO />
              <HomePage />
            </>
          }
        />
        <Route path="/investor/*" element={<InvestorApp />} />
      </Routes>
    </BrowserRouter>
  )
}
