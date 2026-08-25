import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Toast from './components/ui/Toast'

import Auth from './pages/Auth/Auth'
import Dashboard from './pages/Dashboard/Dashboard'
import OrderList from './pages/Orders/OrderList'
import OrderDetails from './pages/Orders/OrderDetails'
import ProductList from './pages/Products/ProductList'
import ProductCreate from './pages/Products/ProductCreate'
import ProductEdit from './pages/Products/ProductEdit'
import Payments from './pages/Payments/Payments'
import Reviews from './pages/Reviews/Reviews'
import BankInfo from './pages/Settings/BankInfo'
import Profile from './pages/Settings/Profile'
import CustomerDashboard from './pages/Customer/CustomerDashboard'

export default function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/orders" element={<OrderList />} />
          <Route path="/orders/:id" element={<OrderDetails />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/products/new" element={<ProductCreate />} />
          <Route path="/products/:id" element={<ProductEdit />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/settings/bank" element={<BankInfo />} />
          <Route path="/settings/profile" element={<Profile />} />
          <Route path="/customer-dashboard" element={<CustomerDashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </>
    </BrowserRouter>
  )
}
