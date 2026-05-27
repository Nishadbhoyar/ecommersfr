import { Link, useNavigate } from "react-router-dom";

function Orders() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };
  return (
    <div className="dashboard">
      <div className="sidebar">
        <h2>Admin Panel</h2>
        <ul>
          <li><Link to="/admin">📊 Dashboard</Link></li>
          <li><Link to="/admin/products">📦 Products</Link></li>
          <li><Link to="/admin/users">👥 Users</Link></li>
          <li onClick={handleLogout} style={{ cursor: "pointer" }}>🚪 Logout</li>
        </ul>
      </div>
      <div className="main-content">
        <div className="top-section"><h1>Orders</h1></div>
        <div className="empty-state">
          <p>Order management is not yet implemented in the backend.</p>
        </div>
      </div>
    </div>
  );
}

export default Orders;
