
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

export async function getLocalImagePath(productId) {
    const manifest = await getImageManifest()
    return manifest[String(productId)] ?? null
}
