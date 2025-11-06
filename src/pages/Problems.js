import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProgressBar from '../components/ProgressBar';
import TrophyModal from '../components/TrophyModal';

function Problems() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newLevel, setNewLevel] = useState(0);
  const [newStars, setNewStars] = useState(0);
  const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');
    if (userData && token) {
      setUser(userData);
      fetchQuestions(userData.id, token);
    }
  }, []);

  const fetchQuestions = async (userId, token) => {
    try {
      setLoading(true);
      const res = await axios.get(`${apiBase}/api/problems/user/${userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setQuestions(res.data);
    } catch (error) {
      setError('Failed to load questions.');
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const markDone = async (questionId) => {
    if (!user) return;
    const token = localStorage.getItem('token');
    try {
      const res = await axios.put(`${apiBase}/api/problems/done/${user.id}/${questionId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.level > user.level) {
        setNewLevel(res.data.level);
        setNewStars(res.data.stars);
        setShowModal(true);
        setUser({ ...user, level: res.data.level, stars: res.data.stars });
      }
      fetchQuestions(user.id, token);
    } catch (error) {
      alert('Failed to mark question as done.');
      console.error('Error marking done:', error);
    }
  };

  const closeModal = () => {
    setShowModal(false);
  };

  if (loading) return <div className="loading">Loading questions...</div>;
  if (error) return <div className="error">{error}</div>;

  const progress = questions.length > 0 ? ((5 - questions.length) / 5) * 100 : 100;

  return (
    <div className="problems-page">
      <h1>DSA Problems</h1>
      <ProgressBar progress={progress} label={`Level ${user?.level || 1} Progress`} />
      <div className="questions-list">
        {questions.map((question, index) => (
          <div key={question._id} className="question-item">
            <h3>{question.title}</h3>
            <p>{question.description}</p>
            <button onClick={() => markDone(question._id)} className="done-btn">Mark as Done</button>
          </div>
        ))}
      </div>
      {questions.length === 0 && (
        <div className="level-up-msg">
          <h2>Congratulations! You've completed all questions for this level.</h2>
          <p>Level up to unlock harder problems!</p>
        </div>
      )}
      <TrophyModal isOpen={showModal} onClose={closeModal} level={newLevel} stars={newStars} />
    </div>
  );
}

export default Problems;
