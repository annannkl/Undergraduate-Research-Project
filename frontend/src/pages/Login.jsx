import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { API_BASE } from "../services/api"
import logo from "../images/logo.png"
import "../styles/Auth.css"

function Login() {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()
    const { checkAuth } = useAuth()

    const handleLogin = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            await fetch(`${API_BASE}/login`, {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                credentials: "include",
                body: new URLSearchParams({ username, password })
            })
            const meRes = await fetch(`${API_BASE}/me`, { credentials: "include" })
            const meData = await meRes.json()
            if (meData && meData.username) {
                await checkAuth()
                navigate(meData.role === "ADMIN" ? "/admin" : "/")
            } else {
                setError("Invalid username or password.")
            }
        } catch {
            setError("Something went wrong. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page">

            {/* Left branding panel */}
            <div className="auth-left">
                <div className="auth-brand">
                    <img src={logo} alt="PixelFlow" className="auth-logo-img" />
                    <h1>PixelFlow</h1>
                    <p>Your gateway to endless videos.</p>
                </div>
                <div className="auth-deco">
                    <div className="deco-ring r1" />
                    <div className="deco-ring r2" />
                    <div className="deco-ring r3" />
                    <div className="deco-blob" />
                </div>
            </div>

            {/* Right form panel */}
            <div className="auth-right">
                <div className="auth-card">

                    <div className="auth-header">
                        <span className="auth-label">Welcome Back</span>
                        <h2>Sign In</h2>
                        <p>Enter your credentials to continue</p>
                    </div>

                    <form className="auth-form" onSubmit={handleLogin}>

                        <div className="input-group">
                            <label>Username</label>
                            <div className="input-wrapper">
                                <span className="input-icon">👤</span>
                                <input
                                    type="text"
                                    placeholder="Your username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Password</label>
                            <div className="input-wrapper">
                                <span className="input-icon">🔒</span>
                                <input
                                    type="password"
                                    placeholder="Your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {error && <p className="auth-error">{error}</p>}

                        <button type="submit" className="auth-btn" disabled={loading}>
                            {loading ? (
                                <span className="auth-btn-loading">
                                    <span className="spinner" /> Signing in...
                                </span>
                            ) : "Sign In →"}
                        </button>

                    </form>

                    <p className="auth-switch">
                        Don't have an account?{" "}
                        <span onClick={() => navigate("/register")}>Create one</span>
                    </p>

                </div>
            </div>

        </div>
    )
}

export default Login
