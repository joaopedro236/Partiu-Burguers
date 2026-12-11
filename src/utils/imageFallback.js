
let manifestPromise

async function getImageManifest() {
    if (!manifestPromise) {
        manifestPromise = fetch('/fotos/manifest.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Não foi possível carregar o manifest')
                }
                return response.json()
            })
            .catch(error => {
                console.error('Erro ao carregar manifest:', error)
                manifestPromise = null
                return {}
            })
    }

    return manifestPromise
}

export async function handleImageFallback(event, productId) {
    const image = event.currentTarget

    if (image.dataset.localFallbackAttempted === 'true') return

    image.dataset.localFallbackAttempted = 'true'

    const manifest = await getImageManifest()
    const localPath = manifest[String(productId)]

    if (localPath) {
        image.src = localPath
    } else {
        console.warn(`Imagem local não encontrada para o produto ${productId}`)
        image.src = '/fotos/sem-imagem.png'
    }
}
