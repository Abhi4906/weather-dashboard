import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/main.css';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <h1>🌤️ Weather Dashboard</h1>
        </div>
        <ul className="nav-menu">
          <li className="nav-item">
            <Link 
              to="/today" 
              className={`nav-link ${location.pathname === '/today' ? 'active' : ''}`}
            >
              Today's Weather
            </Link>
          </li>
          <li className="nav-item">
            <Link 
              to="/range" 
              className={`nav-link ${location.pathname === '/range' ? 'active' : ''}`}
            >
              Historical Range
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;