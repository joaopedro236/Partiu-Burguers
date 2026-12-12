import './cart.css'
import { useState } from 'react'
import { getCartItems, saveCartItems } from '../../utils/cartStorage.js'
import ProductImage from '../ProductImage/ProductImage.jsx'

function parsePrice(price) {
    if (typeof price === 'number') {
        return Number.isFinite(price) ? price : 0
    }

    const normalizedPrice = String(price ?? '')
        .replace(/R\$/gi, '')
        .replace(/\s/g, '')

    if (!normalizedPrice) return 0

    const hasComma = normalizedPrice.includes(',')
    const normalizedNumber = hasComma
        ? normalizedPrice.replace(/\./g, '').replace(',', '.')
        : normalizedPrice
    const parsedPrice = Number(normalizedNumber)

    return Number.isFinite(parsedPrice) ? parsedPrice : 0
}

export default function Cart({ orderCart, setCartItems, setOrderCart, cartRequest }) {
    const [cartActive, setCartActive] = useState(false)
    const [observation, setObservation] = useState('')
    const removeFromCart = (id) => {
        const cart = getCartItems()
            .map(item => item.id === id
                ? {
                    ...item,
                    quantity: item.quantity - 1,
                    ...(item.comboSnackSelections
                        ? { comboSnackSelections: item.comboSnackSelections.slice(0, -1) }
                        : {})
                }
                : item)
            .filter(item => item.id !== id || item.quantity > 0)
        saveCartItems(cart)
        setCartItems(cart)
        setOrderCart(prev => prev
            .map(order => order.id === id
                ? { ...order, quantity: order.quantity - 1 }
                : order)
            .filter(order => order.id !== id || order.quantity > 0))
    }
    const total = orderCart.reduce((acc, order) =>
        acc + parsePrice(order.price) * order.quantity, 0)
    const cartQuantity = orderCart.reduce((quantity, order) =>
        quantity + Number(order.quantity || 0), 0)
    const getSelectedSnackNames = (order, selectedSnackIds) => {
        if (!Array.isArray(order.snacks) || order.snacks.length === 0) return []

        return (selectedSnackIds ?? [])
            .map(id => order.snacks.find(snack => Number(snack.id) === Number(id))?.name?.trim())
            .filter(Boolean)
    }
    const getSnackType = snack => {
        const type = String(snack?.type ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        return type.includes('bebida') ? 'bebida' : 'lanche'
    }
    const getComboGroupLabel = (order, selection) => {
        const selectedSnacks = (selection ?? [])
            .map(id => order.snacks?.find(snack => Number(snack.id) === Number(id)))
            .filter(Boolean)
        const types = [...new Set(selectedSnacks.map(getSnackType))]
        if (types.length === 1) return types[0] === 'bebida' ? 'Bebidas do combo' : 'Lanches do combo'
        return 'Lanches/bebidas do combo'
    }
    const getComboSnackGroups = order =>
        (order.comboSnackSelections ?? []).map((selection, index) => {
            const counts = new Map()
            getSelectedSnackNames(order, selection).forEach(name => {
                counts.set(name, (counts.get(name) ?? 0) + 1)
            })

            return {
                number: index + 1,
                snacks: Array.from(counts, ([name, quantity]) =>
                    quantity > 1 ? `${quantity} ${name}` : name)
            }
        })
    const sendWhatsApp = () => {
        const phone = '5511976391353'

        const products = orderCart.map(order => {
            const product = `• ${order.quantity}x *${String(order.name).trim()}*`
            const comboGroups = getComboSnackGroups(order)
                .filter(group => group.snacks.length > 0)
                .map(group => [
                    `  *${getComboGroupLabel(order, (order.comboSnackSelections ?? [])[group.number - 1])} ${group.number}:*`,
                    ...group.snacks.map(snack => `  *${snack}*`)
                ].join('\n'))
            return [product, ...comboGroups].join('\n\n')
        }).join('\n\n')

        const message = `Olá! Gostaria de fazer um pedido.

*Meu pedido:*
${products}


*Observações:*
${observation || 'Nenhuma observação'}

Aguardo confirmação!`

        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

        window.open(url, '_blank')
        localStorage.setItem('cart', JSON.stringify([]))
        setCartItems([])
        setOrderCart([])
    }
    return (
        <>
            <button
                type="button"
                aria-label={`Abrir carrinho, ${cartQuantity} ${cartQuantity === 1 ? 'item' : 'itens'}`}
                aria-expanded={cartActive}
                onClick={() => setCartActive(prev => !prev)}
                className={`${cartActive ? 'fixed' : 'absolute'} top-8 right-5 z-[99] iconCart-trigger`}
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="iconCart"
                >
                    <circle cx="9" cy="21" r="1" />
                    <circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                {cartQuantity > 0 && (
                    <span className="iconCart-count" aria-hidden="true">
                        {cartQuantity > 99 ? '99+' : cartQuantity}
                    </span>
                )}
            </button>
            <section className={`cart z-[98]   ${!cartActive ? 'hidden!' : ''}`}>
                <h1>Meu carrinho</h1>

                {orderCart.length === 0 ? (
                    <p className="cart-empty">Não tem nenhum pedido no carrinho</p>
                ) : (
                    <>
                        <div className="cart-items">
                            {orderCart.map(order => (
                                <div className="cart-item" key={order.id}>
                                    <ProductImage productId={order.id} src={order.image_url} alt={order.name} />

                                    <div className="cart-info">
                                        <h2>{order.quantity} {order.name}</h2>
                                        <p>R$ {parsePrice(order.price).toFixed(2)}</p>
                                        {getComboSnackGroups(order)
                                            .filter(group => group.snacks.length > 0)
                                            .map(group => (
                                                <p key={group.number}>
                                                    {getComboGroupLabel(order, (order.comboSnackSelections ?? [])[group.number - 1])} {group.number}:{group.snacks.map(snack => (
                                                        <span key={snack}>
                                                            <br />
                                                            {snack}
                                                        </span>
                                                    ))}
                                                </p>
                                            ))}
                                    </div>
                                    <button onClick={() => {
                                        removeFromCart(order.id)

                                        cartRequest({ setOrderCart })
                                    }}>X</button>
                                </div>
                            ))}
                        </div>
                        <h2>Total: R$ {total.toFixed(2)}</h2>
                        <textarea
                            name="Observation"
                            className="observation"
                            id="Observation"
                            placeholder="Observações sobre o pedido..."
                            value={observation}
                            onChange={event => setObservation(event.target.value)}
                        />
                        <button onClick={sendWhatsApp} className="buyCart">
                            Chamar no whatsapp
                        </button>
                    </>
                )}
            </section>
        </>
    )
}

