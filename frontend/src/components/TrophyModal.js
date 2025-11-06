import React, { useEffect, useState } from 'react';

function TrophyModal({ isOpen, onClose, level, stars }) {
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => setShowAnimation(true), 100);
    } else {
      setShowAnimation(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className={`modal-content ${showAnimation ? 'animate-in' : ''}`}>
        <div className="trophy-header">
          <div className="trophy-icon">🏆</div>
          <h2>LEVEL UP!</h2>
          <div className="sparkle-effect">✨</div>
        </div>

        <div className="level-info">
          <div className="level-badge">
            <span className="level-number">{level}</span>
            <span className="level-text">LEVEL</span>
          </div>
          <p className="congratulations">Congratulations! You've leveled up!</p>
        </div>

        <div className="rewards-section">
          <div className="reward-item">
            <span className="reward-icon">⭐</span>
            <span className="reward-text">+10 Stars Awarded</span>
          </div>
          <div className="total-stars">
            <span className="stars-label">Total Stars:</span>
            <span className="stars-count">{stars}</span>
          </div>
        </div>

        <button onClick={onClose} className="continue-btn">
          Continue Journey
          <span className="arrow">→</span>
        </button>
      </div>
    </div>
  );
}

export default TrophyModal;
