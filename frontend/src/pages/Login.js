import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/signup';
      const res = await axios.post(`${apiBase}${endpoint}`, form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/home');
    } catch (error) {
      setError(error.response?.data?.error || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="magic-particles-bg">
          {[...Array(20)].map((_, i) => (
            <span key={i} className="particle" style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`
            }}>✨</span>
          ))}
        </div>
      </div>

      <div className="login-card">
        <div className="login-header">
          <div className="fairy-welcome">
            <span className="fairy-large">🧚</span>
            <div className="magic-wand">🪄</div>
          </div>
          <h1 className="brand-title">
            Welcome to <span className="gradient-text">Fix It Fairy</span>
          </h1>
          <p className="tagline">
            {isLogin 
              ? '✨ Continue your DSA learning adventure' 
              : '🚀 Start your coding journey with AI-powered hints'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            className={`tab ${isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(true)}
          >
            Login
          </button>
          <button
            className={`tab ${!isLogin ? 'active' : ''}`}
            onClick={() => setIsLogin(false)}
          >
            Sign Up
          </button>
          <div className={`tab-indicator ${!isLogin ? 'signup' : ''}`}></div>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label htmlFor="name">
                <span className="label-icon">👤</span>
                Full Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required={!isLogin}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">
              <span className="label-icon">📧</span>
              Email Address
            </label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              <span className="label-icon">🔒</span>
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          {error && (
            <div className="error-banner">
              <span>⚠️</span>
              {error}
            </div>
          )}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                {isLogin ? 'Logging in...' : 'Creating account...'}
              </>
            ) : (
              <>
                <span>{isLogin ? '🚀' : '✨'}</span>
                {isLogin ? 'Login to Your Account' : 'Create Your Account'}
              </>
            )}
          </button>
        </form>

        <div className="features-showcase">
          <div className="feature-pill">
            <span>🤖</span> AI-Powered Hints
          </div>
          <div className="feature-pill">
            <span>📚</span> Interactive Learning
          </div>
          <div className="feature-pill">
            <span>🏆</span> Progress Tracking
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;

