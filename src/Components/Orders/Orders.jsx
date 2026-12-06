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
    const types = categoryOrder.filter(type =>
        orders.some(order => order.type === type)
    )
    const [cartItems, setCartItems] = useState(getCartItems)
    const addToCart = (id) => {
        if (cartItems.some(item => item.id === id)) return

        const quantityOrder = quantityOrders[id] ?? 1
        if (quantityOrder === 0) return

        const cart = [...cartItems, { id, quantity: quantityOrder }]

        saveCartItems(cart)
        setCartItems(cart)

        cartRequest({ setOrderCart })
    }

    return (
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
                                                onClick={() => addToCart(order.id)}
                                            >
                                                {cartItems.some(item => item.id === order.id)
                                                    ? 'Adicionado ✓'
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
    )
}

