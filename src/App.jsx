import { useState, useEffect } from "react";
import "./App.css";

const menuItems = [
  {
    id: 1,
    name: "Iced Americano",
    price: 65,
    image: "/images/americano.jpg",
  },
  {
    id: 2,
    name: "Cafe Latte",
    price: 70,
    image: "/images/latte.jpg",
  },
  {
    id: 3,
    name: "Cappuccino",
    price: 70,
    image: "/images/cappuccino.jpg",
  },
  {
    id: 4,
    name: "Butter Croissant",
    price: 55,
    image: "/images/croissant.jpg",
  },
];

const buildOrderRequest = ({
  customerName,
  phone,
  orderType,
  cart,
  requestId,
}) => {
  return {
    customerName: customerName.trim(),
    phone: phone.trim(),
    orderType,
    requestId,
    items: cart.map((item) => ({
      id: item.id,
      quantity: item.quantity,
    })),
  };
};

function App() {
  
  const [checkoutError, setCheckoutError] = useState("");
 
  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("tui-cafe-cart");

      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState("pickup");
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [orderHistory, setOrderHistory] = useState(() => {
    try {
      const savedOrders = localStorage.getItem("tui-cafe-demo-orders");

      return savedOrders ? JSON.parse(savedOrders) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("tui-cafe-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("tui-cafe-demo-orders", JSON.stringify(orderHistory));
  }, [orderHistory]);

  const addToCart = (item) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.id === item.id);

      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + 1,
              }
            : cartItem,
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
  };

  const decreaseQuantity = (id) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const totalPrice = cart.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);

  const cartCount = cart.reduce((total, item) => {
    return total + item.quantity;
  }, 0);

  const testOrderFunction = async () => {
    const orderRequest = {
      customerName: "Demo Customer",
      phone: "0812345678",
      orderType: "pickup",
      requestId: crypto.randomUUID(),
      items: [{ id: 1, quantity: 2 }],
    };

    console.log("Sending test order...");

    try {
      const { data, error } = await supabase.functions.invoke("create-order", {
        body: orderRequest,
      });

      if (error) {
        console.error("Function error:", error);

        const errorBody = await error.context?.json?.().catch(() => null);

        console.log("Function response:", errorBody);
        return;
      }

      console.log("Function success:", data);
    } catch (error) {
      console.error("Request failed:", error);
    }
  };

  const handleCheckout = (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      setCheckoutError("Your cart is empty.");
      return;
    }

    if (!customerName.trim() || !/^[0-9]{9,10}$/.test(phone.trim())) {
      setCheckoutError("Please enter a valid name and phone number.");
      return;
    }

    setCheckoutError("");

    // Demo order: does not send data to Supabase
    const newOrder = {
      id: `DEMO-${Date.now()}`,
      customerName: customerName.trim(),
      phone: phone.trim(),
      orderType,
      items: cart.map((item) => ({ ...item })),
      total: totalPrice,
      date: new Date().toLocaleString("th-TH"),
    };

    setConfirmedOrder(newOrder);
    setOrderHistory((previous) => [newOrder, ...previous]);
    setOrderConfirmed(true);
    setCart([]);
  };

  const handleNewOrder = () => {
    setOrderConfirmed(false);
    setConfirmedOrder(null);
    setCustomerName("");
    setPhone("");
    setOrderType("pickup");
  };

  const submitOrderToSupabase = async (orderData) => {
    const { data, error } = await supabase.functions.invoke("create-order", {
      body: orderData,
    });

    if (error) {
      let message = error.message;

      if (error.context?.json) {
        try {
          const details = await error.context.json();
          message = details.error || message;
        } catch {
          // Keep original error message
        }
      }

      throw new Error(message);
    }

    if (!data?.success || !data?.orderId) {
      throw new Error("Order was not saved.");
    }

    return data;
  };

  return (
    <div>
      <nav className="navbar">
        <h2 className="logo">☕ Tui Cafe</h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#menu">Menu</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <a href="#checkout">Checkout</a>
        </div>
      </nav>
      <div className="cart-count">🛒 Cart: ({cartCount})</div>

      <main id="home" className="coffee-home">
        <h1>☕ Tui Coffee Shop</h1>
        <p>Welcome to our coffee shop!</p>
        <p>Fresh coffee, happy moments.</p>

        <a href="#menu" className="menu-btn">
          View Menu
        </a>
      </main>

      <section id="menu" className="menu-section">
        <h2>Our menu</h2>
        <p>Choose your favorite coffee and bakery</p>

        <div className="menu-grid">
          {menuItems.map((item) => (
            <div className="menu-card" key={item.id}>
              <img src={item.image} alt={item.name} className="menu-image" />

              <h3>{item.name}</h3>
              <p>฿{item.price}</p>
              <button className="add-cart-btn" onClick={() => addToCart(item)}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="cart-section" id="cart">
        <h2> 🛒Your Cart ({cartCount})</h2>

        {cart.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <div className="cart-list">
            {cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <span>{item.name}</span>

                <div className="quantity-controls">
                  <button onClick={() => decreaseQuantity(item.id)}>-</button>

                  <span>{item.quantity}</span>

                  <button onClick={() => addToCart(item)}>+</button>
                </div>

                <span>฿{item.price * item.quantity}</span>
              </div>
            ))}

            <h3>Total: ฿{totalPrice}</h3>
          </div>
        )}
      </section>

      <section id="checkout" className="checkout-section">
        <h2>☕ Checkout</h2>
        <p>
          🧪 Portfolio Demo — Orders are saved in your browser only. No real
          purchases.
        </p>

        {orderConfirmed ? (
          <div className="order-success">
            <h3>✅ Demo Order Created!</h3>

            {confirmedOrder && (
              <>
                <p>Order No: {confirmedOrder.id}</p>
                <p>Customer: {confirmedOrder.customerName}</p>
                <p>Phone: {confirmedOrder.phone}</p>
                <p>Pickup at Store</p>
                <p>Date: {confirmedOrder.date}</p>

                <h3>Order Summary</h3>

                {confirmedOrder.items.map((item) => (
                  <div className="order-summary-item" key={item.id}>
                    <span>
                      {item.name} × {item.quantity}{" "}
                    </span>
                    <span>฿{item.price * item.quantity}</span>
                  </div>
                ))}

                <h3>Total: ฿{confirmedOrder.total}</h3>
                <p>☕ Demo only - No real order was placed</p>
                <button className="new-order-btn" onClick={handleNewOrder}>
                  New Order
                </button>
              </>
            )}
          </div>
        ) : (
          <form className="checkout-form" onSubmit={handleCheckout}>
            <label htmlFor="customer-name">Customer Name</label>
            <input
              id="customer-name"
              type="text"
              placeholder="Enter your name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />

            <label htmlFor="customer-phone">Phone Number</label>
            <input
              id="customer-phone"
              type="tel"
              placeholder="0812345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <label htmlFor="order-type">Order Type</label>
            <select
              id="order-type"
              value={orderType}
              onChange={(e) => setOrderType(e.target.value)}
            >
              <option value="pickup">Pickup at Store</option>
            </select>

            <h3>Order Total: ฿{totalPrice}</h3>

            {checkoutError && (
              <p role="alert" className="checkout-error">
                {checkoutError}
              </p>
            )}

            <button type="submit" disabled={cart.length === 0 }>
              Create Demo Order
            </button>
          </form>
        )}
      </section>

      <section className="history-section">
        <h2>📋 Order History</h2>

        {orderHistory.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <div className="history-list">
            {orderHistory.map((order) => (
              <div className="history-card" key={order.id}>
                <h3>Order #{order.id}</h3>
                <p>Customer: {order.customerName}</p>
                <p>Date: {order.date}</p>

                {order.items.map((item) => (
                  <p key={item.id}>
                    {item.name} x {item.quantity}
                  </p>
                ))}

                <strong>Total: ฿{order.total}</strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
