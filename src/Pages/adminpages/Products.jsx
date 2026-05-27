import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/api";

function Products() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Add product form
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({
    brand: "", name: "", desc: "", price: "", quantity: "", category: "",
  });
  const [addImage, setAddImage] = useState(null);
  const [addMsg, setAddMsg] = useState("");
  const [addLoading, setAddLoading] = useState(false);

  // Edit product form
  const [showEditForm, setShowEditForm] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [editMsg, setEditMsg] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "ADMIN") { navigate("/login"); return; }
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/user/api/GetAllProduct");
      setProducts(res.data);
    } catch {
      console.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  // ─── ADD PRODUCT ──────────────────────────────────────────
  const handleAdd = async () => {
    const { brand, name, desc, price, quantity, category } = addForm;
    if (!brand || !name || !desc || !price || !quantity || !category || !addImage) {
      setAddMsg("All fields including image are required.");
      return;
    }
    setAddLoading(true);
    setAddMsg("");
    try {
      const fd = new FormData();
      fd.append("brand", brand);
      fd.append("name", name);
      fd.append("desc", desc);
      fd.append("price", price);
      fd.append("quantity", quantity);
      fd.append("category", category);
      fd.append("image", addImage);

      await api.post("/admin/api/product", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAddMsg("Product added successfully!");
      setAddForm({ brand: "", name: "", desc: "", price: "", quantity: "", category: "" });
      setAddImage(null);
      fetchProducts();
      setTimeout(() => { setShowAddForm(false); setAddMsg(""); }, 1500);
    } catch {
      setAddMsg("Failed to add product.");
    } finally {
      setAddLoading(false);
    }
  };

  // ─── DELETE PRODUCT ───────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/admin/api/product/deleteProduct?id=${id}`);
      fetchProducts();
    } catch {
      alert("Delete failed.");
    }
  };

  // ─── OPEN EDIT FORM ───────────────────────────────────────
  const openEdit = (product) => {
    setEditForm({
      id: product.id,
      brand: product.brand || "",
      name: product.name || "",
      desc: product.desc || "",
      price: product.price || "",
      mrp: product.mrp || "",
      quantity: product.quantity || "",
      category: product.category || "",
    });
    setEditMsg("");
    setShowEditForm(true);
  };

  // ─── SUBMIT EDIT ──────────────────────────────────────────
  const handleUpdate = async () => {
    setEditLoading(true);
    setEditMsg("");
    try {
      const params = new URLSearchParams();
      params.append("brand", editForm.brand);
      params.append("name", editForm.name);
      params.append("desc", editForm.desc);
      params.append("price", editForm.price);
      params.append("mrp", editForm.mrp || editForm.price);
      params.append("quantity", editForm.quantity);
      params.append("category", editForm.category);

      await api.put(`/admin/api/product/updateProduct?id=${editForm.id}`, params, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      setEditMsg("Updated successfully!");
      fetchProducts();
      setTimeout(() => { setShowEditForm(false); setEditMsg(""); }, 1500);
    } catch {
      setEditMsg("Update failed.");
    } finally {
      setEditLoading(false);
    }
  };

  const filtered = products.filter((p) =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.brand?.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase())
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="dashboard">
      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>Admin Panel</h2>
        <ul>
          <li><Link to="/admin">📊 Dashboard</Link></li>
          <li className="active-link"><Link to="/admin/products">📦 Products</Link></li>
          <li><Link to="/admin/users">👥 Users</Link></li>
          <li onClick={handleLogout} style={{ cursor: "pointer" }}>🚪 Logout</li>
        </ul>
      </div>

      {/* MAIN */}
      <div className="main-content">
        <div className="top-section">
          <h1>Products</h1>
          <div style={{ display: "flex", gap: "12px" }}>
            <input
              className="search-box"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="btn-primary" onClick={() => setShowAddForm(true)}>
              + Add Product
            </button>
          </div>
        </div>

        {/* ─── ADD PRODUCT MODAL ─── */}
        {showAddForm && (
          <div className="popup-overlay">
            <div className="popup-box wide-popup">
              <button className="close-btn" onClick={() => setShowAddForm(false)}>✕</button>
              <h3>Add New Product</h3>
              {addMsg && (
                <div className={addMsg.includes("success") ? "form-success" : "form-error"}>
                  {addMsg}
                </div>
              )}
              <div className="form-grid">
                <input placeholder="Brand" value={addForm.brand} onChange={(e) => setAddForm({ ...addForm, brand: e.target.value })} />
                <input placeholder="Product Name" value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} />
                <input placeholder="Category" value={addForm.category} onChange={(e) => setAddForm({ ...addForm, category: e.target.value })} />
                <input placeholder="Price (₹)" type="number" value={addForm.price} onChange={(e) => setAddForm({ ...addForm, price: e.target.value })} />
                <input placeholder="Quantity" type="number" value={addForm.quantity} onChange={(e) => setAddForm({ ...addForm, quantity: e.target.value })} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAddImage(e.target.files[0])}
                  className="file-input"
                />
              </div>
              <textarea
                placeholder="Product Description"
                value={addForm.desc}
                onChange={(e) => setAddForm({ ...addForm, desc: e.target.value })}
                className="form-textarea"
              />
              <button className="btn-primary" onClick={handleAdd} disabled={addLoading}>
                {addLoading ? "Adding..." : "Add Product"}
              </button>
            </div>
          </div>
        )}

        {/* ─── EDIT PRODUCT MODAL ─── */}
        {showEditForm && (
          <div className="popup-overlay">
            <div className="popup-box wide-popup">
              <button className="close-btn" onClick={() => setShowEditForm(false)}>✕</button>
              <h3>Edit Product (ID: {editForm.id})</h3>
              {editMsg && (
                <div className={editMsg.includes("success") ? "form-success" : "form-error"}>
                  {editMsg}
                </div>
              )}
              <div className="form-grid">
                <input placeholder="Brand" value={editForm.brand} onChange={(e) => setEditForm({ ...editForm, brand: e.target.value })} />
                <input placeholder="Product Name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                <input placeholder="Category" value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} />
                <input placeholder="Price (₹)" type="number" value={editForm.price} onChange={(e) => setEditForm({ ...editForm, price: e.target.value })} />
                <input placeholder="MRP (₹)" type="number" value={editForm.mrp} onChange={(e) => setEditForm({ ...editForm, mrp: e.target.value })} />
                <input placeholder="Quantity" type="number" value={editForm.quantity} onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })} />
              </div>
              <textarea
                placeholder="Description"
                value={editForm.desc}
                onChange={(e) => setEditForm({ ...editForm, desc: e.target.value })}
                className="form-textarea"
              />
              <button className="btn-primary" onClick={handleUpdate} disabled={editLoading}>
                {editLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}

        {/* PRODUCTS TABLE */}
        {loading ? (
          <div className="loading-state">Loading products...</div>
        ) : (
          <div className="recent-orders">
            <p style={{ marginBottom: "12px", color: "#666" }}>{filtered.length} products found</p>
            <table>
              <thead>
                <tr>
                  <th>Image</th>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {p.base64 ? (
                        <img
                          src={`data:image/jpeg;base64,${p.base64}`}
                          alt={p.name}
                          style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "6px" }}
                        />
                      ) : (
                        <div style={{ width: "50px", height: "50px", background: "#f0f0f0", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center" }}>📦</div>
                      )}
                    </td>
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
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="btn-edit" onClick={() => openEdit(p)}>Edit</button>
                        <button className="btn-danger-sm" onClick={() => handleDelete(p.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;
