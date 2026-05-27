import { Routes, Route } from "react-router-dom";

// Removed "assets/" and matched the capital "C" in Components
import Navbar from "./Components/Navbar";

// Removed "assets/" and matched the capital "P" in Pages
import Home from "./Pages/Home";
import Login from "./Pages/Login";
import Register from "./Pages/Register";

// User Pages
import UserDashboard from "./Pages/userpages/UserDashboard";
import Cart from "./Pages/userpages/Cart";
import Profile from "./Pages/userpages/Profile";
import { MyOrders, Wishlist } from "./Pages/userpages/Stubs";

// Admin Pages
import AdminDashboard from "./Pages/adminpages/AdminDashboard";
import Products from "./Pages/adminpages/Products";
import Orders from "./Pages/adminpages/Orders";
import Users from "./Pages/adminpages/Users";
import Analytics from "./Pages/adminpages/Analytics";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* USER */}
        <Route path="/user" element={<UserDashboard />} />
        <Route path="/user/cart" element={<Cart />} />
        <Route path="/user/profile" element={<Profile />} />
        <Route path="/user/orders" element={<MyOrders />} />
        <Route path="/user/wishlist" element={<Wishlist />} />

        {/* ADMIN */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/products" element={<Products />} />
        <Route path="/admin/orders" element={<Orders />} />
        <Route path="/admin/users" element={<Users />} />
        <Route path="/admin/analytics" element={<Analytics />} />
      </Routes>
    </>
  );
}

export default App;