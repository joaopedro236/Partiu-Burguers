import "./StylesGlobals/reset.css"
import "./StylesGlobals/root.css"
import "./StylesGlobals/assets.css"
import { useEffect, useState } from "react"
import Cart from "./Components/Cart/Cart.jsx"
import Orders from "./Components/Orders/Orders.jsx"
import cartRequest from "./Requisitions/cartRequest.jsx"
import getOrder from "./Requisitions/getOrder.jsx"
import { getCartItems } from "./utils/cartStorage.js"

function App() {
  const [orders, setOrders] = useState([])
  const [orderCart, setOrderCart] = useState([])
  const [cartItems, setCartItems] = useState(getCartItems)
  const [cartActive, setCartActive] = useState(false)

  useEffect(() => {
    getOrder(setOrders)
    cartRequest({ setOrderCart })
  }, [])

  return (
    <>
      <Orders
        orders={orders}
        cartItems={cartItems}
        setCartItems={setCartItems}
        setOrderCart={setOrderCart}
        cartRequest={cartRequest}
        cartActive={cartActive}
        setCartActive={setCartActive}
      />
      <Cart
        orderCart={orderCart}
        setCartItems={setCartItems}
        setOrderCart={setOrderCart}
        cartRequest={cartRequest}
        cartActive={cartActive}
        setCartActive={setCartActive}
      />
    </>
  )
}

export default App
