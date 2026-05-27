import { Link, useNavigate } from "react-router-dom";

function Analytics() {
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
        <div className="top-section"><h1>Analytics</h1></div>
        <div className="empty-state">
          <p>Analytics dashboard — coming soon.</p>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
