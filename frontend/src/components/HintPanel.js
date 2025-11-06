import React, { useState, useEffect } from 'react';

function HintPanel({ hint, onClose }) {
  const [isVisible, setIsVisible] = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setTimeout(() => setShowContent(true), 200);
    }
  }, [isVisible]);

  const handleClose = () => {
    setShowContent(false);
    setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div className="hint-panel">
      <div className={`hint-content ${showContent ? 'slide-in' : ''}`}>
        <div className="hint-header">
          <div className="hint-icon-wrapper">
            <span className="hint-icon">💡</span>
            <span className="hint-sparkle">✨</span>
          </div>
          <h3>AI Mentor</h3>
          <button onClick={handleClose} className="hint-close-btn" title="Close hint">
            <span className="close-icon">×</span>
          </button>
        </div>

        <div className="hint-body">
          <div className="hint-message">
            <div className="message-icon">🎯</div>
            <div className="message-content">{hint}</div>
          </div>

          <div className="hint-tips">
            <h4>💪 Pro Tips</h4>
            <div className="tip-item">
              <span className="tip-icon">🎯</span>
              <span>Focus on the core algorithm</span>
            </div>
            <div className="tip-item">
              <span className="tip-icon">⚡</span>
              <span>Consider time and space complexity</span>
            </div>
            <div className="tip-item">
              <span className="tip-icon">🔄</span>
              <span>Test with edge cases</span>
            </div>
            <div className="tip-item">
              <span className="tip-icon">📚</span>
              <span>Break down the problem step by step</span>
            </div>
          </div>
        </div>

        <div className="hint-actions">
          <button onClick={handleClose} className="hint-action-btn primary">
            <span className="btn-icon">🚀</span>
            Got it! Let's Code
          </button>
          <button onClick={handleClose} className="hint-action-btn secondary">
            <span className="btn-icon">🔄</span>
            Try Again Later
          </button>
        </div>
      </div>
    </div>
  );
}

export default HintPanel;
