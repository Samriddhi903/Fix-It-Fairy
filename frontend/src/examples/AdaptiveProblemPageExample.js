/**
 * ADAPTIVE PROBLEM PAGE EXAMPLE
 * 
 * This example shows how to integrate adaptive features into your existing
 * problem pages (e.g., SingleProblem.js, Editor.js, etc.)
 */

import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AdaptiveHintPanel from '../components/AdaptiveHintPanel';
import { useTelemetry } from '../hooks/useTelemetry';
import { UserContext } from '../context/UserContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

/**
 * EXAMPLE: Enhanced Problem Page with Adaptive Features
 */
function AdaptiveProblemPageExample({ problemId }) {
  const { user } = useContext(UserContext);
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('cpp');
  const [output, setOutput] = useState('');
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [startTime] = useState(Date.now());
  
  // === ADAPTIVE FEATURES ===
  const [sandboxConfig, setSandboxConfig] = useState(null);
  const [cognitiveState, setCognitiveState] = useState(null);
  const [realTimeFeedback, setRealTimeFeedback] = useState(null);
  
  // Initialize telemetry tracking
  const telemetry = useTelemetry(user?._id, problemId);
  
  // Load problem data
  useEffect(() => {
    loadProblem();
  }, [problemId]);
  
  // Get real-time feedback every 30 seconds
  useEffect(() => {
    if (!telemetry.isTracking) return;
    
    const interval = setInterval(async () => {
      const feedback = await telemetry.getRealTimeFeedback();
      setRealTimeFeedback(feedback);
    }, 30000); // 30 seconds
    
    return () => clearInterval(interval);
  }, [telemetry.isTracking]);
  
  /**
   * Load problem details
   */
  const loadProblem = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/coding-problems/${problemId}`);
      setProblem(response.data);
      
      // Set starter code
      if (response.data.starterCode) {
        setCode(response.data.starterCode[language] || '');
      }
    } catch (error) {
      console.error('Failed to load problem:', error);
    }
  };
  
  /**
   * Handle code changes (with telemetry)
   */
  const handleCodeChange = (newCode) => {
    const deltaLength = newCode.length - code.length;
    
    // Track code edit
    telemetry.trackCodeEdit(newCode, deltaLength);
    
    setCode(newCode);
  };
  
  /**
   * ADAPTIVE EXECUTION: Run code with adaptive sandbox
   */
  const handleRun = async () => {
    if (!user || !code.trim()) return;
    
    setLoading(true);
    setOutput('');
    
    try {
      const startTime = Date.now();
      
      // Use adaptive execute endpoint instead of regular /execute
      const response = await axios.post(`${API_URL}/api/adaptive/execute`, {
        userId: user._id,
        problemId: problem._id,
        code,
        language,
        testCases: [], // Empty for simple run
        sessionId: telemetry.sessionId,
        isRetry: attempts > 0,
        previousAttempts: attempts,
        hintsUsedInSession: hintsUsed
      });
      
      const executionTime = Date.now() - startTime;
      
      if (response.data.success) {
        setOutput(response.data.result.output);
        
        // === ADAPTIVE FEATURES ===
        setSandboxConfig(response.data.sandboxConfig);
        setCognitiveState(response.data.cognitiveState);
        
        // Track execution in telemetry
        telemetry.trackCodeRun(
          language,
          executionTime,
          response.data.result.success
        );
      } else {
        setOutput(response.data.result.error || 'Execution failed');
      }
      
    } catch (error) {
      setOutput('Error: ' + error.message);
      console.error('Execution error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * ADAPTIVE SUBMISSION: Submit with cognitive profile update
   */
  const handleSubmit = async () => {
    if (!user || !code.trim() || !problem) return;
    
    setLoading(true);
    setAttempts(prev => prev + 1);
    
    try {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000); // seconds
      
      // First, execute with test cases
      const executeResponse = await axios.post(`${API_URL}/api/adaptive/execute`, {
        userId: user._id,
        problemId: problem._id,
        code,
        language,
        testCases: problem.testCases || [],
        sessionId: telemetry.sessionId
      });
      
      const results = executeResponse.data.result.testResults || [];
      setTestResults(results);
      
      // Track test run
      telemetry.trackTestRun(
        results.filter(t => t.passed).length,
        results.length,
        results.filter(t => !t.passed).map(t => t.error)
      );
      
      // Then, submit to update cognitive profile
      const submitResponse = await axios.post(`${API_URL}/api/adaptive/submit`, {
        userId: user._id,
        problemId: problem._id,
        code,
        language,
        testResults: results,
        timeTaken,
        hintsUsed,
        attempts,
        sessionId: telemetry.sessionId
      });
      
      const solved = results.every(t => t.passed);
      
      // Track submission
      telemetry.trackSubmission(solved, results);
      
      if (solved) {
        // Track problem solved
        telemetry.trackProblemSolved(timeTaken, hintsUsed, attempts);
        
        // Show success with cognitive feedback
        alert(`✅ Problem Solved!\n\n` +
              `⭐ Stars earned: ${submitResponse.data.stars}\n` +
              `🔥 Streak: ${submitResponse.data.learningStreak}\n` +
              `🧠 Mastery: ${submitResponse.data.cognitiveProfile.masteryLevel}\n\n` +
              `Keep up the great work!`);
      } else {
        // Show feedback
        const passedCount = results.filter(t => t.passed).length;
        alert(`⚠️ ${passedCount}/${results.length} tests passed.\n\n` +
              `Keep trying! You're making progress.`);
      }
      
      // === ADAPTIVE FEATURES ===
      setCognitiveState({
        mastery: submitResponse.data.cognitiveProfile.stats.successRate,
        struggle: 0, // Would come from full profile
        risk: 0
      });
      
      // Check for interventions
      if (submitResponse.data.interventions.length > 0) {
        const intervention = submitResponse.data.interventions[0];
        console.log('Intervention recommended:', intervention);
        // Could show a modal or notification
      }
      
    } catch (error) {
      alert('Submission error: ' + error.message);
      console.error('Submit error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  /**
   * Handle hint requested from AdaptiveHintPanel
   */
  const handleHintRequested = (hint) => {
    setHintsUsed(prev => prev + 1);
    
    // Optional: Show hint effectiveness feedback
    if (hint.estimatedHelpfulness < 0.4) {
      console.log('This hint might not be very helpful. Try a different level?');
    }
  };
  
  /**
   * Handle problem abandonment (when leaving page)
   */
  useEffect(() => {
    return () => {
      // Track if problem was abandoned (not solved)
      if (testResults.length === 0 || !testResults.every(t => t.passed)) {
        telemetry.trackProblemAbandoned();
      }
    };
  }, [testResults]);
  
  if (!problem) {
    return <div>Loading problem...</div>;
  }
  
  return (
    <div className="adaptive-problem-page">
      <div className="problem-header">
        <h1>{problem.title}</h1>
        <span className={`difficulty-badge ${problem.difficulty}`}>
          {problem.difficulty}
        </span>
      </div>
      
      {/* === ADAPTIVE FEATURE: Real-time Feedback === */}
      {realTimeFeedback && realTimeFeedback.status !== 'normal' && (
        <div className={`real-time-feedback ${realTimeFeedback.status}`}>
          <strong>💡 {realTimeFeedback.status === 'struggling' ? 'Tip' : 'Notice'}:</strong>
          {realTimeFeedback.messages.map((msg, i) => (
            <p key={i}>{msg}</p>
          ))}
          {realTimeFeedback.suggestions.length > 0 && (
            <ul>
              {realTimeFeedback.suggestions.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      
      {/* === ADAPTIVE FEATURE: Cognitive State Display === */}
      {cognitiveState && (
        <div className="cognitive-state-banner">
          <div className="state-item">
            <span>🧠 Mastery:</span>
            <div className="progress-bar">
              <div 
                className="progress-fill"
                style={{ width: `${cognitiveState.mastery}%` }}
              />
            </div>
            <span>{cognitiveState.mastery}%</span>
          </div>
          
          {/* === ADAPTIVE FEATURE: Sandbox Info === */}
          {sandboxConfig && (
            <div className="sandbox-info" title="Your adaptive execution limits">
              ⚙️ CPU: {sandboxConfig.cpuQuota}% | 
              💾 Memory: {sandboxConfig.memoryLimit}MB | 
              ⏱️ Timeout: {sandboxConfig.executionTimeout}ms
            </div>
          )}
        </div>
      )}
      
      <div className="problem-description">
        <p>{problem.description}</p>
        
        {problem.examples && problem.examples.length > 0 && (
          <div className="examples">
            <h3>Examples:</h3>
            {problem.examples.map((ex, i) => (
              <div key={i} className="example">
                <div><strong>Input:</strong> {ex.input}</div>
                <div><strong>Output:</strong> {ex.output}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="code-section">
        <div className="editor-header">
          <select 
            value={language} 
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="cpp">C++</option>
            <option value="java">Java</option>
            <option value="python">Python</option>
          </select>
          
          <div className="editor-stats">
            <span>✏️ Attempts: {attempts}</span>
            <span>💡 Hints: {hintsUsed}</span>
            <span>⏱️ Time: {Math.floor((Date.now() - startTime) / 1000)}s</span>
          </div>
        </div>
        
        <textarea
          className="code-editor"
          value={code}
          onChange={(e) => handleCodeChange(e.target.value)}
          placeholder="Write your code here..."
          rows={20}
        />
        
        <div className="editor-actions">
          <button 
            onClick={handleRun} 
            disabled={loading}
            className="btn-run"
          >
            {loading ? '⏳ Running...' : '▶️ Run Code'}
          </button>
          
          <button 
            onClick={handleSubmit} 
            disabled={loading}
            className="btn-submit"
          >
            {loading ? '⏳ Submitting...' : '✅ Submit Solution'}
          </button>
        </div>
        
        {output && (
          <div className="output-section">
            <h3>Output:</h3>
            <pre>{output}</pre>
          </div>
        )}
        
        {testResults.length > 0 && (
          <div className="test-results">
            <h3>Test Results:</h3>
            {testResults.map((result, i) => (
              <div key={i} className={`test-result ${result.passed ? 'passed' : 'failed'}`}>
                <span className="test-number">Test {i + 1}:</span>
                <span className="test-status">{result.passed ? '✅ Passed' : '❌ Failed'}</span>
                {!result.passed && (
                  <div className="test-details">
                    <div>Input: {result.input}</div>
                    <div>Expected: {result.expected}</div>
                    <div>Got: {result.actual}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* === ADAPTIVE FEATURE: Hint Panel === */}
      <AdaptiveHintPanel
        userId={user?._id}
        problemId={problem._id}
        code={code}
        language={language}
        hintsUsedForProblem={hintsUsed}
        testResults={testResults}
        onHintRequested={handleHintRequested}
        sessionId={telemetry.sessionId}
      />
    </div>
  );
}

export default AdaptiveProblemPageExample;

/**
 * INTEGRATION NOTES:
 * 
 * 1. Replace your existing /api/execute calls with /api/adaptive/execute
 * 2. Add /api/adaptive/submit after test execution to update cognitive profile
 * 3. Use useTelemetry hook to track all user interactions
 * 4. Add AdaptiveHintPanel component to show adaptive hints
 * 5. Display cognitive state and sandbox config to show users how system adapts
 * 
 * This maintains backward compatibility while adding patent-worthy adaptive features!
 */

