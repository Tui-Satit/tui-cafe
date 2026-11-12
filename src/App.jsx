import { useState, useEffect } from "react";
import "./App.css";

const menuItems = [
  {
    id: 1,
  name: "Iced Americano",
  price: 65,
  image:"/images/americano.jpg",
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
]
function App() {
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
  const [confirmedOrder, setConfirmedOrder]= useState(null);
  const [orderHistory, setOrderHistory] = useState(() => {
    try {
      const savedOrders = localStorage.getItem("tui-cafe-orders");

      return savedOrders ? JSON.parse(savedOrders) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "tui-cafe-cart",
      JSON.stringify(cart)
    );
  }, [cart])

  useEffect(() => {
    localStorage.setItem(
      "tui-cafe-orders",
      JSON.stringify(orderHistory)
    );
  }, [orderHistory])


  const addToCart = (item) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (cartItem) => cartItem.id === item.id
      );

      if (existingItem) {
        return prevCart.map((cartItem) =>
           cartItem.id === item.id
          ? {
            ...cartItem,
            quantity: cartItem.quantity + 1,
          }
          : cartItem
        );
      }
        return [...prevCart, { ...item, quantity: 1}];
          });
      };

    const decreaseQuantity = (id) => {
      setCart((prevCart) =>
        prevCart
          .map((item) => 
            item.id === id
              ? { ...item, quantity: item.quantity - 1}
               : item
            )
          .filter((item) => item.quantity > 0)
        );
    };
   
  const totalPrice = cart.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);

  const cartCount = cart.reduce((total, item) => {
     return total + item.quantity;
  }, 0);

  const handleCheckout = (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (!customerName.trim() || !phone.trim()) {
      alert("Please enter your name and phone number.");
      return;
    }

    if (!/^[0-9]{9,10}$/.test(phone.trim())) {
      alert("Please enter a valid phone number");
      return;
    }

    const newOrder = {
      id: Date.now(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      orderType,
      items: cart.map((item) => ({ ...item})),
      total: totalPrice,
      date: new Date().toLocaleString("th-TH"),
    };

    setConfirmedOrder(newOrder);

    setOrderHistory((prevOrderes) => [
      newOrder,
      ...prevOrderes,
    ]);

    setOrderConfirmed(true)
    setCart([]);
  }

  const handleNewOrder = () => {
    setOrderConfirmed(false);
    setConfirmedOrder(null)
    setCustomerName("");
    setPhone("");
    setOrderType("pickup");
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
      <div className="cart-count">
          🛒 Cart: ({cartCount})
      </div>

    
    <main id="home" className="coffee-home">
      <h1>☕ Tui Coffee Shop</h1>
      <p>Welcome to our coffee shop!</p>
      <p>Fresh coffee, happy moments.</p>

      <a href="#menu" className="menu-btn">View Menu</a>
    </main>

    <section id="menu" className="menu-section">
      <h2>Our menu</h2>
      <p>Choose your favorite coffee and bakery</p>

      <div className="menu-grid">
        {menuItems.map((item) => (
          <div className="menu-card" key={item.id}>
            <img
              src={item.image}
              alt={item.name}
               className="menu-image"
              />
              
             
            <h3>{item.name}</h3>
            <p>฿{item.price}</p>
            <button
                className="add-cart-btn"
                onClick={() => addToCart(item)}
                >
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
              <button onClick={() => decreaseQuantity(item.id)}>
                -
              </button>

            <span>{item.quantity}</span>

            <button onClick={() => addToCart(item)}>
                +
              </button>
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

      {orderConfirmed? (
        <div className="order-success">
          <h3>✅ Order Confirmed!</h3>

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
                  <span>{item.name} × {item.quantity} </span>
                  <span>฿{item.price * item.quantity}</span>
                </div>
              ))}

              <h3>Total: ฿{confirmedOrder.total}</h3>
              <p>This is a demo order.</p>
              <button className="new-order-btn"
              onClick={handleNewOrder}
              >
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

              <button type="submit" disabled={cart.length === 0}>
                Place Order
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