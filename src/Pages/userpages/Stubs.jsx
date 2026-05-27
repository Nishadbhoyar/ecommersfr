import { Link, useNavigate } from "react-router-dom";

export function MyOrders() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };
  return (
    <div className="dashboard">
      <div className="sidebar">
        <h2>ShopEase</h2>
        <ul>
          <li><Link to="/user">🏠 Shop</Link></li>
          <li><Link to="/user/cart">🛒 My Cart</Link></li>
          <li><Link to="/user/profile">👤 Profile</Link></li>
          <li onClick={handleLogout} style={{ cursor: "pointer" }}>🚪 Logout</li>
        </ul>
      </div>
      <div className="main-content">
        <div className="top-section"><h1>My Orders</h1></div>
        <div className="empty-state">
          <p>Order history is not yet available — backend doesn't expose an orders endpoint.</p>
          <Link to="/user" className="btn-primary-link">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}

export function Wishlist() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };
  return (
    <div className="dashboard">
      <div className="sidebar">
        <h2>ShopEase</h2>
        <ul>
          <li><Link to="/user">🏠 Shop</Link></li>
          <li><Link to="/user/cart">🛒 My Cart</Link></li>
          <li><Link to="/user/profile">👤 Profile</Link></li>
          <li onClick={handleLogout} style={{ cursor: "pointer" }}>🚪 Logout</li>
        </ul>
      </div>
      <div className="main-content">
        <div className="top-section"><h1>Wishlist</h1></div>
        <div className="empty-state">
          <p>Wishlist is not yet implemented in the backend.</p>
          <Link to="/user" className="btn-primary-link">Browse Products</Link>
        </div>
      </div>
    </div>
  );
}
