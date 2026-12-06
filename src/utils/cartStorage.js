export function getCartItems() {
    const storedCart = JSON.parse(localStorage.getItem('cart') || '[]')

    if (!Array.isArray(storedCart)) {
        throw new TypeError('O carrinho salvo precisa ser uma lista.')
    }

    const quantitiesById = new Map()

    for (const item of storedCart) {
        const isCartItem = typeof item === 'object' && item !== null
        const id = Number(isCartItem ? item.id : item)
        const quantity = isCartItem ? Number(item.quantity) : 1

        if (!Number.isInteger(id) || !Number.isInteger(quantity) || quantity < 1) {
            throw new TypeError('O carrinho salvo contém um produto ou quantidade inválida.')
        }

        let selectedSnackIds
        if (isCartItem && item.selectedSnackIds !== undefined) {
            if (!Array.isArray(item.selectedSnackIds)) {
                throw new TypeError('O carrinho salvo contém uma escolha de lanche inválida.')
            }

            selectedSnackIds = item.selectedSnackIds.map(Number)
            if (selectedSnackIds.some(snackId => !Number.isInteger(snackId) || snackId < 1)) {
                throw new TypeError('O carrinho salvo contém uma escolha de lanche inválida.')
            }
        }

        const existingItem = quantitiesById.get(id)
        quantitiesById.set(id, {
            quantity: (existingItem?.quantity ?? 0) + quantity,
            ...(selectedSnackIds !== undefined
                ? { selectedSnackIds }
                : existingItem?.selectedSnackIds !== undefined
                    ? { selectedSnackIds: existingItem.selectedSnackIds }
                    : {})
        })
    }

    const cartItems = Array.from(quantitiesById, ([id, item]) => ({ id, ...item }))
    localStorage.setItem('cart', JSON.stringify(cartItems))

    return cartItems
}

export function saveCartItems(cartItems) {
    localStorage.setItem('cart', JSON.stringify(cartItems))
}
