import React, { useEffect, useState } from 'react';

function ProgressBar({ progress, label }) {
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 100);
    return () => clearTimeout(timer);
  }, [progress]);


  return (
    <div className="progress-container">
      {label && <span className="progress-label">{label}</span>}
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${animatedProgress}%` }}
        ></div>
        <div className="progress-glow" style={{ width: `${animatedProgress}%` }}></div>
      </div>
      <span className="progress-text">{Math.round(animatedProgress)}%</span>
    </div>
  );
}

export default ProgressBar;
