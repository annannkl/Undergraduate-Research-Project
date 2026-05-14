import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import Avatar from "./Avatar"
import NotificationDropdown from "./NotificationDropdown"
import logo from "../images/logo.png"

function Navbar() {
    const [query, setQuery] = useState("")
    const navigate = useNavigate()
    const { user, logout } = useAuth()

    const handleSearch = () => {
        if (!query.trim()) return
        navigate(`/search?q=${encodeURIComponent(query)}`)
    }

    const handleLogout = async () => {
        await logout()
        navigate("/")
    }

    return (
        <nav className="navbar">

            {/* Logo */}
            <div className="navbar-logo" role="button" tabIndex={0} onClick={() => navigate("/")}>
                <img src={logo} alt="PixelFlow" className="logo-img" />
                <span className="logo-text">PixelFlow</span>
            </div>

            {/* Search */}
            <div className="navbar-search">
                <input
                    type="text"
                    placeholder="Search videos..."
                    className="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") handleSearch() }}
                    aria-label="Search videos"
                />
                <button className="search-btn" onClick={handleSearch} aria-label="Search">
                    <svg className="search-icon" viewBox="0 0 24 24">
                        <circle cx="11" cy="11" r="7"/>
                        <line x1="16.5" y1="16.5" x2="22" y2="22"/>
                    </svg>
                </button>
            </div>

            {/* Actions */}
            <div className="navbar-actions">
                <button className="btn-ghost" onClick={() => navigate("/discover")}>
                    Discover
                </button>
                {user ? (
                    <>
                        {user.role === "ADMIN" && (
                            <button className="btn-ghost" onClick={() => navigate("/admin")}>
                                ⚙ Admin
                            </button>
                        )}
                        <button className="btn-ghost" onClick={() => navigate("/library")}>
                            📚 Library
                        </button>
                        <NotificationDropdown />
                        <div className="user-avatar" onClick={() => navigate("/profile")}>
                            <Avatar username={user.username} size={34} />
                        </div>
                        <button className="btn-primary" onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <button className="btn-ghost" onClick={() => navigate("/login")}>
                            Login
                        </button>
                        <button className="btn-primary" onClick={() => navigate("/register")}>
                            Register
                        </button>
                    </>
                )}
            </div>

        </nav>
    )
}

export default Navbar
