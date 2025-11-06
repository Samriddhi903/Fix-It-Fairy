import React, { useEffect, useState } from 'react';
import axios from 'axios';

function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('all-time');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(userData);
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [filter]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/api/leaderboard?filter=${filter}`);
      setUsers(res.data);
    } catch (error) {
      setError('Failed to load leaderboard.');
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading leaderboard...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="leaderboard-page">
      <h1>Leaderboard</h1>
      <div className="filter-buttons">
        <button onClick={() => setFilter('all-time')} className={filter === 'all-time' ? 'active' : ''}>All Time</button>
        <button onClick={() => setFilter('monthly')} className={filter === 'monthly' ? 'active' : ''}>Monthly</button>
        <button onClick={() => setFilter('weekly')} className={filter === 'weekly' ? 'active' : ''}>Weekly</button>
      </div>
      <ul className="leaderboard-list">
        {users.map((user, index) => (
          <li key={index} className={currentUser && user.name === currentUser.name ? 'current-user' : ''}>
            <span className="rank">{index + 1}.</span>
            <span className="name">{user.name}</span>
            <span className="stars">⭐ {user.stars}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Leaderboard;
