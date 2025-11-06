/**
 * ADAPTIVE HINT PANEL
 * Displays AI-generated, context-aware hints based on cognitive profile
 */

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './AdaptiveHintPanel.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const AdaptiveHintPanel = ({ 
  userId, 
  problemId, 
  code, 
  language,
  hintsUsedForProblem,
  testResults,
  onHintRequested,
  sessionId
}) => {
  const [hints, setHints] = useState([]);
  const [currentHint, setCurrentHint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [cognitiveState, setCognitiveState] = useState(null);

  /**
   * Request a new hint
   */
  const requestHint = async (requestedLevel = null) => {
    if (!userId || !problemId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_URL}/api/adaptive/hint`, {
        userId,
        problemId,
        code,
        language,
        hintsUsedForProblem: hints.length,
        testResults,
        requestedLevel,
        sessionId
      });

      if (response.data.success) {
        const newHint = response.data.hint;
        setHints(prev => [...prev, newHint]);
        setCurrentHint(newHint);
        setExpanded(true);

        // Notify parent component
        if (onHintRequested) {
          onHintRequested(newHint);
        }
      }
    } catch (err) {
      setError('Failed to generate hint. Please try again.');
      console.error('Hint request error:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Load cognitive state
   */
  useEffect(() => {
    const loadCognitiveState = async () => {
      if (!userId) return;

      try {
        const response = await axios.get(`${API_URL}/api/adaptive/profile/${userId}`);
        if (response.data.success) {
          setCognitiveState(response.data.profile);
        }
      } catch (err) {
        console.error('Failed to load cognitive state:', err);
      }
    };

    loadCognitiveState();
  }, [userId, hints.length]); // Reload after each hint

  /**
   * Get hint level badge color
   */
  const getHintLevelColor = (level) => {
    const colors = {
      1: '#4CAF50', // Green - conceptual
      2: '#2196F3', // Blue - algorithmic  
      3: '#FF9800', // Orange - approach
      4: '#FF5722', // Deep orange - implementation
      5: '#F44336'  // Red - near-solution
    };
    return colors[level] || '#757575';
  };

  /**
   * Get hint type icon
   */
  const getHintTypeIcon = (type) => {
    const icons = {
      conceptual: '💡',
      algorithmic: '🧮',
      implementation: '⚙️',
      code_snippet: '📝',
      debug: '🐛'
    };
    return icons[type] || '💭';
  };

  return (
    <div className={`adaptive-hint-panel ${expanded ? 'expanded' : ''}`}>
      <div className="hint-panel-header">
        <h3>
          🧚 Adaptive Hints
          {cognitiveState && (
            <span className="mastery-indicator">
              Mastery: {cognitiveState.masteryLevel}
            </span>
          )}
        </h3>
        <button 
          className="toggle-btn"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '▼' : '▶'}
        </button>
      </div>

      {expanded && (
        <div className="hint-panel-content">
          {/* Cognitive State Display */}
          {cognitiveState && (
            <div className="cognitive-state-display">
              <div className="state-item">
                <span className="state-label">Mastery:</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill mastery"
                    style={{ width: `${cognitiveState.stats.successRate}%` }}
                  />
                </div>
                <span className="state-value">{cognitiveState.stats.successRate}%</span>
              </div>
              
              <div className="state-item">
                <span className="state-label">Status:</span>
                <span className={`status-badge ${cognitiveState.strugglingStatus.toLowerCase().replace(' ', '-')}`}>
                  {cognitiveState.strugglingStatus}
                </span>
              </div>

              <div className="state-item small">
                <span className="state-label">Problems Solved:</span>
                <span className="state-value">{cognitiveState.stats.problemsSolved}/{cognitiveState.stats.problemsAttempted}</span>
              </div>

              <div className="state-item small">
                <span className="state-label">Hint Efficiency:</span>
                <span className="state-value">{cognitiveState.stats.hintEfficiency}%</span>
              </div>
            </div>
          )}

          {/* Hint Request Buttons */}
          <div className="hint-request-section">
            <button 
              className="request-hint-btn primary"
              onClick={() => requestHint()}
              disabled={loading}
            >
              {loading ? '🔄 Generating...' : '💡 Request Adaptive Hint'}
            </button>

            {hints.length > 0 && (
              <div className="hint-level-selector">
                <span>Need more help?</span>
                <div className="level-buttons">
                  {[1, 2, 3, 4, 5].map(level => (
                    <button
                      key={level}
                      className="level-btn"
                      style={{ borderColor: getHintLevelColor(level) }}
                      onClick={() => requestHint(level)}
                      disabled={loading}
                      title={`Level ${level} hint`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="hint-error">
              ⚠️ {error}
            </div>
          )}

          {/* Current Hint Display */}
          {currentHint && (
            <div className="current-hint">
              <div className="hint-header">
                <span className="hint-type-icon">
                  {getHintTypeIcon(currentHint.hintType)}
                </span>
                <span className="hint-type">
                  {currentHint.hintType.replace('_', ' ').toUpperCase()}
                </span>
                <span 
                  className="hint-level-badge"
                  style={{ backgroundColor: getHintLevelColor(currentHint.hintLevel) }}
                >
                  Level {currentHint.hintLevel}
                </span>
              </div>

              <div className="hint-content">
                {currentHint.hint}
              </div>

              {currentHint.followUpSuggestions && currentHint.followUpSuggestions.length > 0 && (
                <div className="follow-up-suggestions">
                  <strong>Next steps:</strong>
                  <ul>
                    {currentHint.followUpSuggestions.map((suggestion, idx) => (
                      <li key={idx}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}

              {currentHint.visualizationSuggested && (
                <div className="visualization-prompt">
                  🎨 <strong>Try the visualization!</strong> It might help you understand this problem better.
                </div>
              )}

              <div className="hint-metadata">
                <span className="helpfulness-indicator">
                  Estimated helpfulness: {(currentHint.estimatedHelpfulness * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          )}

          {/* Hint History */}
          {hints.length > 1 && (
            <div className="hint-history">
              <h4>Previous Hints ({hints.length - 1})</h4>
              <div className="hint-history-list">
                {hints.slice(0, -1).reverse().map((hint, idx) => (
                  <div 
                    key={idx} 
                    className="hint-history-item"
                    onClick={() => setCurrentHint(hint)}
                  >
                    <span className="history-icon">{getHintTypeIcon(hint.hintType)}</span>
                    <span className="history-level">L{hint.hintLevel}</span>
                    <span className="history-preview">
                      {hint.hint.substring(0, 60)}...
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Help Text */}
          {hints.length === 0 && (
            <div className="help-text">
              <p>
                💡 <strong>Smart Hints:</strong> Our AI tutor adapts hints to your learning level and current progress.
              </p>
              <ul>
                <li>Level 1-2: Conceptual guidance</li>
                <li>Level 3: Algorithmic approach</li>
                <li>Level 4-5: Implementation details</li>
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Compact view when collapsed */}
      {!expanded && hints.length > 0 && (
        <div className="compact-indicator">
          {hints.length} hint{hints.length > 1 ? 's' : ''} available
        </div>
      )}
    </div>
  );
};

export default AdaptiveHintPanel;

