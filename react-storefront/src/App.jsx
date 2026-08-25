import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Auth from './pages/Auth'
import Account from './pages/Account'
import Vendors from './pages/Vendors'
import Blog from './pages/Blog'
import Contact from './pages/Contact'
import CmsPage from './pages/CmsPage'
import Success from './pages/Success'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/shop/super/:slug" element={<Shop type="super" />} />
        <Route path="/shop/main/:slug" element={<Shop type="main" />} />
        <Route path="/shop/sub/:slug" element={<Shop type="sub" />} />
        <Route path="/categories" element={<Shop listOnly />} />
        <Route path="/search" element={<Shop />} />
        <Route path="/product/:slug" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/password-reset" element={<Auth mode="reset" />} />
        <Route path="/password-confirm/:uid/:token" element={<Auth mode="confirm" />} />
        <Route path="/shop/mini/:slug" element={<Shop type="mini" />} />
        <Route path="/blog/category/:slug" element={<Blog />} />
        <Route path="/order/cancel" element={<Success />} />
        <Route path="/account" element={<Account tab="orders" />} />
        <Route path="/account/details" element={<Account tab="details" />} />
        <Route path="/account/password" element={<Account tab="password" />} />
        <Route path="/account/tracking" element={<Account tab="tracking" />} />
        <Route path="/account/order/:id" element={<Account tab="order" />} />
        <Route path="/account/downloads" element={<Account tab="downloads" />} />
        <Route path="/vendors" element={<Vendors />} />
        <Route path="/vendor/:slug" element={<Vendors detail />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<Blog detail />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/page/:slug" element={<CmsPage />} />
        <Route path="/order/success" element={<Success />} />
      </Route>
    </Routes>
  )
}
