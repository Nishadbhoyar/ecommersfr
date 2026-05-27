import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">
      <div className="home-left">
        <h1>Welcome to ShopEase</h1>
        <p>Discover amazing products with the best prices and enjoy a simple online shopping experience.</p>
        <Link to="/login" className="explore-btn">Explore Now</Link>
      </div>
      <div className="home-right">
        <img src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png" alt="shopping" />
      </div>
    </div>
  );
}

export default Home;
