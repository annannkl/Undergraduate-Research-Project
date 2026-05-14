import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { apiFetch } from "../services/api"
import "../styles/Admin.css"

function AdminDashboard() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [stats, setStats] = useState(null)
    const [users, setUsers] = useState([])
    const [videos, setVideos] = useState([])
    const [activeTab, setActiveTab] = useState("stats")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        if (!user || user.role !== "ADMIN") {
            navigate("/")
            return
        }
        loadData()
    }, [user])

    const loadData = async () => {
        setLoading(true)
        setError("")
        try {
            await Promise.all([fetchStats(), fetchUsers(), fetchVideos()])
        } catch {
            setError("Failed to load dashboard data.")
        } finally {
            setLoading(false)
        }
    }

    const fetchStats = async () => {
        const res = await apiFetch("/admin/stats")
        const data = await res.json()
        setStats(data)
    }

    const fetchUsers = async () => {
        const res = await apiFetch("/admin/users")
        const data = await res.json()
        setUsers(data)
    }

    const fetchVideos = async () => {
        const res = await apiFetch("/videos?page=0&size=100")
        const data = await res.json()
        setVideos(data.content || data)
    }

    const deleteVideo = async (id) => {
        if (!confirm("Delete this video?")) return
        const res = await apiFetch(`/admin/videos/${id}`, { method: "DELETE" })
        if (res.ok) {
            fetchVideos()
            fetchStats()
        }
    }

    const deleteUser = async (id) => {
        if (!confirm("Delete this user?")) return
        const res = await apiFetch(`/admin/users/${id}`, { method: "DELETE" })
        if (res.ok) {
            fetchUsers()
            fetchStats()
        }
    }

    if (loading) return (
        <div style={{ textAlign: "center", padding: "100px 0", color: "rgba(255,255,255,0.3)" }}>
            Loading dashboard...
        </div>
    )

    return (
        <div className="admin-page">

            <div className="admin-header">
                <span className="admin-label">Admin Panel</span>
                <h2>Dashboard</h2>
            </div>

            {error && (
                <div style={{ color: "#ef4444", padding: "12px", textAlign: "center" }}>{error}</div>
            )}

            <div className="admin-tabs">
                <button
                    className={`admin-tab ${activeTab === "stats" ? "active" : ""}`}
                    onClick={() => setActiveTab("stats")}
                >
                    Stats
                </button>
                <button
                    className={`admin-tab ${activeTab === "videos" ? "active" : ""}`}
                    onClick={() => setActiveTab("videos")}
                >
                    Videos
                </button>
                <button
                    className={`admin-tab ${activeTab === "users" ? "active" : ""}`}
                    onClick={() => setActiveTab("users")}
                >
                    Users
                </button>
                <button
                    className={`admin-tab ${activeTab === "upload" ? "active" : ""}`}
                    onClick={() => navigate("/admin/upload")}
                >
                    Upload Video
                </button>
            </div>

            {activeTab === "stats" && stats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <span className="stat-icon">Videos</span>
                        <span className="stat-number">{stats.totalVideos}</span>
                        <span className="stat-label">Total Videos</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-icon">Users</span>
                        <span className="stat-number">{stats.totalUsers}</span>
                        <span className="stat-label">Total Users</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-icon">Comments</span>
                        <span className="stat-number">{stats.totalComments}</span>
                        <span className="stat-label">Total Comments</span>
                    </div>
                    <div className="stat-card">
                        <span className="stat-icon">Likes</span>
                        <span className="stat-number">{stats.totalLikes}</span>
                        <span className="stat-label">Total Likes</span>
                    </div>
                </div>
            )}

            {activeTab === "videos" && (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Channel</th>
                            <th>Category</th>
                            <th>Views</th>
                            <th>Created</th>
                            <th>Action</th>
                        </tr>
                        </thead>
                        <tbody>
                        {videos.map(v => (
                            <tr key={v.id}>
                                <td>{v.id}</td>
                                <td>{v.title}</td>
                                <td>{v.channel || v.uploadedBy?.username}</td>
                                <td>{v.category || "-"}</td>
                                <td>{v.views ?? 0}</td>
                                <td>{v.createdAt ? new Date(v.createdAt).toLocaleDateString() : "-"}</td>
                                <td>
                                    <button
                                        className="delete-btn"
                                        onClick={() => deleteVideo(v.id)}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === "users" && (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Username</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Joined</th>
                            <th>Action</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users.map(u => (
                            <tr key={u.id}>
                                <td>{u.id}</td>
                                <td>{u.username}</td>
                                <td>{u.email}</td>
                                <td>
                                        <span className={`role-badge ${u.role?.toLowerCase()}`}>
                                            {u.role}
                                        </span>
                                </td>
                                <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</td>
                                <td>
                                    {u.role !== "ADMIN" && (
                                        <button
                                            className="delete-btn"
                                            onClick={() => deleteUser(u.id)}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    )
}

export default AdminDashboard
