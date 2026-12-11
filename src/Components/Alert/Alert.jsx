import { useEffect } from 'react'
import './Alert.css'

export default function Alert({ message, onDismiss }) {
    useEffect(() => {
        const timeoutId = window.setTimeout(onDismiss, 2000)
        return () => window.clearTimeout(timeoutId)
    }, [onDismiss])

    return (
        <div className="app-alert" role="status" aria-live="polite">
            {message}
        </div>
    )
}
