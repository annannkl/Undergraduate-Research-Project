import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { apiFetch } from "../services/api"
import "../styles/Notifications.css"

const TYPE_ICON = { LIKE: "❤️", COMMENT: "💬", FOLLOW: "👤" }

function timeAgo(dateStr) {
    const diff = (Date.now() - new Date(dateStr)) / 1000
    if (diff < 60) return "just now"
    if (diff < 3600) return Math.floor(diff / 60) + "m ago"
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago"
    if (diff < 2592000) return Math.floor(diff / 86400) + "d ago"
    return Math.floor(diff / 2592000) + "mo ago"
}

function NotificationDropdown() {
    const [open, setOpen] = useState(false)
    const [notifications, setNotifications] = useState([])
    const [unread, setUnread] = useState(0)
    const wrapperRef = useRef(null)
    const navigate = useNavigate()

    useEffect(() => {
        fetchUnreadCount()
        const interval = setInterval(fetchUnreadCount, 30000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (open) fetchNotifications()
    }, [open])

    useEffect(() => {
        const handleClick = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener("mousedown", handleClick)
        return () => document.removeEventListener("mousedown", handleClick)
    }, [])

    const fetchUnreadCount = async () => {
        try {
            const res = await apiFetch("/notifications/unread-count")
            if (res.ok) {
                const data = await res.json()
                setUnread(data.count || 0)
            }
        } catch { /* silent */ }
    }

    const fetchNotifications = async () => {
        try {
            const res = await apiFetch("/notifications")
            if (res.ok) setNotifications(await res.json())
        } catch { /* silent */ }
    }

    const handleMarkAll = async (e) => {
        e.stopPropagation()
        await apiFetch("/notifications/read-all", { method: "PUT" })
        setUnread(0)
        setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }

    const handleItemClick = async (n) => {
        if (!n.read) {
            await apiFetch(`/notifications/${n.id}/read`, { method: "PUT" })
            setUnread(prev => Math.max(0, prev - 1))
            setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))
        }
        if (n.relatedVideoId) navigate(`/watch/${n.relatedVideoId}`)
        setOpen(false)
    }

    return (
        <div className="notif-wrapper" ref={wrapperRef}>
            <button className="notif-bell-btn" onClick={() => setOpen(o => !o)} aria-label="Notifications">
                <svg viewBox="0 0 24 24">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unread > 0 && (
                    <span className="notif-badge">{unread > 99 ? "99+" : unread}</span>
                )}
            </button>

            {open && (
                <div className="notif-dropdown">
                    <div className="notif-header">
                        <h4>Notifications</h4>
                        {notifications.some(n => !n.read) && (
                            <button className="notif-mark-all" onClick={handleMarkAll}>
                                Mark all read
                            </button>
                        )}
                    </div>

                    <div className="notif-list">
                        {notifications.length === 0 ? (
                            <div className="notif-empty">
                                <span>🔔</span>
                                No notifications yet
                            </div>
                        ) : (
                            notifications.map(n => (
                                <div
                                    key={n.id}
                                    className={`notif-item${n.read ? "" : " unread"}`}
                                    onClick={() => handleItemClick(n)}
                                >
                                    <div className={`notif-dot${n.read ? " read" : ""}`} />
                                    <div className="notif-icon">{TYPE_ICON[n.type] || "🔔"}</div>
                                    <div className="notif-body">
                                        <p className="notif-message">{n.message}</p>
                                        <p className="notif-time">{n.createdAt ? timeAgo(n.createdAt) : ""}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default NotificationDropdown
