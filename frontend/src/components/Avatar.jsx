import { useState } from "react"
import { getAvatarUrl } from "../services/api"

function Avatar({ username, src, size = 36, className, style, onClick }) {
    const [failed, setFailed] = useState(false)
    const initial = (username || "?")[0].toUpperCase()
    const imageSrc = src || getAvatarUrl(username)

    const sharedStyle = {
        width: size,
        height: size,
        borderRadius: "50%",
        flexShrink: 0,
        cursor: onClick ? "pointer" : "default",
        ...style,
    }

    if (failed) {
        const colors = ["#0891b2", "#0e7490", "#06b6d4", "#0284c7", "#1d4ed8"]
        const colorIndex = (username || "").charCodeAt(0) % colors.length
        return (
            <div
                className={className}
                onClick={onClick}
                style={{
                    ...sharedStyle,
                    background: `linear-gradient(135deg, ${colors[colorIndex]}, #06b6d4)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: Math.round(size * 0.42),
                    userSelect: "none",
                }}
            >
                {initial}
            </div>
        )
    }

    return (
        <img
            src={imageSrc}
            alt={username || "user"}
            className={className}
            style={{ ...sharedStyle, objectFit: "cover", display: "block" }}
            onClick={onClick}
            onError={() => setFailed(true)}
        />
    )
}

export default Avatar
