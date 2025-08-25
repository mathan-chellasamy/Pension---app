import React, { useState, useEffect, useRef } from 'react';
import Tamilnadu_logo from '../../assets/Tamil_Nadu_emb.png';
import { FaUser, FaBars, FaTimes } from 'react-icons/fa';
import '../../Styles/Header.css';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // <-- import useNavigate

function Header() {
    
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const phone = location.state?.phone || localStorage.getItem('phone');;
  const navigate = useNavigate(); // <-- initialize navigate

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  const toggleDropdown = (menu) => {
    setActiveDropdown(activeDropdown === menu ? null : menu);
  };

  const handleLogout = () => {
    // Clear any authentication data here if needed
    // localStorage.removeItem('token'); // Uncomment if you use tokens
    setActiveDropdown(null);
    setMenuOpen(false);
    navigate('/'); // Redirect to login page
  };

  // ✅ Close dropdown if clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ✅ Close menu and dropdown when navigating to another page
  useEffect(() => {
    setMenuOpen(false);
    setActiveDropdown(null);
  }, [location]);

  return (
    <header className="nav-container">
      <div className="logo-container">
        <img src={Tamilnadu_logo} alt="Tamil Nadu Logo" />
        <h2 className="site-title">Government Portal</h2>
      </div>

      <nav className={`nav-menu ${menuOpen ? 'active' : ''}`} ref={dropdownRef}>
        <ul>
          <li>
            <Link to="/home" style={{ textDecoration: 'none' ,color:"white"}}>Home</Link>
          </li>

          <li className="dropdown">
            <button
              className="dropdown-toggle"
              onClick={() => toggleDropdown('pension')}
            >
              Pension Form
            </button>
            {activeDropdown === 'pension' && (
              <ul className="dropdown-menu">
                <li>
                  <Link to="/apply" style={{ textDecoration: 'none' }}>
                    Create New
                  </Link>
                </li>
                <li>
                  <Link to="/viewform" style={{ textDecoration: 'none' }}>
                    View Form
                  </Link>
                </li>
              </ul>
            )}
          </li>

          <li className="icon">
            
            <div className="profile-wrapper">
               
              <button
                className="dropdown-toggle profile"
                onClick={() => toggleDropdown('profile')}
              > <span style={{ color: 'white' ,marginRight:"5px"}}>
              {phone ? `Welcome, ${phone}` : 'Welcome'}
            </span>
                <FaUser size={18} color="skyblue" />
              </button>
              {activeDropdown === 'profile' && (
                <ul className="signout-dropdown">
                  <li onClick={handleLogout} style={{ color: 'blue', cursor: 'pointer' }}>
                    Logout
                  </li>
                </ul>
              )}
            </div>
          </li>
        </ul>
      </nav>

      {/* Hamburger */}
      <div className="hamburger" onClick={toggleMenu}>
        {menuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
      </div>
    </header>
  );
}

export default Header;