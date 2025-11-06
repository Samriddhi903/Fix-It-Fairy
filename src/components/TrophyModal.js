import React from 'react';

function TrophyModal({ isOpen, onClose, level, stars }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>🎉 Level Up!</h2>
        <p>You've reached Level {level}!</p>
        <p>+10 Stars awarded!</p>
        <p>Total Stars: {stars}</p>
        <button onClick={onClose} className="modal-btn">Continue</button>
      </div>
    </div>
  );
}

export default TrophyModal;
