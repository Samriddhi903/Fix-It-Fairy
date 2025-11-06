import React, { useState } from 'react';
import axios from 'axios';
import Header from '../components/Header';
import HintPanel from '../components/HintPanel';

function Editor() {
  const [code, setCode] = useState('');
  const [hint, setHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const getHint = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please login first');
        return;
      }

      if (!code.trim()) {
        setError('Please write some code first');
        return;
      }

      setLoading(true);
      setError(null);
      const res = await axios.post('http://localhost:5000/api/ai/hint',
        { code },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setHint(res.data.hint);
      setShowHint(true);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to get hint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const closeHint = () => {
    setShowHint(false);
  };

  return (
    <div className="editor-page">
      <Header />
      <div className="editor-container">
        <div className="editor-main">
          <h1>Code Editor</h1>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows="20"
            cols="80"
            placeholder="Write your DSA code here..."
            className="code-textarea"
          />
          <br />
          <button
            onClick={getHint}
            disabled={loading}
            className="hint-btn"
          >
            {loading ? 'Getting Hint...' : 'Get Hint'}
          </button>
          {error && <p className="error-msg">{error}</p>}
        </div>
        {showHint && <HintPanel hint={hint} onClose={closeHint} />}
      </div>
    </div>
  );
}

export default Editor;
