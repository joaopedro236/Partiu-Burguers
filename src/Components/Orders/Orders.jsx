import { useCallback, useRef, useState } from 'react'
import './Orders.css'
import { saveCartItems } from '../../utils/cartStorage.js'
import Alert from '../Alert/Alert.jsx'
import ProductImage from '../ProductImage/ProductImage.jsx'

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

export default function Orders({
    orders,
    cartItems,
    setCartItems,
    setOrderCart,
    cartRequest,
    cartActive,
    setCartActive
}) {
    const categoryOrder = [
        'Tradicional',
        'Combo Tradicional',
        'Artesanal',
        'Combo Artesanal',
        'Porção',
        'Bebida'
    ]
    const [selectedSnacksByOrder, setSelectedSnacksByOrder] = useState({})
    const [snackOrderId, setSnackOrderId] = useState(null)
    const [alert, setAlert] = useState(null)
    const alertId = useRef(0)
    const dismissAlert = useCallback(() => setAlert(null), [])
    const cartQuantity = cartItems.reduce((quantity, item) =>
        quantity + Number(item.quantity || 0), 0)
    const types = categoryOrder.filter(type =>
        orders.some(order => order.type === type)
    )
    const getSelectedSnacks = order => selectedSnacksByOrder[order.id] ?? []
    const getSnackType = snack => {
        const type = String(snack?.type ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        return type.includes('bebida') ? 'bebida' : 'lanche'
    }
    const getSnackTypes = order => [...new Set(order.snacks.map(getSnackType))]
    const getSelectionType = (order, index) => {
        const selectedId = getSelectedSnacks(order)[index]
        if (selectedId) {
            const selectedSnack = order.snacks.find(snack => Number(snack.id) === Number(selectedId))
            return selectedSnack ? getSnackType(selectedSnack) : null
        }
        const types = getSnackTypes(order)
        return types.length === 1 ? types[0] : null
    }
    const getComboChoiceTitle = order => {
        const types = getSnackTypes(order)
        if (types.length === 1) return types[0] === 'bebida' ? 'Escolha as bebidas do combo' : 'Escolha os lanches do combo'
        return 'Escolha os lanches/bebidas do combo'
    }
    const getOrderButtonLabel = order => {
        if (!Array.isArray(order.snacks) || order.snacks.length === 0) {
            return 'Adicionar ao carrinho'
        }

        const types = getSnackTypes(order)
        if (types.length === 1 && types[0] === 'bebida') return 'Escolher bebida'
        if (types.length === 1 && types[0] === 'lanche') return 'Escolher lanche'
        return 'Escolher lanche/bebida'
    }
    const getRequiredSnackCount = order => {
        const quantity = Number(order.quantity_of_snacks)
        return Number.isInteger(quantity) && quantity > 0 ? quantity : 1
    }
    const hasRequiredSnacks = order =>
        !Array.isArray(order.snacks) ||
        order.snacks.length === 0 ||
        getSelectedSnacks(order).length === getRequiredSnackCount(order) &&
        getSelectedSnacks(order).every(Boolean)

    const addToCart = id => {
        const order = orders.find(item => item.id === id)
        const selectedSnackIds = Array.isArray(order?.snacks) && order.snacks.length > 0
            ? getSelectedSnacks(order).map(Number)
            : undefined
        const existingItem = cartItems.find(item => item.id === id)
        const updatedCart = existingItem
            ? cartItems.map(item => item.id === id
                ? {
                    ...item,
                    quantity: item.quantity + 1,
                    ...(selectedSnackIds !== undefined
                        ? {
                            comboSnackSelections: [
                                ...(item.comboSnackSelections ?? []),
                                selectedSnackIds
                            ]
                        }
                        : {})
                }
                : item)
            : [
                ...cartItems,
                {
                    id,
                    quantity: 1,
                    ...(selectedSnackIds !== undefined
                        ? { comboSnackSelections: [selectedSnackIds] }
                        : {})
                }
            ]

        saveCartItems(updatedCart)
        setCartItems(updatedCart)

        cartRequest({ setOrderCart })
        setAlert({
            id: ++alertId.current,
            message: `${order.name.trim()} adicionado ao carrinho!`
        })
    }

    const snackOrder = orders.find(order => order.id === snackOrderId)

    return (
        <>
            {alert && (
                <Alert
                    key={alert.id}
                    message={alert.message}
                    onDismiss={dismissAlert}
                />
            )}
            <section className="orders">
                <header className="menu-navbar">
                    <h1 className="title">Cardápio</h1>
                    <button
                        type="button"
                        aria-label={`Abrir carrinho, ${cartQuantity} ${cartQuantity === 1 ? 'item' : 'itens'}`}
                        aria-expanded={cartActive}
                        onClick={() => setCartActive(previous => !previous)}
                        className="iconCart-trigger z-999"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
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
                </header>
                {types.map(type => (
                    <div key={type} className="order-category">
                        <h1>{type}</h1>

                        <div className="order-list">
                            {orders
                                .filter(order => order.type === type)
                                .sort(compareByDisplayOrder)
                                .map(order => (
                                    <div className="order" key={order.id}>
                                        <ProductImage productId={order.id} src={order.image_url} alt={order.name} />

                                        <div className="order-info">
                                            <h1>{order.name}</h1>
                                            <p>{order.description}</p>
                                            <p>R${order.price}</p>
                                            <div className="order-button">
                                                <button
                                                    onClick={() => {
                                                        if (Array.isArray(order.snacks) && order.snacks.length > 0) {
                                                            setSnackOrderId(order.id)
                                                            return
                                                        }
                                                        addToCart(order.id)
                                                    }}
                                                >
                                                    {getOrderButtonLabel(order)}
                                                </button>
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
                        <h2 id="combo-snack-title">{getComboChoiceTitle(snackOrder)}</h2>
                        <p>{snackOrder.name}</p>
                        {Array.from(
                            { length: getRequiredSnackCount(snackOrder) },
                            (_, index) => (
                                <label key={index}>
                                    {(() => {
                                        const selectionType = getSelectionType(snackOrder, index)
                                        const singular = selectionType === 'bebida' ? 'Bebida' : 'Lanche'
                                        return getRequiredSnackCount(snackOrder) > 1
                                            ? `${singular} ${index + 1}`
                                            : singular
                                    })()}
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
                                        <option value="">
                                            {(() => {
                                                const selectionType = getSelectionType(snackOrder, index)
                                                if (selectionType === 'bebida') return 'Selecione uma bebida'
                                                if (selectionType === 'lanche') return 'Selecione um lanche'
                                                return 'Selecione um lanche/bebida'
                                            })()}
                                        </option>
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

