import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Home from './pages/Home';
import Editor from './pages/Editor';
import TestDashboard from './pages/TestDashboard';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import Problems from './pages/Problems';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const navigate = useNavigate();
  if (!token) {
    navigate('/');
    return null;
  }
  return children;
};

function App() {
  const token = localStorage.getItem('token');

  const Navbar = () => (
    <nav className="navbar">
      <a href="/">Home</a>
      <a href="/editor">Editor (AI Helper)</a>
      <a href="/test">Quiz</a>
      <a href="/problems">Problems</a>
      <a href="/leaderboard">Leaderboard</a>
      <a href="/profile">Profile</a>
    </nav>
  );

  return (
    <Router>
      <div className="App">
        {token && <Navbar />}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/editor" element={<PrivateRoute><Editor /></PrivateRoute>} />
          <Route path="/test" element={<PrivateRoute><TestDashboard /></PrivateRoute>} />
          <Route path="/problems" element={<PrivateRoute><Problems /></PrivateRoute>} />
          <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
