import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/api";

function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== "ADMIN") { navigate("/login"); return; }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, userRes] = await Promise.all([
        api.get("/user/api/GetAllProduct"),
        api.get("/user/api/getAll"),
      ]);
      setProducts(prodRes.data);
      setUsers(userRes.data);
    } catch {
      console.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const totalStock = products.reduce((s, p) => s + (p.quantity || 0), 0);
  const categories = new Set(products.map((p) => p.category).filter(Boolean)).size;

  return (
    <div className="dashboard">
      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>Admin Panel</h2>
        <ul>
          <li className="active-link"><Link to="/admin">📊 Dashboard</Link></li>
          <li><Link to="/admin/products">📦 Products</Link></li>
          <li><Link to="/admin/users">👥 Users</Link></li>
          <li onClick={handleLogout} style={{ cursor: "pointer" }}>🚪 Logout</li>
        </ul>
      </div>

      {/* MAIN */}
      <div className="main-content">
        <div className="top-section">
          <h1>Admin Dashboard</h1>
          <span className="admin-badge">Admin: {user?.name}</span>
        </div>

        {loading ? (
          <div className="loading-state">Loading...</div>
        ) : (
          <>
            {/* STAT CARDS */}
            <div className="card-container">
              <div className="card">
                <h2>{products.length}</h2>
                <p>Total Products</p>
              </div>
              <div className="card">
                <h2>{users.filter((u) => u.role !== "ADMIN").length}</h2>
                <p>Registered Users</p>
              </div>
              <div className="card">
                <h2>{totalStock}</h2>
                <p>Items in Stock</p>
              </div>
              <div className="card">
                <h2>{categories}</h2>
                <p>Categories</p>
              </div>
            </div>

            {/* RECENT PRODUCTS TABLE */}
            <div className="recent-orders">
              <h2>Recent Products</h2>
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Brand</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {products.slice(0, 8).map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.name}</td>
                      <td>{p.brand}</td>
                      <td>{p.category}</td>
                      <td>₹{p.price}</td>
                      <td>
                        <span className={p.quantity > 0 ? "badge-green" : "badge-red"}>
                          {p.quantity > 0 ? p.quantity : "Out"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {products.length > 8 && (
                <Link to="/admin/products" className="view-all-link">
                  View all {products.length} products →
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
