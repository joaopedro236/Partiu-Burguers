import { useState } from 'react'
import './Orders.css'
import { handleImageFallback } from '../../utils/imageFallback.js'
import { getCartItems, saveCartItems } from '../../utils/cartStorage.js'

function compareByDisplayOrder(first, second) {
    const firstOrder = Number(first.display_order)
    const secondOrder = Number(second.display_order)
    const firstHasOrder = Number.isFinite(firstOrder)
    const secondHasOrder = Number.isFinite(secondOrder)

    if (firstHasOrder && secondHasOrder && firstOrder !== secondOrder) {
        return firstOrder - secondOrder
    }
    if (firstHasOrder !== secondHasOrder) {
        return firstHasOrder ? -1 : 1
    }
    return Number(first.id) - Number(second.id)
}

export default function Orders({ orders, setOrderCart, cartRequest }) {
    const categoryOrder = [
        'Tradicional',
        'Artesanal',
        'Combo Tradicional',
        'Combo Artesanal',
        'Porção',
        'Bebida'
    ]
    const [quantityOrders, setQuantityOrders] = useState({})
    const [selectedSnacksByOrder, setSelectedSnacksByOrder] = useState({})
    const [snackOrderId, setSnackOrderId] = useState(null)
    const types = categoryOrder.filter(type =>
        orders.some(order => order.type === type)
    )
    const [cartItems, setCartItems] = useState(getCartItems)
    const getSelectedSnacks = order => selectedSnacksByOrder[order.id] ?? []
    const getRequiredSnackCount = order => {
        const quantity = Number(order.quantity_of_snacks)
        return Number.isInteger(quantity) && quantity > 0 ? quantity : 1
    }
    const hasRequiredSnacks = order =>
        !Array.isArray(order.snacks) ||
        order.snacks.length === 0 ||
        getSelectedSnacks(order).length === getRequiredSnackCount(order) &&
            getSelectedSnacks(order).every(Boolean)

    const addToCart = (id) => {
        if (cartItems.some(item => item.id === id)) return

        const quantityOrder = quantityOrders[id] ?? 1
        if (quantityOrder === 0) return

        const order = orders.find(item => item.id === id)
        const cartItem = {
            id,
            quantity: quantityOrder,
            ...(Array.isArray(order?.snacks) && order.snacks.length > 0
                ? { selectedSnackIds: getSelectedSnacks(order).map(Number) }
                : {})
        }
        const cart = [...cartItems, cartItem]

        saveCartItems(cart)
        setCartItems(cart)

        cartRequest({ setOrderCart })
    }

    const snackOrder = orders.find(order => order.id === snackOrderId)

    return (
        <>
        <section className="orders">
            <h1 className="title">Cardapio</h1>

            {types.map(type => (
                <div key={type} className="order-category">
                    <h1>{type}</h1>

                    <div className="order-list">
                        {orders
                            .filter(order => order.type === type)
                            .sort(compareByDisplayOrder)
                            .map(order => (
                                <div className="order" key={order.id}>
                                    <img src={order.image_url} alt={order.name} onError={event => handleImageFallback(event, order.id)} />

                                    <div className="order-info">
                                        <h1>{order.name}</h1>
                                        <p>{order.description}</p>
                                        <p>R${order.price}</p>
                                        <div className="order-button">
                                            <button
                                                disabled={
                                                    cartItems.some(item => item.id === order.id) ||
                                                    (quantityOrders[order.id] ?? 1) === 0
                                                }
                                                onClick={() => {
                                                    if (Array.isArray(order.snacks) && order.snacks.length > 0) {
                                                        setSnackOrderId(order.id)
                                                        return
                                                    }
                                                    addToCart(order.id)
                                                }}
                                            >
                                                {cartItems.some(item => item.id === order.id)
                                                    ? 'Adicionado ✓'
                                                    : Array.isArray(order.snacks) && order.snacks.length > 0
                                                        ? 'Escolher lanche'
                                                        : 'Adicionar ao carrinho'}
                                            </button>
                                            <input 
                                                type="number" 
                                                name={`quantityOrder-${order.id}`} 
                                                id={`quantityOrder-${order.id}`} 
                                                className="quantityOrder" 
                                                defaultValue="1" 
                                                placeholder='Quantidade'
                                                value={quantityOrders[order.id] ?? 1}
                                                onChange={(e) => setQuantityOrders(prev => {
                                                    const quantity = parseInt(e.target.value, 10)
                                                    return {
                                                        ...prev,
                                                        [order.id]: Number.isNaN(quantity)
                                                            ? 0
                                                            : Math.max(0, quantity)
                                                    }
                                                })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            ))}
        </section>
        {snackOrder && (
            <div
                className="combo-snack-backdrop"
                onClick={event => {
                    if (event.target === event.currentTarget) setSnackOrderId(null)
                }}
            >
                <div
                    className="combo-snack-card"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="combo-snack-title"
                >
                    <h2 id="combo-snack-title">Escolha os lanches do combo</h2>
                    <p>{snackOrder.name}</p>
                    {Array.from(
                        { length: getRequiredSnackCount(snackOrder) },
                        (_, index) => (
                            <label key={index}>
                                {getRequiredSnackCount(snackOrder) > 1
                                    ? `Lanche ${index + 1}`
                                    : 'Lanche'}
                                <select
                                    value={getSelectedSnacks(snackOrder)[index] ?? ''}
                                    onChange={event => {
                                        const selectedSnacks = [...getSelectedSnacks(snackOrder)]
                                        selectedSnacks[index] = event.target.value
                                        setSelectedSnacksByOrder(previous => ({
                                            ...previous,
                                            [snackOrder.id]: selectedSnacks
                                        }))
                                    }}
                                >
                                    <option value="">Selecione um lanche</option>
                                    {snackOrder.snacks.map(snack => (
                                        <option key={snack.id} value={snack.id}>
                                            {snack.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )
                    )}
                    <div className="combo-snack-actions">
                        <button type="button" onClick={() => setSnackOrderId(null)}>
                            Cancelar
                        </button>
                        <button
                            type="button"
                            disabled={!hasRequiredSnacks(snackOrder)}
                            onClick={() => {
                                addToCart(snackOrder.id)
                                setSnackOrderId(null)
                            }}
                        >
                            Adicionar ao carrinho
                        </button>
                    </div>
                </div>
            </div>
        )}
        </>
    )
}

