import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { MDXProvider } from '@mdx-js/react'
import { SmoothScroll } from './lib/smooth'
import { useAuth } from './lib/auth'
import { mdxComponents } from './components/mdx'
import Layout from './components/Layout'
import Home from './pages/Home'
import Archive from './pages/Archive'
import PageView from './pages/PageView'
import Writing from './pages/Writing'
import Studies from './pages/Studies'
import Tags from './pages/Tags'
import About from './pages/About'
import Roadmap from './pages/Roadmap'
import Studio from './pages/Studio'
import Login from './pages/Login'
import NotFound from './pages/NotFound'

/** Gate editing routes behind the local password; bounce to /login otherwise. */
function RequireAuth({ children }: { children: React.ReactNode }) {
  const authed = useAuth()
  const location = useLocation()
  if (!authed) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return <>{children}</>
}

export default function App() {
  return (
    <SmoothScroll>
      <MDXProvider components={mdxComponents}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="archive" element={<Archive />} />
            <Route path="page/:slug" element={<PageView />} />
            <Route path="writing" element={<Writing />} />
            <Route path="studies" element={<Studies />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="tags" element={<Tags />} />
            <Route path="about" element={<About />} />
            <Route path="login" element={<Login />} />
            <Route path="studio" element={<RequireAuth><Studio /></RequireAuth>} />
            <Route path="studio/:id" element={<RequireAuth><Studio /></RequireAuth>} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </MDXProvider>
    </SmoothScroll>
  )
}
