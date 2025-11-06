import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Home from './pages/Home';
import Editor from './pages/Editor';
import CodeRunner from './pages/CodeRunner';
import TestDashboard from './pages/TestDashboard';
import AdaptiveTest from './pages/AdaptiveTest';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import Problems from './pages/Problems';
import Visualizer from './pages/Visualizer';

// Protected Route wrapper
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? <Layout>{children}</Layout> : <Navigate to="/" replace />;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Route - Login */}
        <Route path="/" element={<Login />} />
        
        {/* Protected Routes - Wrapped with Layout */}
        <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/editor" element={<PrivateRoute><Editor /></PrivateRoute>} />
        <Route path="/code-runner" element={<PrivateRoute><CodeRunner /></PrivateRoute>} />
        <Route path="/problems" element={<PrivateRoute><Problems /></PrivateRoute>} />
        <Route path="/adaptive-learning" element={<PrivateRoute><AdaptiveTest /></PrivateRoute>} />
        <Route path="/test-dashboard" element={<PrivateRoute><TestDashboard /></PrivateRoute>} />
        <Route path="/visualizer" element={<PrivateRoute><Visualizer /></PrivateRoute>} />
        <Route path="/leaderboard" element={<PrivateRoute><Leaderboard /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
