import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ProgressBar from '../components/ProgressBar';
import Toast from '../components/Toast';

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const userData = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');
      if (!userData || !token || !userData.id) {
        setError('Please login first');
        return;
      }

      const res = await axios.get(`${apiBase}/api/profile/${userData.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(res.data);
    } catch (error) {
      setError('Failed to load profile. Please try again.');
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStarsToNextLevel = () => {
    if (!user) return 0;
    const currentLevel = user.level || 1;
    const nextLevelThreshold = currentLevel * 100; // Example: 100 stars per level
    return Math.max(0, nextLevelThreshold - user.stars);
  };

  const getProgressToNextLevel = () => {
    if (!user) return 0;
    const currentLevel = user.level || 1;
    const prevLevelThreshold = (currentLevel - 1) * 100;
    const nextLevelThreshold = currentLevel * 100;
    const progress = ((user.stars - prevLevelThreshold) / (nextLevelThreshold - prevLevelThreshold)) * 100;
    return Math.min(100, Math.max(0, progress));
  };

  const closeToast = () => {
    setToast(null);
  };

  if (loading) return <div className="loading">Loading profile...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!user) return <div className="error">User not found</div>;

  const starsToNext = getStarsToNextLevel();
  const levelProgress = getProgressToNextLevel();

  return (
    <div className="profile-container">
      <h1>Profile</h1>
      <div className="profile-card">
        <div className="profile-header">
          <h2>{user.name}</h2>
          <div className="level-badge">Level {user.level || 1}</div>
        </div>
        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-label">Email:</span>
            <span className="stat-value">{user.email}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Total Stars:</span>
            <span className="stat-value">⭐ {user.stars || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Hints Used:</span>
            <span className="stat-value">{user.hintsUsed || 0}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Tests Taken:</span>
            <span className="stat-value">{user.testsTaken || 0}</span>
          </div>
        </div>
        <div className="level-progress">
          <h3>Progress to Next Level</h3>
          <ProgressBar progress={levelProgress} label={`${starsToNext} stars to go`} />
        </div>
        <div className="achievements">
          <h3>Achievements</h3>
          <div className="badges">
            {user.stars >= 10 && <div className="badge">⭐ Star Collector</div>}
            {user.level >= 2 && <div className="badge">Level Master</div>}
            {user.hintsUsed >= 5 && <div className="badge">Hint Seeker</div>}
            {user.testsTaken >= 3 && <div className="badge">Quiz Champion</div>}
          </div>
        </div>
        {user.quizHistory && user.quizHistory.length > 0 && (
          <div className="quiz-history">
            <h3>Recent Quiz History</h3>
            <ul>
              {user.quizHistory.slice(-5).reverse().map((quiz, index) => (
                <li key={index}>
                  Score: {quiz.score}/10 - {quiz.difficulty} ({new Date(quiz.date).toLocaleDateString()})
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
    </div>
  );
}

export default Profile;
