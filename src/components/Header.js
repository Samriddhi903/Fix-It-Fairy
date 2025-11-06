import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Header() {
  const [user, setUser] = useState(null);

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
  }, []);

  if (!user) return <div className="header">Loading...</div>;

  return (
    <div className="header">
      <div className="user-info">
        <span className="stars">⭐ {user.stars}</span>
        <span className="level">Level {user.level}</span>
      </div>
    </div>
  );
}

export default Header;
