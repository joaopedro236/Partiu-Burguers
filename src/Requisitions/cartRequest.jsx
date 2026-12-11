import { getCartItems } from '../utils/cartStorage.js'

let latestRequestId = 0

export default async function cartRequest({setOrderCart}) {
    const requestId = ++latestRequestId

    try {
        const cart = getCartItems()

        const response = await fetch(`${import.meta.env.VITE_API_URL}/getCart`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ids: cart.map(item => item.id) })
        });
        const data = await response.json()
        if (requestId !== latestRequestId) return

        if(data?.Error){
            console.error(data.Error)
        }
        const latestCart = getCartItems()
        setOrderCart((data.orders || []).map(order => {
            const cartItem = latestCart.find(item => item.id === order.id)
            return {
                ...order,
                quantity: cartItem?.quantity ?? 1,
                comboSnackSelections: cartItem?.comboSnackSelections ?? []
            }
        }))
    }catch(error){
        console.error(error)
    }
}