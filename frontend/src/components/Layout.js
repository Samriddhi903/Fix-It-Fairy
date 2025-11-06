import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Layout.css';

function Layout({ children }) {
  const location = useLocation();
  const [isSideNavCollapsed, setIsSideNavCollapsed] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const username = user?.username || 'Guest';

  const navItems = [
    { path: '/home', icon: '🏠', label: 'Home' },
    { path: '/editor', icon: '💻', label: 'Editor' },
    { path: '/code-runner', icon: '⚙️', label: 'Code Runner' },
    { path: '/problems', icon: '🧩', label: 'Problems' },
    { path: '/adaptive-learning', icon: '🧠', label: 'Adaptive Learning' },
    { path: '/test-dashboard', icon: '📝', label: 'Quiz' },
    { path: '/visualizer', icon: '📊', label: 'Visualizer' },
    { path: '/leaderboard', icon: '⭐', label: 'Leaderboard' },
    { path: '/profile', icon: '👤', label: 'Profile' }
  ];

  const getCurrentPageTitle = () => {
    const currentItem = navItems.find(item => location.pathname === item.path);
    return currentItem ? currentItem.label : 'Fix It Fairy';
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.body.classList.toggle('dark-mode');
  };

  return (
    <div className={`fairy-layout ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Top Navbar */}
      <nav className="fairy-top-nav">
        <div className="nav-left">
          <div className="fairy-logo">
            <span className="fairy-icon">🧚</span>
            <span className="fairy-brand">Fix It Fairy</span>
          </div>
        </div>

        <div className="nav-center">
          <h1 className="current-page-title">{getCurrentPageTitle()}</h1>
        </div>

        <div className="nav-right">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input 
              type="text" 
              placeholder="Search problems or concepts..." 
              className="search-input"
            />
          </div>

          <button className="icon-button notification-btn">
            <span className="bell-icon">🔔</span>
            <span className="notification-badge">3</span>
          </button>

          <button 
            className="icon-button theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>

          <div className="user-menu-container">
            <button 
              className="user-avatar"
              onClick={() => setShowUserMenu(!showUserMenu)}
            >
              <span className="avatar-icon">👤</span>
              <span className="username">{username}</span>
            </button>
            
            {showUserMenu && (
              <div className="user-dropdown">
                <Link to="/profile" className="dropdown-item">
                  <span>👤</span> Profile
                </Link>
                <Link to="/settings" className="dropdown-item">
                  <span>⚙️</span> Settings
                </Link>
                <button 
                  onClick={() => {
                    localStorage.removeItem('user');
                    localStorage.removeItem('token');
                    window.location.href = '/';
                  }}
                  className="dropdown-item logout-btn"
                >
                  <span>🚪</span> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Side Navigation */}
      <aside className={`fairy-side-nav ${isSideNavCollapsed ? 'collapsed' : ''}`}>
        <button 
          className="collapse-btn"
          onClick={() => setIsSideNavCollapsed(!isSideNavCollapsed)}
          aria-label="Toggle navigation"
        >
          {isSideNavCollapsed ? '→' : '←'}
        </button>

        <ul className="nav-items">
          {navItems.map(item => (
            <li key={item.path}>
              <Link 
                to={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {!isSideNavCollapsed && <span className="nav-label">{item.label}</span>}
              </Link>
            </li>
          ))}
        </ul>

        <div className="side-nav-footer">
          <div className="fairy-sparkle">✨</div>
          {!isSideNavCollapsed && (
            <p className="footer-text">Powered by AI Magic</p>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="fairy-main-content">
        {children}
      </main>
    </div>
  );
}

export default Layout;

