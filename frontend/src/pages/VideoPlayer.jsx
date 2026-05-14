import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { API_BASE, apiFetch } from "../services/api"
import Avatar from "../components/Avatar"
import "../styles/VideoPlayer.css"

function VideoPlayer() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [video, setVideo] = useState(null)
    const [comments, setComments] = useState([])
    const [likes, setLikes] = useState(0)
    const [liked, setLiked] = useState(false)
    const [newComment, setNewComment] = useState("")
    const [replyTo, setReplyTo] = useState(null)
    const [replyText, setReplyText] = useState("")
    const [recommendations, setRecommendations] = useState([])
    const [copied, setCopied] = useState(false)
    const [bookmarked, setBookmarked] = useState(false)
    const [views, setViews] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [followInfo, setFollowInfo] = useState({ followers: 0, following: 0, isFollowing: false })
    const [followLoading, setFollowLoading] = useState(false)

    useEffect(() => {
        setLoading(true)
        setError("")
        Promise.all([fetchVideo(), fetchComments(), fetchLikes(), fetchRecommendations()])
            .catch(() => setError("Failed to load video data."))
            .finally(() => setLoading(false))
    }, [id])

    useEffect(() => {
        if (video?.uploadedBy?.id) fetchFollowInfo(video.uploadedBy.id)
    }, [video])

    const fetchVideo = async () => {
        const res = await apiFetch(`/videos/${id}`)
        if (!res.ok) throw new Error("Video not found")
        const data = await res.json()
        setVideo(data)
        setViews(data.views ?? 0)
        const viewRes = await apiFetch(`/videos/${id}/view`, { method: "POST" })
        if (viewRes.ok) {
            const viewData = await viewRes.json()
            setViews(viewData.views)
        }
    }

    const fetchComments = async () => {
        const res = await apiFetch(`/comments/${id}`)
        const data = await res.json()
        setComments(data)
    }

    const fetchLikes = async () => {
        const res = await apiFetch(`/likes/${id}`)
        const data = await res.json()
        setLikes(data.likes)
        setLiked(data.liked)
    }

    const fetchRecommendations = async () => {
        const res = await apiFetch("/videos?page=0&size=20")
        const data = await res.json()
        const allVideos = data.content || data
        setRecommendations(allVideos.filter(v => v.id !== parseInt(id)).slice(0, 6))
    }

    const fetchFollowInfo = async (userId) => {
        try {
            const res = await apiFetch(`/follow/${userId}/info`)
            if (res.ok) setFollowInfo(await res.json())
        } catch { /* silent */ }
    }

    const handleLike = async () => {
        const res = await apiFetch(`/likes/${id}`, { method: "POST" })
        if (res.ok) {
            const data = await res.json()
            setLikes(data.likes)
            setLiked(data.liked)
        } else alert("Please login to like.")
    }

    const handleBookmark = async () => {
        const res = await apiFetch(`/bookmarks?videoId=${id}`, { method: "POST" })
        if (res.ok) {
            setBookmarked(true)
            setTimeout(() => setBookmarked(false), 2000)
        } else alert("Please login to bookmark.")
    }

    const handleFollow = async () => {
        if (!user) { alert("Please login to follow."); return }
        setFollowLoading(true)
        const res = await apiFetch(`/follow/${video.uploadedBy.id}`, { method: "POST" })
        if (res.ok) {
            const data = await res.json()
            setFollowInfo(prev => ({ ...prev, followers: data.followers, isFollowing: data.following }))
        }
        setFollowLoading(false)
    }

    const handleComment = async (e) => {
        e.preventDefault()
        if (!newComment.trim()) return
        const res = await apiFetch(`/comments/${id}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: newComment })
        })
        if (res.ok) { setNewComment(""); fetchComments() }
        else alert("Please login to comment.")
    }

    const handleReply = async (parentId) => {
        if (!replyText.trim()) return
        const res = await apiFetch(`/comments/${id}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: replyText, parentId })
        })
        if (res.ok) { setReplyText(""); setReplyTo(null); fetchComments() }
        else alert("Please login to reply.")
    }

    const handleDeleteComment = async (commentId) => {
        if (!confirm("Delete this comment?")) return
        const res = await apiFetch(`/comments/${commentId}/delete`, { method: "DELETE" })
        if (res.ok) fetchComments()
    }

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const topLevel = comments.filter(c => !c.parentId)
    const getReplies = (parentId) => comments.filter(c => c.parentId === parentId)

    if (loading) return (
        <div className="loading" style={{ textAlign: "center", padding: "100px 0", color: "rgba(255,255,255,0.3)" }}>
            Loading video...
        </div>
    )
    if (error) return (
        <div style={{ textAlign: "center", padding: "100px 0", color: "#ef4444" }}>{error}</div>
    )
    if (!video) return null

    const uploaderName = video.channel || video.uploadedBy?.username
    const isOwnVideo = user && video.uploadedBy?.id === user.id

    return (
        <div className="player-page">

            <div className="player-left">

                <button className="back-btn" onClick={() => navigate("/")}>← Back</button>

                <div className="player-wrapper">
                    <video className="video-player" controls autoPlay src={`${API_BASE}${video.videoUrl}`} />
                </div>

                <div className="video-details">

                    <h2>{video.title}</h2>

                    <div className="video-meta">
                        <div className="video-channel-row">
                            <div className="video-channel-info">
                                <Avatar
                                    username={video.uploadedBy?.username}
                                    size={44}
                                    className="channel-avatar"
                                    onClick={() => navigate(`/profile/${video.uploadedBy?.id}`)}
                                />
                                <div>
                                    <span className="video-channel"
                                        onClick={() => navigate(`/profile/${video.uploadedBy?.id}`)}>
                                        {uploaderName}
                                    </span>
                                    <span className="channel-followers">
                                        {followInfo.followers.toLocaleString()} followers
                                    </span>
                                </div>
                            </div>
                            {!isOwnVideo && (
                                <button
                                    className={`follow-btn${followInfo.isFollowing ? " following" : ""}`}
                                    onClick={handleFollow}
                                    disabled={followLoading}
                                >
                                    {followInfo.isFollowing ? "✓ Following" : "+ Follow"}
                                </button>
                            )}
                        </div>

                        <div className="video-stats-row">
                            <span className="video-views">👁 {views.toLocaleString()} views</span>
                            {video.category && (
                                <span className="video-cat-badge">{video.category}</span>
                            )}
                            {video.createdAt && (
                                <span className="video-date">{new Date(video.createdAt).toLocaleDateString()}</span>
                            )}
                        </div>
                    </div>

                    <div className="video-actions">
                        <button className={`action-btn${liked ? " liked" : ""}`} onClick={handleLike}>
                            {liked ? "❤️" : "🤍"} {likes} {likes === 1 ? "Like" : "Likes"}
                        </button>
                        <button className={`action-btn${bookmarked ? " bookmarked" : ""}`} onClick={handleBookmark}>
                            {bookmarked ? "✓ Saved!" : "🔖 Save"}
                        </button>
                        <button className="action-btn" onClick={handleShare}>
                            {copied ? "✓ Copied!" : "🔗 Share"}
                        </button>
                    </div>

                    {video.description && (
                        <div className="video-description-box">
                            <p className="video-description">{video.description}</p>
                        </div>
                    )}

                </div>

                {/* Comments */}
                <div className="comments-section">
                    <h3 className="comments-title">
                        {topLevel.length} {topLevel.length === 1 ? "Comment" : "Comments"}
                    </h3>

                    <form className="comment-form" onSubmit={handleComment}>
                        {user && (
                            <Avatar username={user.username} size={36} className="comment-user-avatar" />
                        )}
                        <input
                            type="text"
                            placeholder={user ? "Add a comment..." : "Login to comment..."}
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="comment-input"
                            maxLength={1000}
                        />
                        <button type="submit" className="comment-btn">Post</button>
                    </form>

                    <div className="comment-list">
                        {topLevel.length === 0 ? (
                            <p className="no-comments">No comments yet. Be the first!</p>
                        ) : (
                            topLevel.map((comment) => (
                                <div key={comment.id} className="comment-item">
                                    <div className="comment-avatar">
                                        <Avatar
                                            username={comment.user?.username}
                                            size={36}
                                            onClick={() => navigate(`/profile/${comment.user?.id}`)}
                                        />
                                    </div>
                                    <div className="comment-body">
                                        <span className="comment-username"
                                            onClick={() => navigate(`/profile/${comment.user?.id}`)}>
                                            {comment.user?.username}
                                        </span>
                                        <p className="comment-content">{comment.content}</p>
                                        <div className="comment-actions-row">
                                            <span className="comment-time">
                                                {comment.createdAt && new Date(comment.createdAt).toLocaleString()}
                                            </span>
                                            <button className="reply-btn"
                                                onClick={() => { setReplyTo(replyTo === comment.id ? null : comment.id); setReplyText("") }}>
                                                {replyTo === comment.id ? "Cancel" : "Reply"}
                                            </button>
                                            {user && comment.user?.id === user.id && (
                                                <button className="delete-comment-btn"
                                                    onClick={() => handleDeleteComment(comment.id)}>
                                                    Delete
                                                </button>
                                            )}
                                        </div>

                                        {replyTo === comment.id && (
                                            <div className="reply-form">
                                                <input
                                                    type="text"
                                                    placeholder={`Reply to ${comment.user?.username}...`}
                                                    value={replyText}
                                                    onChange={(e) => setReplyText(e.target.value)}
                                                    className="reply-input"
                                                    maxLength={1000}
                                                    autoFocus
                                                />
                                                <button className="comment-btn"
                                                    onClick={() => handleReply(comment.id)}>
                                                    Reply
                                                </button>
                                            </div>
                                        )}

                                        {getReplies(comment.id).map(reply => (
                                            <div key={reply.id} className="comment-reply">
                                                <div className="comment-avatar small">
                                                    <Avatar
                                                        username={reply.user?.username}
                                                        size={28}
                                                        onClick={() => navigate(`/profile/${reply.user?.id}`)}
                                                    />
                                                </div>
                                                <div className="comment-body">
                                                    <span className="comment-username"
                                                        onClick={() => navigate(`/profile/${reply.user?.id}`)}>
                                                        {reply.user?.username}
                                                    </span>
                                                    <p className="comment-content">{reply.content}</p>
                                                    <div className="comment-actions-row">
                                                        <span className="comment-time">
                                                            {reply.createdAt && new Date(reply.createdAt).toLocaleString()}
                                                        </span>
                                                        {user && reply.user?.id === user.id && (
                                                            <button className="delete-comment-btn"
                                                                onClick={() => handleDeleteComment(reply.id)}>
                                                                Delete
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>

            {/* Sidebar */}
            <div className="player-right">
                <h3 className="recommendations-title">Up Next</h3>
                <div className="recommendations-list">
                    {recommendations.map((rec) => (
                        <div key={rec.id} className="rec-card" onClick={() => navigate(`/watch/${rec.id}`)}>
                            <div className="rec-thumbnail">
                                {rec.thumbnailUrl ? (
                                    <img src={`${API_BASE}${rec.thumbnailUrl}`} alt={rec.title} />
                                ) : (
                                    <div className="rec-placeholder">▶</div>
                                )}
                            </div>
                            <div className="rec-info">
                                <p className="rec-title">{rec.title}</p>
                                <p className="rec-channel"
                                    onClick={(e) => { e.stopPropagation(); navigate(`/profile/${rec.uploadedBy?.id}`) }}>
                                    {rec.channel || rec.uploadedBy?.username}
                                </p>
                                <p className="rec-views">{(rec.views ?? 0).toLocaleString()} views</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    )
}

export default VideoPlayer
