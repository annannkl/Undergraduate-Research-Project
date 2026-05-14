import { useNavigate } from "react-router-dom"
import { API_BASE, getChannelAvatarUrl } from "../services/api"
import Avatar from "./Avatar"
import "../styles/VideoCard.css"

function VideoCard({ id, title, channel, thumbnail, category, views, uploadedAt }) {
    const navigate = useNavigate()

    const formatViews = (v) => {
        if (v >= 1000000) return (v / 1000000).toFixed(1) + "M"
        if (v >= 1000) return (v / 1000).toFixed(1) + "K"
        return v?.toString() ?? "0"
    }

    const formatDate = (d) => {
        if (!d) return ""
        const diff = (Date.now() - new Date(d)) / 1000
        if (diff < 3600) return Math.floor(diff / 60) + "m ago"
        if (diff < 86400) return Math.floor(diff / 3600) + "h ago"
        if (diff < 2592000) return Math.floor(diff / 86400) + "d ago"
        if (diff < 31536000) return Math.floor(diff / 2592000) + "mo ago"
        return Math.floor(diff / 31536000) + "y ago"
    }

    return (
        <div className="vc" onClick={() => navigate(`/watch/${id}`)}>

            {/* Thumbnail */}
            <div className="vc-thumb">
                {thumbnail ? (
                    <img
                        src={`${API_BASE}${thumbnail}`}
                        alt={title}
                        className="vc-img"
                        onError={(e) => { e.target.parentElement.classList.add("vc-thumb--fallback") }}
                    />
                ) : (
                    <div className="vc-placeholder">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <polygon points="5,3 19,12 5,21" />
                        </svg>
                    </div>
                )}
                <div className="vc-overlay">
                    <div className="vc-play">
                        <svg viewBox="0 0 24 24" fill="white">
                            <polygon points="5,3 19,12 5,21" />
                        </svg>
                    </div>
                </div>
                {category && <span className="vc-badge">{category}</span>}
            </div>

            {/* Info row */}
            <div className="vc-body">
                <div className="vc-avatar">
                    <Avatar username={channel} src={getChannelAvatarUrl(channel)} size={36} />
                </div>
                <div className="vc-meta">
                    <h4 className="vc-title">{title}</h4>
                    <p className="vc-channel">{channel}</p>
                    <p className="vc-stats">
                        {formatViews(views)} views
                        {uploadedAt && <span> · {formatDate(uploadedAt)}</span>}
                    </p>
                </div>
            </div>

        </div>
    )
}

export default VideoCard
