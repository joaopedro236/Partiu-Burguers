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

        quantitiesById.set(id, (quantitiesById.get(id) ?? 0) + quantity)
    }

    const cartItems = Array.from(quantitiesById, ([id, quantity]) => ({ id, quantity }))
    localStorage.setItem('cart', JSON.stringify(cartItems))

    return cartItems
}

export function saveCartItems(cartItems) {
    localStorage.setItem('cart', JSON.stringify(cartItems))
}
