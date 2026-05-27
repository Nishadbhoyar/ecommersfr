import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) { navigate("/login"); return; }
    setUser(JSON.parse(stored));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) return null;

  return (
    <div className="dashboard">
      {/* SIDEBAR */}
      <div className="sidebar">
        <h2>ShopEase</h2>
        <ul>
          <li><Link to="/user">🏠 Shop</Link></li>
          <li><Link to="/user/cart">🛒 My Cart</Link></li>
          <li className="active-link"><Link to="/user/profile">👤 Profile</Link></li>
          <li onClick={handleLogout} style={{ cursor: "pointer" }}>🚪 Logout</li>
        </ul>
      </div>

      {/* MAIN */}
      <div className="main-content">
        <div className="top-section">
          <h1>My Profile</h1>
        </div>

        <div className="profile-card">
          <div className="profile-avatar">
            {user.name?.charAt(0).toUpperCase()}
          </div>

          <div className="profile-details">
            <div className="profile-field">
              <label>Full Name</label>
              <p>{user.name}</p>
            </div>
            <div className="profile-field">
              <label>Email Address</label>
              <p>{user.email}</p>
            </div>
            <div className="profile-field">
              <label>Phone Number</label>
              <p>{user.phone || "Not provided"}</p>
            </div>
            <div className="profile-field">
              <label>Account Role</label>
              <p><span className="role-badge">{user.role}</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
