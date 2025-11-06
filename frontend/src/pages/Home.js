import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="fairy-home">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="fairy-wand-animation">
            <span className="wand">🪄</span>
            <div className="magic-particles">
              <span>✨</span>
              <span>⭐</span>
              <span>💫</span>
              <span>🌟</span>
            </div>
          </div>
          
          <h1 className="hero-title">
            Welcome to <span className="brand-gradient">Fix It Fairy</span>
            <span className="fairy-emoji">🧚</span>
          </h1>
          
          <p className="hero-subtitle">
            Your AI Coding Companion — Practice, Learn, and Grow with adaptive AI-powered hints
          </p>

          <div className="cta-buttons">
            <Link to="/code-runner" className="cta-primary sparkle-btn">
              <span>✨</span> Start Learning
            </Link>
            <Link to="/problems" className="cta-secondary">
              <span>🧩</span> Explore Problems
            </Link>
          </div>
        </div>

        <div className="hero-illustration">
          <div className="floating-code">
            <div className="code-snippet">
              <span className="code-keyword">function</span>
              <span className="code-text"> solve</span>
              <span className="code-bracket">(</span>
              <span className="code-param">problem</span>
              <span className="code-bracket">)</span>
              <span className="fairy-hint-bubble">💡</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="features-section">
        <h2 className="section-title">
          <span>🌟</span> Why Choose Fix It Fairy?
        </h2>

        <div className="features-grid">
          <div className="feature-card adaptive-ai">
            <div className="feature-icon">🧠</div>
            <h3>Adaptive AI Assistant</h3>
            <p>Get personalized hints that adapt to your skill level and learning pace</p>
            <div className="feature-badge">Patent-Pending</div>
          </div>

          <div className="feature-card gamified">
            <div className="feature-icon">🎮</div>
            <h3>Gamified Problem Solving</h3>
            <p>Earn stars, unlock achievements, and climb the leaderboard as you learn</p>
            <div className="feature-stats">
              <span>⭐ 1000+</span> Problems
            </div>
          </div>

          <div className="feature-card instant-feedback">
            <div className="feature-icon">⚡</div>
            <h3>Instant Feedback System</h3>
            <p>Run code in multiple languages with real-time test results and explanations</p>
            <div className="feature-langs">
              <span className="lang-badge cpp">C++</span>
              <span className="lang-badge java">Java</span>
              <span className="lang-badge python">Python</span>
            </div>
          </div>

          <div className="feature-card cognitive">
            <div className="feature-icon">📊</div>
            <h3>Cognitive Learning Dashboard</h3>
            <p>Track your mastery, struggle patterns, and adaptive sandbox configuration</p>
            <div className="feature-chart-preview">
              <div className="mini-bar" style={{height: '40%'}}></div>
              <div className="mini-bar" style={{height: '70%'}}></div>
              <div className="mini-bar" style={{height: '55%'}}></div>
              <div className="mini-bar" style={{height: '85%'}}></div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">10,000+</div>
            <div className="stat-label">Problems Solved</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">5,000+</div>
            <div className="stat-label">Active Learners</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">95%</div>
            <div className="stat-label">Success Rate</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">24/7</div>
            <div className="stat-label">AI Support</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Start Your Coding Journey?</h2>
          <p>Join thousands of learners mastering DSA with AI guidance</p>
          <Link to="/code-runner" className="cta-large sparkle-btn">
            <span>🚀</span> Begin Your Adventure
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
