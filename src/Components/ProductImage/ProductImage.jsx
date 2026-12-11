import { useEffect, useState } from 'react'
import { getLocalImagePath } from '../../utils/imageFallback.js'

export default function ProductImage({ productId, src, alt }) {
    const [imageSrc, setImageSrc] = useState('')
    const [localSrc, setLocalSrc] = useState(null)

    useEffect(() => {
        let isCurrent = true

        setImageSrc('')
        setLocalSrc(null)
        getLocalImagePath(productId).then(path => {
            if (!isCurrent) return

            setLocalSrc(path)
            setImageSrc(path || src || '')
        })

        return () => {
            isCurrent = false
        }
    }, [productId, src])

    const handleError = () => {
        if (localSrc && imageSrc === localSrc && src && src !== localSrc) {
            setImageSrc(src)
        }
    }

    return (
        <img
            src={imageSrc || undefined}
            alt={alt}
            onError={handleError}
        />
    )
}
