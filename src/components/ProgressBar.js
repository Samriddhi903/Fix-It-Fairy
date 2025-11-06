import React from 'react';

function ProgressBar({ progress, label }) {
  return (
    <div className="progress-container">
      {label && <span className="progress-label">{label}</span>}
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <span className="progress-text">{Math.round(progress)}%</span>
    </div>
  );
}

export default ProgressBar;
