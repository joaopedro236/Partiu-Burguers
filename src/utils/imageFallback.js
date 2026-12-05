let manifestPromise

async function getImageManifest() {
    if (!manifestPromise) {
        manifestPromise = fetch('/fotos/manifest.json')
            .then(response => response.ok ? response.json() : {})
            .catch(() => ({}))
    }
    return manifestPromise
}

export async function handleImageFallback(event, productId) {
    const image = event.currentTarget
    if (image.dataset.localFallbackAttempted === 'true') return

    image.dataset.localFallbackAttempted = 'true'
    const manifest = await getImageManifest()
    const localPath = manifest[String(productId)]
    if (localPath) image.src = localPath
}
