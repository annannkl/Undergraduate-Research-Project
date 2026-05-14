import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import VideoCard from "../components/VideoCard"
import { apiFetch } from "../services/api"

function Search() {
    const [searchParams] = useSearchParams()
    const query = searchParams.get("q")
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        if (!query) return
        setLoading(true)
        setError("")
        apiFetch(`/videos/search?query=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(data => setResults(data))
            .catch(() => setError("Failed to search. Please try again."))
            .finally(() => setLoading(false))
    }, [query])

    return (
        <div className="home">
            <div className="home-header">
                <span className="home-label">Search Results</span>
                <h2>"{query}"</h2>
            </div>
            {loading ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: "rgba(255,255,255,0.3)" }}>
                    Searching...
                </div>
            ) : error ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: "#ef4444" }}>
                    {error}
                </div>
            ) : results.length === 0 ? (
                <p style={{ color: "rgba(255,255,255,0.3)", fontStyle: "italic" }}>
                    No videos found for "{query}"
                </p>
            ) : (
                <div className="video-grid">
                    {results.map((video) => (
                        <VideoCard
                            key={video.id}
                            id={video.id}
                            title={video.title}
                            channel={video.channel || video.uploadedBy?.username}
                            videoUrl={video.videoUrl}
                            thumbnail={video.thumbnailUrl}
                            category={video.category}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export default Search
