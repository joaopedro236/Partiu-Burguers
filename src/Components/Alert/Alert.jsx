import { useEffect, useState } from 'react'
import './Alert.css'

export default function Alert({ message, onDismiss }) {
    const [isLeaving, setIsLeaving] = useState(false)

    useEffect(() => {
        const leaveTimeoutId = window.setTimeout(() => setIsLeaving(true), 720)
        const dismissTimeoutId = window.setTimeout(onDismiss, 1000)
        return () => {
            window.clearTimeout(leaveTimeoutId)
            window.clearTimeout(dismissTimeoutId)
        }
    }, [onDismiss])

    return (
        <div
            className={`app-alert${isLeaving ? ' app-alert--leaving' : ''}`}
            role="status"
            aria-live="polite"
        >
            <span className="app-alert__icon" aria-hidden="true">✓</span>
            <span className="app-alert__message">{message}</span>
        </div>
    )
}
