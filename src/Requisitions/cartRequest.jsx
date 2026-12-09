import { getCartItems } from '../utils/cartStorage.js'

export default async function cartRequest({setOrderCart}) {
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
        if(data?.Error){
            console.error(data.Error)
        }
        setOrderCart((data.orders || []).map(order => ({
            ...order,
            quantity: cart.find(item => item.id === order.id)?.quantity ?? 1,
            comboSnackSelections: cart.find(item => item.id === order.id)?.comboSnackSelections ?? []
        })))
    }catch(error){
        console.error(error)
    }
}