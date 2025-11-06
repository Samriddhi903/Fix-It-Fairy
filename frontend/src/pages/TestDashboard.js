import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ConfettiBurst from '../components/ConfettiBurst';
import Toast from '../components/Toast';

function TestDashboard() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState(null);
  const [nextTestPrompt, setNextTestPrompt] = useState(false);
  const navigate = useNavigate();
  const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`${apiBase}/api/problems/random/10?t=${Date.now()}`);
      setQuestions(res.data || []);
    } catch (error) {
      setError('Failed to load questions. Please refresh the page.');
      console.error('Error fetching questions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (questions.length > 0) {
      setProgress(((currentQuestion + 1) / questions.length) * 100);
    }
  }, [currentQuestion, questions.length]);

  const handleAnswer = async (option) => {
    try {
      if (option === questions[currentQuestion].answer) {
        setScore(prev => prev + 1);
      }
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        const finalScore = option === questions[currentQuestion].answer ? (score + 1) : score;
        setFinished(true);
        setShowConfetti(true);
        setToast({ message: `Quiz completed! You scored ${finalScore}/${questions.length}`, type: 'success' });

        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        if (user && user.id && token) {
          try {
            await axios.put(`${apiBase}/api/profile/${user.id}`, {
              stars: finalScore,
              testsTaken: 1,
              quizHistory: [{ score: finalScore, difficulty: finalScore >= 7 ? 'hard' : finalScore >= 5 ? 'medium' : 'easy' }]
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });
            // Update localStorage with new stars
            const updatedUser = { ...user, stars: (user.stars || 0) + finalScore };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            // Suggest LeetCode problems based on score
            const difficulty = finalScore >= 7 ? 'hard' : finalScore >= 5 ? 'medium' : 'easy';
            localStorage.setItem('suggestedDifficulty', difficulty);

            // Also update user's codingDifficulty for coding challenges
            await axios.put(`${apiBase}/api/profile/${user.id}`, {
              codingDifficulty: difficulty
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });

            setToast({ message: `Suggested difficulty: ${difficulty}. Check out LeetCode!`, type: 'info' });
            setNextTestPrompt(true);
          } catch (error) {
            setToast({ message: 'Failed to update profile. Please try again.', type: 'error' });
            console.error('Error updating profile:', error.response?.data || error.message);
          }
        }
      }
    } catch (error) {
      setToast({ message: 'An error occurred while processing your answer. Please try again.', type: 'error' });
      console.error('Error in handleAnswer:', error);
    }
  };

  const takeNextTest = () => {
    setFinished(false);
    setCurrentQuestion(0);
    setScore(0);
    setProgress(0);
    setShowConfetti(false);
    setNextTestPrompt(false);
    setToast(null);
    fetchQuestions();
  };

  const closeToast = () => {
    setToast(null);
  };

  if (loading) return <div className="loading">Loading questions...</div>;
  if (error) return <div className="error">{error}</div>;
  if (questions.length === 0) return <div className="no-questions">No questions available.</div>;

  if (finished) {
    return (
      <div className="quiz-container">
        <ConfettiBurst trigger={showConfetti} />
        <h1>Test Completed</h1>
        <p className="score">Your score: {score}/{questions.length}</p>
        <p className="stars">Stars earned: {score}</p>
        {nextTestPrompt && (
          <div className="next-test-prompt">
            <p>Ready for another challenge?</p>
            <button onClick={takeNextTest} className="next-test-btn">Take Next Test</button>
          </div>
        )}
        {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <div className="progress-bar-container">
        <div
          className="progress-bar"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>
      <h1>DSA Quiz</h1>
      <p className="question-counter">Question {currentQuestion + 1} of {questions.length}</p>
      <div className="question-card">
        <h3>{questions[currentQuestion].description}</h3>
        <div className="options-grid">
          {questions[currentQuestion].options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(option)}
              className="option-button"
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
    </div>
  );
}

export default TestDashboard
