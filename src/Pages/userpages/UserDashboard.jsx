import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/api";

function UserDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [cartMsg, setCartMsg] = useState({});
  const [payLoading, setPayLoading] = useState(false);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchProducts();
  }, []);

  useEffect(() => {
    let list = products;
    if (category !== "All") list = list.filter((p) => p.category === category);
    if (search.trim()) list = list.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase())
    );
    setFiltered(list);
  }, [search, category, products]);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/user/api/GetAllProduct");
      setProducts(res.data);
      setFiltered(res.data);
    } catch {
      console.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId) => {
    try {
      await api.post("/user/api/cart/add", { productId, quantity: 1 });
      setCartMsg((prev) => ({ ...prev, [productId]: "Added!" }));
      setTimeout(() => setCartMsg((prev) => ({ ...prev, [productId]: "" })), 2000);
    } catch {
      setCartMsg((prev) => ({ ...prev, [productId]: "Failed" }));
    }
  };

  const handleBuyNow = async (product) => {
    if (!user) { navigate("/login"); return; }
    setPayLoading(true);
    try {
      const res = await api.post("/api/payment/createOrder", {
        customerId: String(user.id),
        customerEmail: user.email,
        customerPhone: user.phone || "9999999999",
        amount: product.price,
      });

      const { payment_session_id } = res.data;
      if (!payment_session_id) { alert("Payment session could not be created."); return; }

      const cashfree = window.Cashfree({ mode: "sandbox" });
      cashfree.checkout({
        paymentSessionId: payment_session_id,
        returnUrl: "http://localhost:5173/user",
      });
    } catch (err) {
      alert("Payment initialization failed.");
    } finally {
      setPayLoading(false);
    }
  };

  const categories = ["All", ...new Set(products.map((p) => p.category).filter(Boolean))];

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
          <li className="active-link"><Link to="/user">🏠 Shop</Link></li>
          <li><Link to="/user/cart">🛒 My Cart</Link></li>
          <li><Link to="/user/profile">👤 Profile</Link></li>
          <li onClick={handleLogout} style={{ cursor: "pointer" }}>🚪 Logout</li>
        </ul>
      </div>

      {/* MAIN */}
      <div className="main-content">
        <div className="top-section">
          <h1>Welcome, {user?.name} 👋</h1>
          <input
            className="search-box"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Category Filter */}
        <div className="category-filter">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`cat-btn ${category === cat ? "cat-active" : ""}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-state">Loading products...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">No products found.</div>
        ) : (
          <div className="product-grid">
            {filtered.map((product) => (
              <div className="product-card" key={product.id}>
                {product.base64 ? (
                  <img
                    src={`data:image/jpeg;base64,${product.base64}`}
                    alt={product.name}
                    className="product-img"
                  />
                ) : (
                  <div className="product-img-placeholder">📦</div>
                )}
                <div className="product-info">
                  <span className="product-category">{product.category}</span>
                  <h3>{product.name}</h3>
                  <p className="product-brand">{product.brand}</p>
                  <p className="product-desc">{product.desc}</p>
                  <div className="product-price-row">
                    <span className="product-price">₹{product.price}</span>
                    {product.mrp && product.mrp !== product.price && (
                      <span className="product-mrp">₹{product.mrp}</span>
                    )}
                  </div>
                  <p className="product-stock">
                    {product.quantity > 0
                      ? `In Stock (${product.quantity})`
                      : "Out of Stock"}
                  </p>
                  <div className="product-actions">
                    <button
                      className="btn-cart"
                      onClick={() => addToCart(product.id)}
                      disabled={product.quantity === 0}
                    >
                      {cartMsg[product.id] || "Add to Cart"}
                    </button>
                    <button
                      className="btn-buy"
                      onClick={() => handleBuyNow(product)}
                      disabled={product.quantity === 0 || payLoading}
                    >
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default UserDashboard;
