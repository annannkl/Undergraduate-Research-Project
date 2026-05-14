import { useEffect, useState } from "react"
import VideoCard from "../components/VideoCard"
import { getVideos, apiFetch } from "../services/api"

function Home() {

    const [videos, setVideos] = useState([])
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [categories, setCategories] = useState([])
    const [selectedCategory, setSelectedCategory] = useState("")

    useEffect(() => {
        fetchCategories()
    }, [])

    useEffect(() => {
        fetchVideos()
    }, [page, selectedCategory])

    const fetchVideos = async () => {
        setLoading(true)
        setError("")
        try {
            if (selectedCategory) {
                const res = await apiFetch(`/videos/category/${encodeURIComponent(selectedCategory)}`)
                const data = await res.json()
                setVideos(data)
                setTotalPages(1)
            } else {
                const data = await getVideos(page, 12)
                setVideos(data.content || [])
                setTotalPages(data.totalPages || 0)
            }
        } catch {
            setError("Failed to load videos. Please try again.")
            setVideos([])
        } finally {
            setLoading(false)
        }
    }

    const fetchCategories = async () => {
        try {
            const res = await apiFetch("/videos/categories")
            const data = await res.json()
            setCategories(data)
        } catch {
            setCategories([])
        }
    }

    return (
        <div className="home">
            <div className="home-header">
                <span className="home-label">Discover</span>
                <h2>Video Feed</h2>
            </div>

            {categories.length > 0 && (
                <div className="category-filters" style={{
                    display: "flex", gap: "8px", flexWrap: "wrap",
                    marginBottom: "20px", padding: "0 24px"
                }}>
                    <button
                        onClick={() => { setSelectedCategory(""); setPage(0) }}
                        style={{
                            padding: "6px 16px", borderRadius: "999px", border: "1.5px solid",
                            borderColor: !selectedCategory ? "#0891b2" : "rgba(255,255,255,0.1)",
                            background: !selectedCategory ? "rgba(6,182,212,0.12)" : "rgba(255,255,255,0.04)",
                            color: !selectedCategory ? "#0891b2" : "rgba(255,255,255,0.5)",
                            cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, fontFamily: "inherit"
                        }}
                    >
                        All
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => { setSelectedCategory(cat); setPage(0) }}
                            style={{
                                padding: "6px 16px", borderRadius: "999px", border: "1.5px solid",
                                borderColor: selectedCategory === cat ? "#0891b2" : "rgba(255,255,255,0.1)",
                                background: selectedCategory === cat ? "rgba(6,182,212,0.12)" : "rgba(255,255,255,0.04)",
                                color: selectedCategory === cat ? "#0891b2" : "rgba(255,255,255,0.5)",
                                cursor: "pointer", fontSize: "0.85rem", fontWeight: 600, fontFamily: "inherit"
                            }}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            )}

            {loading ? (
                <div className="loading" style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.3)" }}>
                    Loading videos...
                </div>
            ) : error ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: "#ef4444" }}>
                    {error}
                </div>
            ) : videos.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.3)", fontStyle: "italic", textAlign: "center", padding: "60px 0" }}>
                    No videos found.
                </p>
            ) : (
                <>
                    <div className="video-grid">
                        {videos.map((video) => (
                            <VideoCard
                                key={video.id}
                                id={video.id}
                                title={video.title}
                                channel={video.channel || video.uploadedBy?.username || "Unknown Channel"}
                                videoUrl={video.videoUrl}
                                thumbnail={video.thumbnailUrl}
                                category={video.category}
                                views={video.views ?? 0}
                                uploadedAt={video.createdAt}
                            />
                        ))}
                    </div>

                    {!selectedCategory && totalPages > 1 && (
                        <div style={{
                            display: "flex", justifyContent: "center", gap: "12px",
                            marginTop: "32px", paddingBottom: "40px"
                        }}>
                            <button
                                onClick={() => setPage(p => Math.max(0, p - 1))}
                                disabled={page === 0}
                                style={{
                                    padding: "10px 20px", borderRadius: "999px",
                                    border: "1.5px solid rgba(6,182,212,0.3)",
                                    background: "rgba(6,182,212,0.08)", color: "#0891b2",
                                    cursor: page === 0 ? "not-allowed" : "pointer",
                                    opacity: page === 0 ? 0.4 : 1, fontFamily: "inherit",
                                    fontSize: "0.88rem", fontWeight: 600
                                }}
                            >
                                Previous
                            </button>
                            <span style={{
                                padding: "10px 16px", color: "rgba(255,255,255,0.5)",
                                fontSize: "0.88rem", display: "flex", alignItems: "center"
                            }}>
                                Page {page + 1} of {totalPages}
                            </span>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                                disabled={page >= totalPages - 1}
                                style={{
                                    padding: "10px 20px", borderRadius: "999px",
                                    border: "1.5px solid rgba(6,182,212,0.3)",
                                    background: "rgba(6,182,212,0.08)", color: "#0891b2",
                                    cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
                                    opacity: page >= totalPages - 1 ? 0.4 : 1, fontFamily: "inherit",
                                    fontSize: "0.88rem", fontWeight: 600
                                }}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}

export default Home
