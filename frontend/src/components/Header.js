import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Header() {
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    const fetchUser = async () => {
      const userData = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');
      if (userData && token) {
        try {
          const res = await axios.get(`http://localhost:5000/api/profile/${userData.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(res.data);
        } catch (error) {
          console.error('Error fetching user:', error);
        }
      }
    };
    fetchUser();

    // Apply theme
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  if (!user) return <div className="header">Loading...</div>;

  return (
    <div className="header">
      <div className="user-info">
        <div className="user-avatar">
          <span className="avatar-emoji">👨‍💻</span>
          <span className="user-name">{user.name}</span>
        </div>
        <div className="user-stats">
          <span className="stars">⭐ {user.stars}</span>
          <span className="level">Level {user.level}</span>
        </div>
      </div>
      <button className="theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
        {theme === 'light' ? '🌙' : '☀️'}
      </button>
    </div>
  );
}

export default Header;
