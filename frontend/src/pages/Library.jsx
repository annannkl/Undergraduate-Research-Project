import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { API_BASE, apiFetch } from "../services/api"
import "../styles/Library.css"

function Library() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState("history")
    const [history, setHistory] = useState([])
    const [bookmarks, setBookmarks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        if (!user) {
            navigate("/login")
            return
        }
        fetchHistory()
        fetchBookmarks()
    }, [user])

    const fetchHistory = async () => {
        setError("")
        try {
            const res = await apiFetch("/history")
            const data = await res.json()
            setHistory(data)
        } catch {
            setError("Failed to load history.")
            setHistory([])
        } finally {
            setLoading(false)
        }
    }

    const fetchBookmarks = async () => {
        try {
            const res = await apiFetch("/bookmarks")
            const data = await res.json()
            setBookmarks(data)
        } catch {
            setBookmarks([])
        }
    }

    const removeBookmark = async (bookmarkId) => {
        await apiFetch(`/bookmarks/${bookmarkId}`, { method: "DELETE" })
        fetchBookmarks()
    }

    const removeHistory = async (historyId) => {
        await apiFetch(`/history/${historyId}`, { method: "DELETE" })
        fetchHistory()
    }

    if (!user) return null

    return (
        <div className="library-page">

            <div className="library-header">
                <span className="library-label">Your Content</span>
                <h2>Library</h2>
                <p>Welcome back, <span className="library-username">{user.username}</span></p>
            </div>

            <div className="library-tabs">
                <button
                    className={`library-tab ${activeTab === "history" ? "active" : ""}`}
                    onClick={() => setActiveTab("history")}
                >
                    Watch History
                    {history.length > 0 && (
                        <span className="tab-count">{history.length}</span>
                    )}
                </button>
                <button
                    className={`library-tab ${activeTab === "bookmarks" ? "active" : ""}`}
                    onClick={() => setActiveTab("bookmarks")}
                >
                    Bookmarks
                    {bookmarks.length > 0 && (
                        <span className="tab-count">{bookmarks.length}</span>
                    )}
                </button>
            </div>

            {error && (
                <div style={{ color: "#ef4444", padding: "12px", textAlign: "center" }}>{error}</div>
            )}

            {activeTab === "history" && (
                <div className="library-content">
                    {loading ? (
                        <p className="library-empty" style={{ color: "rgba(255,255,255,0.3)" }}>Loading...</p>
                    ) : history.length === 0 ? (
                        <div className="library-empty-state">
                            <span className="empty-icon">History</span>
                            <p>No watch history yet.</p>
                            <button onClick={() => navigate("/")}>Browse Videos</button>
                        </div>
                    ) : (
                        <div className="library-grid">
                            {history.map((item) => (
                                <div key={item.id} className="library-card">
                                    <div
                                        className="library-thumbnail"
                                        onClick={() => navigate(`/watch/${item.video?.id}`)}
                                    >
                                        {item.video?.thumbnailUrl ? (
                                            <img
                                                src={`${API_BASE}${item.video.thumbnailUrl}`}
                                                alt={item.video?.title}
                                            />
                                        ) : (
                                            <div className="library-placeholder">&#9654;</div>
                                        )}
                                        <div className="library-play-overlay">&#9654;</div>
                                    </div>
                                    <div className="library-info">
                                        <h4 onClick={() => navigate(`/watch/${item.video?.id}`)}>
                                            {item.video?.title}
                                        </h4>
                                        <p>{item.video?.channel || item.video?.uploadedBy?.username}</p>
                                        <span className="library-date">
                                            {new Date(item.watchedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <button
                                        className="library-remove-btn"
                                        onClick={() => removeHistory(item.id)}
                                        title="Remove from history"
                                    >
                                        X
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "bookmarks" && (
                <div className="library-content">
                    {bookmarks.length === 0 ? (
                        <div className="library-empty-state">
                            <span className="empty-icon">Bookmarks</span>
                            <p>No bookmarks yet.</p>
                            <button onClick={() => navigate("/")}>Browse Videos</button>
                        </div>
                    ) : (
                        <div className="library-grid">
                            {bookmarks.map((item) => (
                                <div key={item.id} className="library-card">
                                    <div
                                        className="library-thumbnail"
                                        onClick={() => navigate(`/watch/${item.video?.id}`)}
                                    >
                                        {item.video?.thumbnailUrl ? (
                                            <img
                                                src={`${API_BASE}${item.video.thumbnailUrl}`}
                                                alt={item.video?.title}
                                            />
                                        ) : (
                                            <div className="library-placeholder">&#9654;</div>
                                        )}
                                        <div className="library-play-overlay">&#9654;</div>
                                    </div>
                                    <div className="library-info">
                                        <h4 onClick={() => navigate(`/watch/${item.video?.id}`)}>
                                            {item.video?.title}
                                        </h4>
                                        <p>{item.video?.channel || item.video?.uploadedBy?.username}</p>
                                    </div>
                                    <button
                                        className="library-remove-btn"
                                        onClick={() => removeBookmark(item.id)}
                                        title="Remove bookmark"
                                    >
                                        X
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

        </div>
    )
}

export default Library
