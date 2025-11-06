import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ProgressBar from '../components/ProgressBar';

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const userData = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');
      if (userData && token) {
        try {
          const res = await axios.get(`http://localhost:5000/api/profile/${userData.id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(res.data);
        } catch (error) {
          console.error('Error fetching profile');
        } finally {
          setLoading(false);
        }
      }
    };
    fetchProfile();
  }, []);

  if (loading) return <div className="loading">Loading profile...</div>;
  if (!user) return <div className="error">Failed to load profile.</div>;

  const starsToNextLevel = (user.level * 50) - user.stars;
  const progressToNextLevel = user.stars / (user.level * 50) * 100;

  const getBadge = (level) => {
    if (level >= 10) return '🏆 Master';
    if (level >= 5) return '🥇 Expert';
    if (level >= 3) return '🥈 Advanced';
    return '🥉 Beginner';
  };

  return (
    <div className="profile-page">
      <h1>Profile</h1>
      <div className="profile-info">
        <p><strong>Name:</strong> {user.name}</p>
        <p><strong>Email:</strong> {user.email}</p>
        <p><strong>Level:</strong> {user.level}</p>
        <p><strong>Stars:</strong> ⭐ {user.stars}</p>
        <p><strong>Hints Used:</strong> {user.hintsUsed}</p>
        <p><strong>Tests Taken:</strong> {user.testsTaken}</p>
        <p><strong>Badge:</strong> {getBadge(user.level)}</p>
      </div>
      <div className="progress-section">
        <h3>Progress to Next Level</h3>
        <ProgressBar progress={progressToNextLevel} label={`Stars to Level ${user.level + 1}: ${starsToNextLevel}`} />
      </div>
      <div className="quiz-history">
        <h3>Quiz History</h3>
        {user.quizHistory && user.quizHistory.length > 0 ? (
          <ul>
            {user.quizHistory.map((quiz, index) => (
              <li key={index}>
                Score: {quiz.score}/10 ({quiz.difficulty}) - {new Date(quiz.date).toLocaleDateString()}
              </li>
            ))}
          </ul>
        ) : (
          <p>No quizzes taken yet.</p>
        )}
      </div>
    </div>
  );
}

export default Profile;
