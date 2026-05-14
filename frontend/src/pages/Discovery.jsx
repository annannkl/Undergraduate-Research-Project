import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiFetch, API_BASE } from "../services/api"
import "../styles/Discovery.css"

const CATEGORY_ICONS = {
    Entertainment: "🎭",
    Education: "📚",
    Gaming: "🎮",
    Music: "🎵",
    Sports: "⚽",
    News: "📰",
    Technology: "💻",
    Travel: "✈️",
    Food: "🍕",
    Other: "🌟",
}

function Discovery() {
    const navigate = useNavigate()
    const [trending, setTrending] = useState([])
    const [latest, setLatest] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        Promise.all([fetchTrending(), fetchLatest(), fetchCategories()])
            .finally(() => setLoading(false))
    }, [])

    const fetchTrending = async () => {
        try {
            const res = await apiFetch("/videos/trending?limit=8")
            if (res.ok) setTrending(await res.json())
        } catch { setTrending([]) }
    }

    const fetchLatest = async () => {
        try {
            const res = await apiFetch("/videos?page=0&size=6")
            if (res.ok) {
                const data = await res.json()
                setLatest(data.content || [])
            }
        } catch { setLatest([]) }
    }

    const fetchCategories = async () => {
        try {
            const res = await apiFetch("/videos/categories")
            if (res.ok) setCategories(await res.json())
        } catch { setCategories([]) }
    }

    if (loading) return (
        <div className="disc-loading">Loading Discovery...</div>
    )

    return (
        <div className="disc-page">

            {/* Hero */}
            <div className="disc-hero">
                <div className="disc-hero-content">
                    <span className="disc-hero-label">Explore</span>
                    <h1>Discover PixelFlow</h1>
                    <p>Trending videos, top creators, and everything you love.</p>
                    <button className="disc-hero-btn" onClick={() => navigate("/")}>
                        Browse All Videos →
                    </button>
                </div>
                <div className="disc-hero-deco">
                    <div className="disc-deco-ring r1" />
                    <div className="disc-deco-ring r2" />
                    <div className="disc-deco-blob" />
                </div>
            </div>

            <div className="disc-content">

                {/* Trending Section */}
                {trending.length > 0 && (
                    <section className="disc-section">
                        <div className="disc-section-header">
                            <div>
                                <span className="disc-section-label">Hot Right Now</span>
                                <h2>🔥 Trending Videos</h2>
                            </div>
                        </div>
                        <div className="disc-trending-grid">
                            {trending.map((video, i) => (
                                <div
                                    key={video.id}
                                    className="disc-trending-card"
                                    onClick={() => navigate(`/watch/${video.id}`)}
                                >
                                    <div className="disc-trending-thumb">
                                        {video.thumbnailUrl ? (
                                            <img src={`${API_BASE}${video.thumbnailUrl}`} alt={video.title} />
                                        ) : (
                                            <div className="disc-thumb-placeholder">▶</div>
                                        )}
                                        <span className="disc-rank">#{i + 1}</span>
                                        {video.category && (
                                            <span className="disc-cat-badge">{video.category}</span>
                                        )}
                                    </div>
                                    <div className="disc-trending-info">
                                        <h4>{video.title}</h4>
                                        <p className="disc-channel"
                                            onClick={(e) => { e.stopPropagation(); navigate(`/profile/${video.uploadedBy?.id}`) }}>
                                            {video.channel || video.uploadedBy?.username}
                                        </p>
                                        <span className="disc-views">👁 {(video.views ?? 0).toLocaleString()} views</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Categories Section */}
                {categories.length > 0 && (
                    <section className="disc-section">
                        <div className="disc-section-header">
                            <div>
                                <span className="disc-section-label">Browse</span>
                                <h2>📂 Categories</h2>
                            </div>
                        </div>
                        <div className="disc-categories-grid">
                            {categories.map(cat => (
                                <div
                                    key={cat}
                                    className="disc-cat-card"
                                    onClick={() => navigate(`/?category=${encodeURIComponent(cat)}`)}
                                >
                                    <span className="disc-cat-icon">{CATEGORY_ICONS[cat] || "🎬"}</span>
                                    <span className="disc-cat-name">{cat}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Latest Videos */}
                {latest.length > 0 && (
                    <section className="disc-section">
                        <div className="disc-section-header">
                            <div>
                                <span className="disc-section-label">Fresh</span>
                                <h2>✨ New on PixelFlow</h2>
                            </div>
                            <button className="disc-see-all" onClick={() => navigate("/")}>
                                See All →
                            </button>
                        </div>
                        <div className="disc-latest-grid">
                            {latest.map(video => (
                                <div
                                    key={video.id}
                                    className="disc-latest-card"
                                    onClick={() => navigate(`/watch/${video.id}`)}
                                >
                                    <div className="disc-latest-thumb">
                                        {video.thumbnailUrl ? (
                                            <img src={`${API_BASE}${video.thumbnailUrl}`} alt={video.title} />
                                        ) : (
                                            <div className="disc-thumb-placeholder">▶</div>
                                        )}
                                        <div className="disc-play-overlay">▶</div>
                                    </div>
                                    <div className="disc-latest-info">
                                        <h4>{video.title}</h4>
                                        <p className="disc-channel"
                                            onClick={(e) => { e.stopPropagation(); navigate(`/profile/${video.uploadedBy?.id}`) }}>
                                            {video.channel || video.uploadedBy?.username}
                                        </p>
                                        <div className="disc-latest-meta">
                                            <span>👁 {(video.views ?? 0).toLocaleString()}</span>
                                            {video.category && <span className="disc-cat-pill">{video.category}</span>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {trending.length === 0 && latest.length === 0 && (
                    <div className="disc-empty">
                        <span>🎬</span>
                        <p>No videos yet. Check back soon!</p>
                        <button onClick={() => navigate("/")}>Go Home</button>
                    </div>
                )}

            </div>
        </div>
    )
}

export default Discovery
