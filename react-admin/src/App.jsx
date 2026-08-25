import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ResourceList from './pages/ResourceList'
import ResourceForm from './pages/ResourceForm'
import GroupForm from './pages/GroupForm'
import Password from './pages/Password'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/password" element={<Password />} />
        <Route path="/r/:slug" element={<ResourceList />} />
        <Route path="/r/groups/new" element={<GroupForm />} />
        <Route path="/r/groups/:id" element={<GroupForm />} />
        <Route path="/r/:slug/new" element={<ResourceForm />} />
        <Route path="/r/:slug/:id" element={<ResourceForm />} />
      </Routes>
    </BrowserRouter>
  )
}
