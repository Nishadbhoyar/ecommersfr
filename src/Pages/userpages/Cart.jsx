import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/api";

function Cart() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payLoading, setPayLoading] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchCart();
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await api.get("/user/api/cart");
      setCartItems(res.data);
    } catch {
      setMsg("Failed to load cart.");
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;
    try {
      await api.put(`/user/api/cart/update?productId=${productId}&quantity=${quantity}`);
      fetchCart();
    } catch {
      setMsg("Update failed.");
    }
  };

  const removeItem = async (productId) => {
    try {
      await api.delete(`/user/api/cart/remove?productId=${productId}`);
      fetchCart();
    } catch {
      setMsg("Remove failed.");
    }
  };

  const clearCart = async () => {
    if (!window.confirm("Clear entire cart?")) return;
    try {
      await api.delete("/user/api/cart/clear");
      setCartItems([]);
    } catch {
      setMsg("Clear failed.");
    }
  };

  const total = cartItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    setPayLoading(true);
    try {
      const res = await api.post("/api/payment/createOrder", {
        customerId: String(user.id),
        customerEmail: user.email,
        customerPhone: user.phone || "9999999999",
        amount: total,
      });

      const { payment_session_id } = res.data;
      if (!payment_session_id) { alert("Payment session failed."); return; }

      const cashfree = window.Cashfree({ mode: "sandbox" });
      cashfree.checkout({
        paymentSessionId: payment_session_id,
        returnUrl: "http://localhost:5173/user",
      });
    } catch {
      alert("Checkout failed. Try again.");
    } finally {
      setPayLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="dashboard">
      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>ShopEase</h2>
        <ul>
          <li><Link to="/user">🏠 Shop</Link></li>
          <li className="active-link"><Link to="/user/cart">🛒 My Cart</Link></li>
          <li><Link to="/user/profile">👤 Profile</Link></li>
          <li onClick={handleLogout} style={{ cursor: "pointer" }}>🚪 Logout</li>
        </ul>
      </div>

      {/* MAIN */}
      <div className="main-content">
        <div className="top-section">
          <h1>My Cart 🛒</h1>
          {cartItems.length > 0 && (
            <button className="btn-danger" onClick={clearCart}>Clear Cart</button>
          )}
        </div>

        {msg && <div className="form-error">{msg}</div>}

        {loading ? (
          <div className="loading-state">Loading cart...</div>
        ) : cartItems.length === 0 ? (
          <div className="empty-state">
            <p>Your cart is empty.</p>
            <Link to="/user" className="btn-primary-link">Browse Products</Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cartItems.map((item) => (
                <div className="cart-card" key={item.cartId}>
                  {item.imageBase64 ? (
                    <img
                      src={`data:image/jpeg;base64,${item.imageBase64}`}
                      alt={item.productName}
                      className="cart-img"
                    />
                  ) : (
                    <div className="cart-img-placeholder">📦</div>
                  )}

                  <div className="cart-item-details">
                    <h3>{item.productName}</h3>
                    <p className="product-brand">{item.brand}</p>
                    <span className="product-category">{item.category}</span>
                    <p className="cart-price">₹{item.price} per item</p>
                    <p className="cart-stock">Stock available: {item.stockAvailable}</p>
                  </div>

                  <div className="cart-item-controls">
                    <div className="qty-control">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >−</button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        disabled={item.quantity >= item.stockAvailable}
                      >+</button>
                    </div>
                    <p className="cart-total-price">₹{item.totalPrice}</p>
                    <button
                      className="btn-remove"
                      onClick={() => removeItem(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ORDER SUMMARY */}
            <div className="cart-summary">
              <h2>Order Summary</h2>
              <div className="summary-rows">
                {cartItems.map((item) => (
                  <div className="summary-row" key={item.cartId}>
                    <span>{item.productName} × {item.quantity}</span>
                    <span>₹{item.totalPrice}</span>
                  </div>
                ))}
              </div>
              <hr />
              <div className="summary-total">
                <strong>Total</strong>
                <strong>₹{total}</strong>
              </div>
              <button
                className="btn-checkout"
                onClick={handleCheckout}
                disabled={payLoading}
              >
                {payLoading ? "Processing..." : "Proceed to Pay"}
              </button>
              <p className="secure-note">🔒 Secured by Cashfree Payments</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
