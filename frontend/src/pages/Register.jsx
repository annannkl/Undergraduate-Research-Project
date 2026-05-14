import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiFetch } from "../services/api"
import logo from "../images/logo.png"
import "../styles/Auth.css"

function Register() {
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    const handleRegister = async (e) => {
        e.preventDefault()
        setError("")
        setSuccess("")
        if (username.trim().length < 3) { setError("Username must be at least 3 characters."); return }
        if (password.length < 6) { setError("Password must be at least 6 characters."); return }
        if (!/.*[A-Za-z].*/.test(password) || !/.*\d.*/.test(password)) {
            setError("Password must contain at least one letter and one number.")
            return
        }
        setLoading(true)
        try {
            const res = await apiFetch("/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password })
            })
            if (res.ok) {
                setSuccess("Account created! Redirecting to login...")
                setTimeout(() => navigate("/login"), 2000)
            } else {
                const data = await res.json()
                setError(data.message || "Registration failed.")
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
                    <p>Join the community. Share your world.</p>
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
                        <span className="auth-label">Get Started</span>
                        <h2>Create Account</h2>
                        <p>Fill in your details to join PixelFlow</p>
                    </div>

                    <form className="auth-form" onSubmit={handleRegister}>

                        <div className="input-group">
                            <label>Username</label>
                            <div className="input-wrapper">
                                <span className="input-icon">👤</span>
                                <input
                                    type="text"
                                    placeholder="Choose a username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                    minLength={3}
                                    maxLength={30}
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Email</label>
                            <div className="input-wrapper">
                                <span className="input-icon">✉️</span>
                                <input
                                    type="email"
                                    placeholder="Your email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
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
                                    placeholder="Min 6 chars, letter + number"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                />
                            </div>
                        </div>

                        {error && <p className="auth-error">{error}</p>}
                        {success && <p className="auth-success">{success}</p>}

                        <button type="submit" className="auth-btn" disabled={loading}>
                            {loading ? (
                                <span className="auth-btn-loading">
                                    <span className="spinner" /> Creating account...
                                </span>
                            ) : "Create Account →"}
                        </button>

                    </form>

                    <p className="auth-switch">
                        Already have an account?{" "}
                        <span onClick={() => navigate("/login")}>Sign in</span>
                    </p>

                </div>
            </div>

        </div>
    )
}

export default Register
