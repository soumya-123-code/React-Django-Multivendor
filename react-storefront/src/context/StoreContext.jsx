import React, { createContext, useContext, useEffect, useState } from 'react'
import { storeApi, setToken, getToken } from '../api'

const StoreContext = createContext(null)
export const useStore = () => useContext(StoreContext)

export function StoreProvider({ children }) {
  const [boot, setBoot] = useState(null)
  const [user, setUser] = useState(null)
  const [cart, setCart] = useState(null)
  const [flash, setFlash] = useState(null)

  const refreshCart = async () => {
    try {
      const data = await storeApi.cart()
      setCart(data)
    } catch {
      setCart(null)
    }
  }

  const refreshBoot = async () => {
    const data = await storeApi.bootstrap()
    setBoot(data)
    if (data.user) setUser(data.user)
  }

  useEffect(() => {
    refreshBoot().then(() => {
      if (getToken()) {
        storeApi.me().then(setUser).catch(() => setToken(null))
      }
      refreshCart()
    }).catch(console.error)
  }, [])

  const login = async (payload) => {
    const data = await storeApi.login(payload)
    setUser(data.user)
    await refreshCart()
    notify(data.detail, 'success')
    return data
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    notify('You are logged out !', 'success')
  }

  const notify = (message, type = 'success') => {
    setFlash({ message, type })
    setTimeout(() => setFlash(null), 4000)
  }

  const addToCart = async (productId, quantity = 1, size = '') => {
    const data = await storeApi.addToCart({ product_id: productId, quantity, qyt: quantity, size })
    await refreshCart()
    notify(data.detail || 'product has been added to cart !', 'success')
    return data
  }

  return (
    <StoreContext.Provider value={{ boot, user, cart, flash, notify, login, logout, addToCart, refreshCart, refreshBoot, setUser }}>
      {children}
    </StoreContext.Provider>
  )
}
