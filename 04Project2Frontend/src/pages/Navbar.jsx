import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const token = localStorage.getItem("token");

  return (
    <nav className="navbar">
      <Link to="/feed" className="navbar-brand">Pixora</Link>
      <div className="navbar-links">
        {token ? (
          <>
            <Link to="/feed" className={pathname === "/feed" ? "active" : ""}>Feed</Link>
            <Link to="/create-post" className={pathname === "/create-post" ? "active" : ""}>+ New Post</Link>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className={pathname === "/login" ? "active" : ""}>Login</Link>
            <Link to="/register" className={`nav-register ${pathname === "/register" ? "active" : ""}`}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;