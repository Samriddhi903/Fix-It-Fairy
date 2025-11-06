import React, { useState } from 'react';

function HintPanel({ hint, onClose }) {
  const [isVisible, setIsVisible] = useState(true);

  const handleClose = () => {
    setIsVisible(false);
    onClose();
  };

  if (!isVisible) return null;

  return (
    <div className="hint-panel">
      <div className="hint-content">
        <h3>💡 Hint</h3>
        <p>{hint}</p>
        <button onClick={handleClose} className="close-btn">Close</button>
      </div>
    </div>
  );
}

export default HintPanel;
