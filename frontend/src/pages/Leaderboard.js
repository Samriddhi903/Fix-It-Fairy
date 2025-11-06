import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Toast from '../components/Toast';
import './Leaderboard.css';

function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('all-time');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [toast, setToast] = useState(null);
  const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

  useEffect(() => {
    fetchLeaderboard();
    const userData = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(userData);
  }, [filter]);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${apiBase}/api/leaderboard?filter=${filter}`);
      setUsers(res.data);
    } catch (error) {
      setError('Failed to load leaderboard. Please try again.');
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const closeToast = () => {
    setToast(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <div className="loading-text">Loading leaderboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">{error}</div>
      </div>
    );
  }

  const getTrophyIcon = (rank) => {
    if (rank === 1) return '🏆';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankClass = (rank) => {
    if (rank === 1) return 'gold trophy';
    if (rank === 2) return 'silver trophy';
    if (rank === 3) return 'bronze trophy';
    return '';
  };

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-header">
        <h1><span>🏆</span> Leaderboard</h1>
        <p>Compete with learners worldwide and climb to the top!</p>
      </div>

      <div className="filter-tabs">
        <button
          onClick={() => setFilter('all-time')}
          className={`filter-tab ${filter === 'all-time' ? 'active' : ''}`}
        >
          <span>⏱️</span> All Time
        </button>
        <button
          onClick={() => setFilter('monthly')}
          className={`filter-tab ${filter === 'monthly' ? 'active' : ''}`}
        >
          <span>📅</span> Monthly
        </button>
        <button
          onClick={() => setFilter('weekly')}
          className={`filter-tab ${filter === 'weekly' ? 'active' : ''}`}
        >
          <span>📆</span> Weekly
        </button>
      </div>

      <div className="leaderboard-list">
        {users.map((user, index) => {
          const rank = index + 1;
          const isCurrentUser = currentUser && user._id === currentUser.id;
          const rankClass = rank <= 3 ? `rank-${rank}` : '';
          
          return (
            <div
              key={user._id}
              className={`leaderboard-item ${rankClass} ${isCurrentUser ? 'current-user' : ''}`}
            >
              <div className={`rank-number ${getRankClass(rank)}`}>
                {getTrophyIcon(rank)}
              </div>
              
              <div className="user-info">
                <div className="user-name">
                  {user.name}
                  {isCurrentUser && <span className="you-badge">You 🧚</span>}
                </div>
              </div>

              <div className="user-stats">
                <div className="stat-item">
                  <span className="stat-icon">⭐</span>
                  <div>
                    <div className="stat-value">{user.stars || 0}</div>
                    <div className="stat-label">Stars</div>
                  </div>
                </div>
                
                <div className="level-badge">
                  Level {user.level || 1}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {users.length === 0 && (
        <div className="no-users-message">
          <p>No users found for this filter.</p>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
    </div>
  );
}

export default Leaderboard;
