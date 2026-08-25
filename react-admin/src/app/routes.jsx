import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Loader from '../components/ui/Loader'

const Login = lazy(() => import('../pages/Login'))
const Dashboard = lazy(() => import('../pages/Dashboard/Dashboard'))
const Password = lazy(() => import('../pages/Password'))
const Groups = lazy(() => import('../pages/GroupForm'))
const UserForm = lazy(() => import('../pages/UsersAccess/UserForm'))
const ResourceList = lazy(() => import('../pages/ResourceList'))
const ResourceForm = lazy(() => import('../pages/ResourceForm'))

function Fallback({ label = 'Loading…' }) {
  return (
    <div style={{ padding: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Loader rows={3} label={label} />
    </div>
  )
}

const routes = [
  { path: '/login', element: <Login /> },
  { path: '/', element: <Dashboard /> },
  { path: '/password', element: <Password /> },
  { path: '/r/groups/new', element: <Groups /> },
  { path: '/r/groups/:id', element: <Groups /> },
  { path: '/r/users/new', element: <UserForm /> },
  { path: '/r/users/:id', element: <UserForm /> },
  { path: '/r/:slug', element: <ResourceList /> },
  { path: '/r/:slug/new', element: <ResourceForm /> },
  { path: '/r/:slug/:id', element: <ResourceForm /> },
  { path: '*', element: <Navigate to="/" replace /> },
]

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Fallback />}>
        <Routes>
          {routes.map((r) => <Route key={r.path} path={r.path} element={r.element} />)}
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default routes



