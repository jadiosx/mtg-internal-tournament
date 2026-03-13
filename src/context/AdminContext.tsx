import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

const ADMIN_KEY = 'mtg_admin_mode'

interface AdminContextValue {
  isAdmin: boolean
  toggleAdmin: () => void
}

const AdminContext = createContext<AdminContextValue>({
  isAdmin: false,
  toggleAdmin: () => {},
})

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem(ADMIN_KEY) === 'true'
  })

  const toggleAdmin = useCallback(() => {
    setIsAdmin(prev => {
      const next = !prev
      localStorage.setItem(ADMIN_KEY, String(next))
      return next
    })
  }, [])

  return (
    <AdminContext.Provider value={{ isAdmin, toggleAdmin }}>
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  return useContext(AdminContext)
}
