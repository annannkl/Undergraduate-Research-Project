function PixelFlowLogo({ size = 36 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="playGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
                <linearGradient id="dotGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#a855f7" />
                </linearGradient>
            </defs>

            {/* Background */}
            <rect width="36" height="36" rx="8" fill="url(#playGrad)" fillOpacity="0.12" />
            <rect width="36" height="36" rx="8" fill="none" stroke="url(#dotGrad)" strokeWidth="1" strokeOpacity="0.3" />

            {/* Pixel dots — top left */}
            <rect x="4" y="4" width="3" height="3" rx="0.5" fill="url(#dotGrad)" opacity="0.9" />
            <rect x="8" y="4" width="3" height="3" rx="0.5" fill="url(#dotGrad)" opacity="0.45" />
            <rect x="4" y="8" width="3" height="3" rx="0.5" fill="url(#dotGrad)" opacity="0.45" />
            <rect x="8" y="8" width="3" height="3" rx="0.5" fill="url(#dotGrad)" opacity="0.2" />

            {/* Pixel dots — bottom right */}
            <rect x="29" y="29" width="3" height="3" rx="0.5" fill="url(#dotGrad)" opacity="0.9" />
            <rect x="25" y="29" width="3" height="3" rx="0.5" fill="url(#dotGrad)" opacity="0.45" />
            <rect x="29" y="25" width="3" height="3" rx="0.5" fill="url(#dotGrad)" opacity="0.45" />
            <rect x="25" y="25" width="3" height="3" rx="0.5" fill="url(#dotGrad)" opacity="0.2" />

            {/* Play button */}
            <polygon points="14,11 14,25 26,18" fill="url(#playGrad)" />
        </svg>
    )
}

export default PixelFlowLogo
