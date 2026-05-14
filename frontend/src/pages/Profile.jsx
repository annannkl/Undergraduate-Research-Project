import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { API_BASE, apiFetch } from "../services/api"
import Avatar from "../components/Avatar"
import "../styles/Profile.css"

function Profile() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user: currentUser, checkAuth } = useAuth()
    const [profile, setProfile] = useState(null)
    const [videos, setVideos] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [sortBy, setSortBy] = useState("newest")

    const [editing, setEditing] = useState(false)
    const [newEmail, setNewEmail] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [newBio, setNewBio] = useState("")
    const [editMsg, setEditMsg] = useState("")
    const [editError, setEditError] = useState("")

    const [followInfo, setFollowInfo] = useState({ followers: 0, following: 0, isFollowing: false })
    const [followLoading, setFollowLoading] = useState(false)

    const profileId = id || currentUser?.id

    useEffect(() => {
        if (!profileId) { navigate("/login"); return }
        fetchProfile()
        fetchVideos()
    }, [profileId])

    useEffect(() => {
        if (profileId) fetchFollowInfo(profileId)
    }, [profileId])

    const fetchProfile = async () => {
        setError("")
        try {
            const res = await apiFetch(`/users/${profileId}`)
            if (!res.ok) throw new Error("User not found")
            const data = await res.json()
            setProfile(data)
            setNewEmail(data.email || "")
            setNewBio(data.bio || "")
        } catch {
            setError("Failed to load profile.")
        } finally {
            setLoading(false)
        }
    }

    const fetchVideos = async () => {
        try {
            const res = await apiFetch(`/users/${profileId}/videos`)
            const data = await res.json()
            setVideos(data)
        } catch { setVideos([]) }
    }

    const fetchFollowInfo = async (userId) => {
        try {
            const res = await apiFetch(`/follow/${userId}/info`)
            if (res.ok) setFollowInfo(await res.json())
        } catch { /* silent */ }
    }

    const handleFollow = async () => {
        if (!currentUser) { navigate("/login"); return }
        setFollowLoading(true)
        const res = await apiFetch(`/follow/${profileId}`, { method: "POST" })
        if (res.ok) {
            const data = await res.json()
            setFollowInfo(prev => ({ ...prev, followers: data.followers, isFollowing: data.following }))
        }
        setFollowLoading(false)
    }

    const handleUpdateProfile = async (e) => {
        e.preventDefault()
        setEditMsg("")
        setEditError("")
        try {
            const res = await apiFetch("/users/me", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: newEmail || null, password: newPassword || null, bio: newBio })
            })
            if (res.ok) {
                setEditMsg("Profile updated successfully!")
                setNewPassword("")
                setEditing(false)
                await checkAuth()
                fetchProfile()
            } else {
                const data = await res.json()
                setEditError(data.message || "Failed to update profile.")
            }
        } catch {
            setEditError("Something went wrong. Please try again.")
        }
    }

    if (loading) return <div className="profile-loading">Loading profile...</div>
    if (error) return <div className="profile-error">{error}</div>
    if (!profile) return null

    const isOwnProfile = currentUser?.id === profile.id
    const joinDate = profile.createdAt
        ? new Date(profile.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long" })
        : "Member"

    const totalViews = videos.reduce((sum, v) => sum + (v.views ?? 0), 0)
    const mostViewed = videos.length > 0
        ? videos.reduce((a, b) => (a.views ?? 0) > (b.views ?? 0) ? a : b)
        : null
    const categories = [...new Set(videos.map(v => v.category).filter(Boolean))]

    const sortedVideos = [...videos].sort((a, b) =>
        sortBy === "views"
            ? (b.views ?? 0) - (a.views ?? 0)
            : new Date(b.createdAt) - new Date(a.createdAt)
    )

    return (
        <div className="profile-page">

            {/* Banner */}
            <div className="profile-banner">
                <div className="profile-banner-inner">
                    <div className="profile-avatar-large">
                        <Avatar username={profile.username} size={100} />
                    </div>
                    <div className="profile-info">
                        <span className="profile-label">Profile</span>
                        <h2>{profile.username}</h2>
                        {profile.bio && <p className="profile-bio">{profile.bio}</p>}
                        <p className="profile-email">{profile.email}</p>
                        <div className="profile-meta">
                            <span className="profile-joined">📅 Joined {joinDate}</span>
                            <span className="profile-role">
                                {profile.role === "ADMIN" ? "⚙ Admin" : "👤 Member"}
                            </span>
                        </div>
                        <div className="profile-follow-counts">
                            <span><strong>{followInfo.followers.toLocaleString()}</strong> followers</span>
                            <span><strong>{followInfo.following.toLocaleString()}</strong> following</span>
                        </div>
                        {categories.length > 0 && (
                            <div className="profile-categories">
                                {categories.map(cat => (
                                    <span key={cat} className="profile-cat-tag">{cat}</span>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="profile-actions">
                        {isOwnProfile ? (
                            <>
                                {currentUser?.role === "ADMIN" && (
                                    <button className="profile-btn-primary" onClick={() => navigate("/admin")}>
                                        ⚙ Admin Dashboard
                                    </button>
                                )}
                                <button className="profile-btn-secondary" onClick={() => navigate("/library")}>
                                    📚 My Library
                                </button>
                                <button className="profile-btn-secondary" onClick={() => setEditing(!editing)}>
                                    {editing ? "✕ Cancel" : "✏ Edit Profile"}
                                </button>
                            </>
                        ) : (
                            <button
                                className={`profile-follow-btn${followInfo.isFollowing ? " following" : ""}`}
                                onClick={handleFollow}
                                disabled={followLoading}
                            >
                                {followInfo.isFollowing ? "✓ Following" : "+ Follow"}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="profile-stats-row">
                <div className="profile-stat-card">
                    <span className="stat-icon-label">🎬</span>
                    <span className="stat-value">{videos.length}</span>
                    <span className="stat-name">Videos</span>
                </div>
                <div className="profile-stat-card">
                    <span className="stat-icon-label">👁</span>
                    <span className="stat-value">{totalViews.toLocaleString()}</span>
                    <span className="stat-name">Total Views</span>
                </div>
                <div className="profile-stat-card">
                    <span className="stat-icon-label">👥</span>
                    <span className="stat-value">{followInfo.followers.toLocaleString()}</span>
                    <span className="stat-name">Followers</span>
                </div>
                <div className="profile-stat-card">
                    <span className="stat-icon-label">🏆</span>
                    <span className="stat-value">{mostViewed ? (mostViewed.views ?? 0).toLocaleString() : "—"}</span>
                    <span className="stat-name">Top Video Views</span>
                </div>
                <div className="profile-stat-card">
                    <span className="stat-icon-label">📂</span>
                    <span className="stat-value">{categories.length}</span>
                    <span className="stat-name">Categories</span>
                </div>
            </div>

            {/* Edit Form */}
            {editing && isOwnProfile && (
                <div className="profile-edit-card">
                    <h3 className="profile-edit-title">✏ Edit Profile</h3>
                    <form onSubmit={handleUpdateProfile} className="profile-edit-form">
                        <div className="profile-edit-group">
                            <label>Bio <span>(optional – tell your story)</span></label>
                            <textarea
                                value={newBio}
                                onChange={(e) => setNewBio(e.target.value)}
                                className="profile-edit-input profile-edit-textarea"
                                placeholder="Write something about yourself..."
                                maxLength={500}
                                rows={3}
                            />
                            <span className="bio-char-count">{newBio.length}/500</span>
                        </div>
                        <div className="profile-edit-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={newEmail}
                                onChange={(e) => setNewEmail(e.target.value)}
                                className="profile-edit-input"
                            />
                        </div>
                        <div className="profile-edit-group">
                            <label>New Password <span>(leave blank to keep current)</span></label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Min 6 chars, letter + number"
                                className="profile-edit-input"
                            />
                        </div>
                        {editError && <p className="profile-edit-error">{editError}</p>}
                        {editMsg && <p className="profile-edit-success">{editMsg}</p>}
                        <button type="submit" className="profile-btn-primary">Save Changes</button>
                    </form>
                </div>
            )}

            {/* Videos Section */}
            <div className="profile-videos-section">
                <div className="profile-section-top">
                    <div className="profile-section-header">
                        <span className="profile-section-label">Content</span>
                        <h3>{isOwnProfile ? "Your Videos" : `${profile.username}'s Videos`}</h3>
                    </div>
                    {videos.length > 0 && (
                        <div className="profile-sort-controls">
                            <button className={`sort-btn${sortBy === "newest" ? " active" : ""}`}
                                onClick={() => setSortBy("newest")}>Newest</button>
                            <button className={`sort-btn${sortBy === "views" ? " active" : ""}`}
                                onClick={() => setSortBy("views")}>Most Viewed</button>
                        </div>
                    )}
                </div>

                {videos.length === 0 ? (
                    <div className="profile-empty">
                        <span>🎬</span>
                        <p>No videos uploaded yet.</p>
                        {isOwnProfile && currentUser?.role === "ADMIN" && (
                            <button onClick={() => navigate("/admin/upload")}>Upload Your First Video</button>
                        )}
                    </div>
                ) : (
                    <div className="profile-video-grid">
                        {sortedVideos.map((video) => (
                            <div key={video.id} className="profile-video-card"
                                onClick={() => navigate(`/watch/${video.id}`)}>
                                <div className="profile-video-thumbnail">
                                    {video.thumbnailUrl ? (
                                        <img src={`${API_BASE}${video.thumbnailUrl}`} alt={video.title} />
                                    ) : (
                                        <div className="profile-video-placeholder">▶</div>
                                    )}
                                    <div className="profile-video-overlay">▶</div>
                                    {video.category && (
                                        <span className="profile-video-cat">{video.category}</span>
                                    )}
                                </div>
                                <div className="profile-video-info">
                                    <h4>{video.title}</h4>
                                    <div className="profile-video-meta">
                                        <span>👁 {(video.views ?? 0).toLocaleString()} views</span>
                                        {video.createdAt && (
                                            <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    )
}

export default Profile
