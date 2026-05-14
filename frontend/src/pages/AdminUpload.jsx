import { useState, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE, apiFetch } from "../services/api"
import "../styles/Admin.css"

const CATEGORIES = [
    "Entertainment", "Education", "Gaming", "Music", "Sports",
    "News", "Technology", "Travel", "Food", "Other"
]

function AdminUpload() {
    const navigate = useNavigate()
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [channel, setChannel] = useState("")
    const [category, setCategory] = useState("")
    const [videoFile, setVideoFile] = useState(null)
    const [thumbnailFile, setThumbnailFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState("")
    const [error, setError] = useState("")
    const [uploadProgress, setUploadProgress] = useState(0)
    const [uploadStage, setUploadStage] = useState("")
    const [videoDrag, setVideoDrag] = useState(false)
    const [thumbDrag, setThumbDrag] = useState(false)
    const videoRef = useRef()
    const thumbRef = useRef()

    const uploadFileWithProgress = (file, onProgress) => {
        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest()
            const formData = new FormData()
            formData.append("file", file)

            xhr.upload.addEventListener("progress", (e) => {
                if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100))
            })

            xhr.addEventListener("load", () => {
                if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.responseText)
                else reject(new Error(xhr.responseText || "Upload failed"))
            })

            xhr.addEventListener("error", () => reject(new Error("Upload failed")))

            xhr.withCredentials = true
            xhr.open("POST", `${API_BASE}/api/upload`)
            xhr.send(formData)
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError("")
        setSuccess("")
        setUploadProgress(0)

        if (!videoFile) { setError("Please select a video file."); setLoading(false); return }

        const allowedVideoTypes = ["video/mp4", "video/webm", "video/ogg", "video/quicktime"]
        if (!allowedVideoTypes.includes(videoFile.type)) {
            setError("Invalid video format. Allowed: MP4, WebM, OGG, MOV.")
            setLoading(false); return
        }
        if (videoFile.size > 100 * 1024 * 1024) {
            setError("Video file exceeds 100MB limit.")
            setLoading(false); return
        }

        try {
            setUploadStage("Uploading video...")
            const videoUrl = await uploadFileWithProgress(videoFile, (p) => setUploadProgress(p))

            let thumbnailUrl = null
            if (thumbnailFile) {
                setUploadStage("Uploading thumbnail...")
                setUploadProgress(0)
                thumbnailUrl = await uploadFileWithProgress(thumbnailFile, (p) => setUploadProgress(p))
            }

            setUploadStage("Saving video...")
            setUploadProgress(100)

            const res = await apiFetch("/videos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, description, channel, category, videoUrl, thumbnailUrl, views: 0 })
            })

            if (res.ok) {
                setSuccess("Video uploaded successfully!")
                setTitle(""); setDescription(""); setChannel(""); setCategory("")
                setVideoFile(null); setThumbnailFile(null); setUploadProgress(0); setUploadStage("")
            } else {
                setError("Failed to save video. Try again.")
            }
        } catch (err) {
            setError(err.message || "Upload failed. Please try again.")
        } finally {
            setLoading(false)
            setUploadStage("")
        }
    }

    const handleDrop = (e, type) => {
        e.preventDefault()
        type === "video" ? setVideoDrag(false) : setThumbDrag(false)
        const file = e.dataTransfer.files[0]
        if (!file) return
        if (type === "video") setVideoFile(file)
        else setThumbnailFile(file)
    }

    return (
        <div className="admin-page">

            <div className="admin-header">
                <span className="admin-label">Admin Panel</span>
                <h2>Upload Video</h2>
            </div>

            <button className="back-to-admin" onClick={() => navigate("/admin")}>
                ← Back to Dashboard
            </button>

            <div className="upload-form-wrapper">
                <form className="upload-form" onSubmit={handleSubmit}>

                    <div className="upload-input-group">
                        <label>Video Title *</label>
                        <input type="text" placeholder="Enter video title" value={title}
                            onChange={(e) => setTitle(e.target.value)} required />
                    </div>

                    <div className="upload-input-group">
                        <label>Channel Name *</label>
                        <input type="text" placeholder="Enter channel name" value={channel}
                            onChange={(e) => setChannel(e.target.value)} required />
                    </div>

                    <div className="upload-input-group">
                        <label>Category</label>
                        <select value={category} onChange={(e) => setCategory(e.target.value)}
                            className="upload-select">
                            <option value="">Select a category</option>
                            {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div className="upload-input-group">
                        <label>Description</label>
                        <textarea placeholder="Enter video description" value={description}
                            onChange={(e) => setDescription(e.target.value)} rows={4} />
                    </div>

                    {/* Video drop zone */}
                    <div className="upload-input-group">
                        <label>Video File * (MP4, WebM, OGG, MOV — max 100MB)</label>
                        <div
                            className={`drop-zone${videoDrag ? " drag-over" : ""}${videoFile ? " has-file" : ""}`}
                            onDragOver={(e) => { e.preventDefault(); setVideoDrag(true) }}
                            onDragLeave={() => setVideoDrag(false)}
                            onDrop={(e) => handleDrop(e, "video")}
                            onClick={() => videoRef.current?.click()}
                        >
                            <input ref={videoRef} type="file"
                                accept="video/mp4,video/webm,video/ogg,video/quicktime"
                                onChange={(e) => setVideoFile(e.target.files[0])} style={{ display: "none" }} />
                            {videoFile ? (
                                <div className="drop-zone-selected">
                                    <span className="drop-zone-icon">🎬</span>
                                    <span className="drop-zone-filename">{videoFile.name}</span>
                                    <span className="drop-zone-size">
                                        {(videoFile.size / 1024 / 1024).toFixed(1)} MB
                                    </span>
                                    <button type="button" className="drop-zone-clear"
                                        onClick={(e) => { e.stopPropagation(); setVideoFile(null) }}>✕</button>
                                </div>
                            ) : (
                                <div className="drop-zone-idle">
                                    <span className="drop-zone-icon">📁</span>
                                    <p>Drag & drop video here, or click to browse</p>
                                    <span className="drop-zone-hint">MP4, WebM, OGG, MOV up to 100MB</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Thumbnail drop zone */}
                    <div className="upload-input-group">
                        <label>Thumbnail Image (optional)</label>
                        <div
                            className={`drop-zone${thumbDrag ? " drag-over" : ""}${thumbnailFile ? " has-file" : ""}`}
                            onDragOver={(e) => { e.preventDefault(); setThumbDrag(true) }}
                            onDragLeave={() => setThumbDrag(false)}
                            onDrop={(e) => handleDrop(e, "thumb")}
                            onClick={() => thumbRef.current?.click()}
                        >
                            <input ref={thumbRef} type="file"
                                accept="image/jpeg,image/png,image/gif,image/webp"
                                onChange={(e) => setThumbnailFile(e.target.files[0])} style={{ display: "none" }} />
                            {thumbnailFile ? (
                                <div className="drop-zone-selected">
                                    <span className="drop-zone-icon">🖼️</span>
                                    <span className="drop-zone-filename">{thumbnailFile.name}</span>
                                    <button type="button" className="drop-zone-clear"
                                        onClick={(e) => { e.stopPropagation(); setThumbnailFile(null) }}>✕</button>
                                </div>
                            ) : (
                                <div className="drop-zone-idle">
                                    <span className="drop-zone-icon">🖼️</span>
                                    <p>Drag & drop thumbnail, or click to browse</p>
                                    <span className="drop-zone-hint">JPG, PNG, GIF, WebP</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Progress bar */}
                    {loading && (
                        <div className="upload-progress-wrapper">
                            <div className="upload-progress-label">{uploadStage}</div>
                            <div className="upload-progress-bar">
                                <div className="upload-progress-fill" style={{ width: `${uploadProgress}%` }} />
                            </div>
                            <span className="upload-progress-pct">{uploadProgress}%</span>
                        </div>
                    )}

                    {error && <p className="upload-error">{error}</p>}
                    {success && <p className="upload-success">{success}</p>}

                    <button type="submit" className="upload-btn" disabled={loading}>
                        {loading ? `${uploadStage || "Uploading..."}` : "🚀 Upload Video"}
                    </button>

                </form>
            </div>

        </div>
    )
}

export default AdminUpload
