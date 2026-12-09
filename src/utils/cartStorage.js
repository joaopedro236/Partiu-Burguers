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

        let comboSnackSelections
        if (isCartItem && item.comboSnackSelections !== undefined) {
            if (!Array.isArray(item.comboSnackSelections)) {
                throw new TypeError('O carrinho salvo contém escolhas de lanche inválidas.')
            }

            comboSnackSelections = item.comboSnackSelections.map(selection => {
                if (!Array.isArray(selection)) {
                    throw new TypeError('O carrinho salvo contém uma escolha de lanche inválida.')
                }

                const selectedSnackIds = selection.map(Number)
                if (selectedSnackIds.some(snackId => !Number.isInteger(snackId) || snackId < 1)) {
                    throw new TypeError('O carrinho salvo contém uma escolha de lanche inválida.')
                }
                return selectedSnackIds
            })
        } else if (isCartItem && item.selectedSnackIds !== undefined) {
            if (!Array.isArray(item.selectedSnackIds)) {
                throw new TypeError('O carrinho salvo contém uma escolha de lanche inválida.')
            }

            const selectedSnackIds = item.selectedSnackIds.map(Number)
            if (selectedSnackIds.some(snackId => !Number.isInteger(snackId) || snackId < 1)) {
                throw new TypeError('O carrinho salvo contém uma escolha de lanche inválida.')
            }
            comboSnackSelections = Array.from({ length: quantity }, () => selectedSnackIds)
        }

        const existingItem = quantitiesById.get(id)
        quantitiesById.set(id, {
            quantity: (existingItem?.quantity ?? 0) + quantity,
            ...(comboSnackSelections !== undefined
                ? {
                    comboSnackSelections: [
                        ...(existingItem?.comboSnackSelections ?? []),
                        ...comboSnackSelections
                    ]
                }
                : existingItem?.comboSnackSelections !== undefined
                    ? { comboSnackSelections: existingItem.comboSnackSelections }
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
