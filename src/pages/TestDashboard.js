import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ConfettiBurst from '../components/ConfettiBurst';
import ProgressBar from '../components/ProgressBar';

function TestDashboard() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const navigate = useNavigate();
  const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`${apiBase}/api/problems/random/10`);
        setQuestions(res.data || []);
      } catch (error) {
        setError('Failed to load questions. Please refresh the page.');
        console.error('Error fetching questions:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (questions.length > 0) {
      setProgress((currentQuestion / questions.length) * 100);
    }
  }, [currentQuestion, questions.length]);

  const getLeetCodeSuggestions = (score) => {
    if (score >= 7) return ['Hard: Median of Two Sorted Arrays', 'Hard: Merge k Sorted Lists', 'Hard: Trapping Rain Water'];
    if (score >= 5) return ['Medium: Longest Substring Without Repeating Characters', 'Medium: 3Sum', 'Medium: Binary Tree Level Order Traversal'];
    return ['Easy: Two Sum', 'Easy: Valid Parentheses', 'Easy: Merge Two Sorted Lists'];
  };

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
        setSuggestions(getLeetCodeSuggestions(finalScore));
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');
        if (user && user.id && token) {
          try {
            const difficulty = finalScore >= 7 ? 'Hard' : finalScore >= 5 ? 'Medium' : 'Easy';
            await axios.put(`${apiBase}/api/profile/${user.id}`, {
              stars: finalScore,
              testsTaken: 1,
              quizHistory: { score: finalScore, difficulty }
            }, {
              headers: { Authorization: `Bearer ${token}` }
            });
          } catch (error) {
            alert('Failed to update profile. Please try again.');
            console.error('Error updating profile:', error.response?.data || error.message);
          }
        }
      }
    } catch (error) {
      alert('An error occurred while processing your answer. Please try again.');
      console.error('Error in handleAnswer:', error);
    }
  };

  const takeNextTest = () => {
    setFinished(false);
    setScore(0);
    setCurrentQuestion(0);
    setProgress(0);
    setShowConfetti(false);
    setSuggestions([]);
    // Refetch questions
    window.location.reload();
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
        <div className="suggestions">
          <h3>Recommended LeetCode Problems:</h3>
          <ul>
            {suggestions.map((suggestion, index) => (
              <li key={index}>{suggestion}</li>
            ))}
          </ul>
        </div>
        <button onClick={takeNextTest} className="next-test-btn">Take Next Test</button>
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <ProgressBar progress={progress} label="Quiz Progress" />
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
    </div>
  );
}

export default TestDashboard;
