import { createContext, useContext, useEffect, useState } from "react"
import { API_BASE, apiFetch } from "../services/api"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        checkAuth()
    }, [])

    const checkAuth = async () => {
        try {
            const res = await fetch(`${API_BASE}/me`, {
                credentials: "include"
            })
            const data = await res.json()
            if (data && data.username) {
                setUser(data)
            } else {
                setUser(null)
            }
        } catch {
            setUser(null)
        } finally {
            setLoading(false)
        }
    }

    const logout = async () => {
        await apiFetch("/auth/logout", { method: "POST" })
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, setUser, logout, checkAuth, loading }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}
