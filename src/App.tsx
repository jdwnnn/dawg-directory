import { Routes, Route } from 'react-router-dom'
import RootLayout from './layouts/RootLayout'
import AdminLayout from './layouts/AdminLayout'
import Home from './pages/Home'
import SearchResults from './pages/SearchResults'
import StaffDirectory from './pages/StaffDirectory'
import StaffProfile from './pages/StaffProfile'
import DepartmentsDirectory from './pages/DepartmentsDirectory'
import DepartmentPage from './pages/DepartmentPage'
import About from './pages/About'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminStaff from './pages/admin/AdminStaff'
import AdminDepartments from './pages/admin/AdminDepartments'
import AdminAnalytics from './pages/admin/AdminAnalytics'
import AdminLogin from './pages/admin/AdminLogin'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="search" element={<SearchResults />} />
        <Route path="staff" element={<StaffDirectory />} />
        <Route path="staff/:id" element={<StaffProfile />} />
        <Route path="departments" element={<DepartmentsDirectory />} />
        <Route path="departments/:slug" element={<DepartmentPage />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin login (no layout) */}
      <Route path="admin/login" element={<AdminLogin />} />

      {/* Admin routes */}
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="staff" element={<AdminStaff />} />
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="tags" element={<AdminTagsPlaceholder />} />
        <Route path="settings" element={<AdminSettingsPlaceholder />} />
      </Route>
    </Routes>
  )
}

function AdminTagsPlaceholder() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-cream-100 mb-2">Tags</h1>
      <p className="text-cream-400/60">Tag management coming soon. Tags are currently managed via direct database edits.</p>
    </div>
  )
}

function AdminSettingsPlaceholder() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-cream-100 mb-2">Settings</h1>
      <div className="card p-5 max-w-md">
        <p className="text-sm text-cream-400/60 mb-4">Configure your Supabase connection in the <code className="text-xs bg-obsidian-700 px-1.5 py-0.5 rounded">.env</code> file:</p>
        <pre className="text-xs bg-obsidian-950 p-3 rounded-lg font-mono text-cream-400/70 overflow-x-auto">
{`VITE_SUPABASE_URL=your_url
VITE_SUPABASE_ANON_KEY=your_key`}
        </pre>
      </div>
    </div>
  )
}
