import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Home } from '@/pages/Home'
import { Directory } from '@/pages/Directory'
import { AlumniProfile } from '@/pages/AlumniProfile'
import { NotFound } from '@/pages/NotFound'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/alumni" element={<Directory />} />
          <Route path="/alumni/:id" element={<AlumniProfile />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
