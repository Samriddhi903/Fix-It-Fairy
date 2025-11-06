import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdaptiveChatPanel from '../components/AdaptiveChatPanel';
import { useTelemetry } from '../hooks/useTelemetry';
import './AdaptiveTest.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function AdaptiveTest() {
  const [user, setUser] = useState(null);
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('cpp');
  const [output, setOutput] = useState('');
  const [testResults, setTestResults] = useState([]);
  const [sandboxConfig, setSandboxConfig] = useState(null);
  const [cognitiveState, setCognitiveState] = useState(null);
  const [cognitiveProfile, setCognitiveProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showProblemDetails, setShowProblemDetails] = useState(false);

  // Initialize telemetry
  const telemetry = useTelemetry(user?._id, selectedProblem?._id || 'test-problem-123');

  // Load user from token
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ _id: payload.id || payload.userId });
        
        if (payload.id || payload.userId) {
          loadCognitiveProfile(payload.id || payload.userId);
        }
      } catch (e) {
        console.error('Failed to parse token:', e);
      }
    }
  }, []);

  // Load easy problems
  useEffect(() => {
    loadProblems();
  }, []);

  // Update code when problem or language changes
  useEffect(() => {
    if (selectedProblem && selectedProblem.starterCode) {
      setCode(selectedProblem.starterCode[language] || '');
    }
  }, [selectedProblem, language]);

  const loadProblems = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/coding-problems`);
      const easyProblems = response.data
        .filter(p => p.difficulty === 'easy')
        .slice(0, 3);
      
      setProblems(easyProblems);
      
      if (easyProblems.length > 0) {
        setSelectedProblem(easyProblems[0]);
      } else {
        console.warn('No easy problems found in database!');
      }
    } catch (error) {
      console.error('Failed to load problems:', error);
    }
  };

  const loadCognitiveProfile = async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/api/adaptive/profile/${userId}`);
      if (response.data.success) {
        setCognitiveProfile(response.data.profile);
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const handleRunAdaptive = async () => {
    if (!user) {
      alert('Please login first!');
      return;
    }

    if (!selectedProblem) {
      alert('Please select a problem first!');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/adaptive/execute`, {
        code,
        language,
        userId: user._id,
        problemId: selectedProblem._id,
        sessionId: telemetry.sessionId
      });

      if (response.data.success) {
        setOutput(response.data.result.output || response.data.result.error);
        setTestResults(response.data.result.testResults || []);
        setSandboxConfig(response.data.sandboxConfig);
        setCognitiveState(response.data.cognitiveState);
        
        telemetry.trackCodeRun(language, response.data.result.executionTime, response.data.result.success);
        
        if (response.data.result.testResults && response.data.result.testResults.length > 0) {
          const passed = response.data.result.testResults.filter(t => t.passed).length;
          const total = response.data.result.testResults.length;
          telemetry.trackTestRun(passed, total, []);
        }
        
        await loadCognitiveProfile(user._id);
      }
    } catch (error) {
      setOutput('Error: ' + error.message);
      console.error('Execution error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProblemChange = (e) => {
    const problemId = e.target.value;
    const problem = problems.find(p => p._id === problemId);
    setSelectedProblem(problem);
    setOutput('');
    setTestResults([]);
    setSandboxConfig(null);
    setCognitiveState(null);
  };

  const handleCodeChange = (newCode) => {
    const deltaLength = newCode.length - code.length;
    telemetry.trackCodeEdit(newCode, deltaLength);
    setCode(newCode);
  };

  return (
    <div className="adaptive-test-page">
      <div className="adaptive-header">
        <h1>🧠 Adaptive Learning System</h1>
        <p>Patent-Worthy Features • Real MongoDB Problems • AI-Powered Adaptation</p>
      </div>
      
      <div className="info-banner">
        <p style={{ margin: 0, lineHeight: '1.6' }}>
          <strong>🚀 What You're Seeing:</strong> A complete adaptive learning platform that adjusts in real-time based on your cognitive profile.
          Watch as the system tracks your mastery, adapts resource limits, and provides personalized AI tutoring!
        </p>
      </div>

      {!user && (
        <div className="warning-banner">
          ⚠️ <strong>Please login first to test adaptive features</strong>
          <br/>
          <a href="/" style={{ color: '#9B8AFB', fontWeight: 'bold' }}>Go to login page</a>
        </div>
      )}

      {user && problems.length === 0 && (
        <div className="warning-banner">
          ⚠️ <strong>No problems found in database!</strong>
          <p style={{ marginTop: '10px', marginBottom: '10px' }}>
            It looks like you don't have any easy coding problems in MongoDB yet.
          </p>
          <div style={{ background: 'white', padding: '10px', borderRadius: '4px' }}>
            <strong>To add problems:</strong>
            <ol style={{ marginTop: '5px', marginBottom: '5px' }}>
              <li>Go to your Code Runner or Problems page</li>
              <li>Or manually add problems to MongoDB using the CodingProblem model</li>
              <li>Make sure they have difficulty: 'easy'</li>
            </ol>
          </div>
        </div>
      )}

      {problems.length > 0 && (
        <div className="adaptive-card">
          <div className="card-header">
            <h3 className="card-title">📝 Select a Problem</h3>
            <span className="status-badge status-active">
              ✓ {problems.length} Problems
            </span>
          </div>
          <div className="problem-selector">
            <select 
              value={selectedProblem?._id || ''} 
              onChange={handleProblemChange}
              className="problem-select"
            >
              {problems.map(problem => (
                <option key={problem._id} value={problem._id}>
                  {problem.title} ({problem.difficulty})
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowProblemDetails(!showProblemDetails)}
              className="fairy-btn btn-secondary"
            >
              {showProblemDetails ? '👁️ Hide' : '👁️ Show'} Details
            </button>
          </div>
        </div>
      )}

      {showProblemDetails && selectedProblem && (
        <div className="adaptive-card">
          <h2 style={{ margin: '0 0 12px 0', color: '#4C1D95' }}>{selectedProblem.title}</h2>
          <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '16px' }}>
            Difficulty: <span className="status-badge" style={{ background: '#48BB78', color: 'white' }}>
              {selectedProblem.difficulty}
            </span>
          </p>
          <div style={{ lineHeight: '1.6', color: '#1F2937' }}>
            <strong>Description:</strong>
            <p>{selectedProblem.description}</p>
            {selectedProblem.examples && (
              <div>
                <strong>Examples:</strong>
                {selectedProblem.examples.map((example, idx) => (
                  <div key={idx} style={{ 
                    background: '#F9FAFB', 
                    padding: '12px', 
                    borderRadius: '8px', 
                    marginTop: '8px',
                    border: '1px solid #E5E7EB'
                  }}>
                    <div><strong>Input:</strong> {example.input}</div>
                    <div><strong>Output:</strong> {example.output}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="adaptive-grid">
        <div className="adaptive-main">
          {/* Telemetry Status */}
          <div className="adaptive-card">
            <div className="card-header">
              <h3 className="card-title">📊 Telemetry Status</h3>
              {telemetry.isTracking && (
                <span className="status-badge status-active">
                  ✅ Active
                </span>
              )}
            </div>
            {telemetry.isTracking ? (
              <div style={{ fontSize: '14px', color: '#6B7280' }}>
                Session: <code style={{ background: '#F9FAFB', padding: '2px 6px', borderRadius: '4px' }}>
                  {telemetry.sessionId?.substring(0, 30)}...
                </code>
              </div>
            ) : (
              <span style={{ color: '#DC2626', fontWeight: 'bold' }}>❌ Not Active (Login required)</span>
            )}
          </div>

          {/* Code Editor */}
          <div className="adaptive-card">
            <div className="card-header">
              <h3 className="card-title">💻 Code Editor</h3>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="problem-select"
                style={{ maxWidth: '150px' }}
              >
                <option value="cpp">C++</option>
                <option value="java">Java</option>
                <option value="python">Python</option>
              </select>
            </div>
            
            <textarea
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              className="code-editor"
            />
            
            <button
              onClick={handleRunAdaptive}
              disabled={loading || !user}
              className="fairy-btn btn-primary"
              style={{ marginTop: '16px', width: '100%' }}
            >
              {loading ? '⏳ Running with Adaptive Sandbox...' : '▶️ Run with Adaptive Sandbox'}
            </button>
            
            <div style={{ marginTop: '12px', fontSize: '14px', color: '#6B7280', textAlign: 'center' }}>
              💡 Edit the code to see telemetry tracking. Run to see adaptive sandbox in action!
            </div>
          </div>

          {/* Output */}
          {output && (
            <div className="adaptive-card">
              <div className="card-header">
                <h3 className="card-title">🖥️ Output</h3>
              </div>
              <pre style={{ 
                background: '#F9FAFB', 
                padding: '16px', 
                borderRadius: '12px',
                overflow: 'auto',
                fontSize: '14px',
                fontFamily: '"Courier New", monospace',
                margin: 0,
                border: '2px solid #E5E7EB'
              }}>
                {output}
              </pre>
            </div>
          )}

          {/* Test Results */}
          {testResults.length > 0 && (
            <div className="adaptive-card">
              <div className="card-header">
                <h3 className="card-title">✅ Test Results</h3>
                <span className="status-badge" style={{ 
                  background: testResults.filter(t => t.passed).length === testResults.length 
                    ? 'linear-gradient(135deg, #48BB78, #38A169)' 
                    : 'linear-gradient(135deg, #F56565, #E53E3E)',
                  color: 'white'
                }}>
                  {testResults.filter(t => t.passed).length}/{testResults.length} Passed
                </span>
              </div>
              <div className="test-results">
                {testResults.map((test, idx) => (
                  <div 
                    key={idx} 
                    className={`test-result-item ${test.passed ? 'passed' : 'failed'}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <strong>Test Case {idx + 1}</strong>
                      <span className="status-badge" style={{ 
                        background: test.passed ? '#48BB78' : '#F56565',
                        color: 'white'
                      }}>
                        {test.passed ? '✓ PASSED' : '✗ FAILED'}
                      </span>
                    </div>
                    <div style={{ fontSize: '14px', color: '#374151' }}>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Input:</strong> {test.input}
                      </div>
                      <div style={{ marginBottom: '6px' }}>
                        <strong>Expected:</strong> {test.expected}
                      </div>
                      <div>
                        <strong>Your Output:</strong> {test.actual || test.output}
                      </div>
                      {test.error && (
                        <div style={{ marginTop: '8px', color: '#DC2626' }}>
                          <strong>Error:</strong> {test.error}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="adaptive-sidebar">
          <div className="adaptive-sidebar-left">
            {/* Cognitive Profile */}
            {cognitiveProfile && (
            <div className="adaptive-card cognitive-profile-card">
              <div className="card-header">
                <h3 className="card-title">🧠 Cognitive Profile</h3>
              </div>
              <div className="profile-stat">
                <div className="stat-label">
                  <span>Mastery Level</span>
                  <span className="stat-value">{cognitiveProfile.masteryLevel}</span>
                </div>
              </div>
              <div className="profile-stat">
                <div className="stat-label">
                  <span>Status</span>
                  <span className="stat-value">{cognitiveProfile.strugglingStatus}</span>
                </div>
              </div>
              <div className="profile-stat">
                <div className="stat-label">
                  <span>Success Rate</span>
                  <span className="stat-value">{cognitiveProfile.stats.successRate}%</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar" style={{ width: `${cognitiveProfile.stats.successRate}%` }}></div>
                </div>
              </div>
              <div className="profile-stat">
                <div className="stat-label">
                  <span>Hint Efficiency</span>
                  <span className="stat-value">{cognitiveProfile.stats.hintEfficiency}%</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar" style={{ width: `${cognitiveProfile.stats.hintEfficiency}%` }}></div>
                </div>
              </div>
              <div className="profile-stat">
                <div className="stat-label">
                  <span>Risk Level</span>
                  <span className="stat-value">{cognitiveProfile.riskLevel}</span>
                </div>
              </div>
            </div>
          )}

          {/* Current Cognitive State */}
          {cognitiveState && (
            <div className="adaptive-card">
              <div className="card-header">
                <h3 className="card-title">🎯 Cognitive State</h3>
              </div>
              <div className="profile-stat">
                <div className="stat-label">
                  <span>Mastery</span>
                  <span className="stat-value">{(cognitiveState.mastery * 100).toFixed(0)}%</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar" style={{ width: `${cognitiveState.mastery * 100}%` }}></div>
                </div>
              </div>
              <div className="profile-stat">
                <div className="stat-label">
                  <span>Struggle</span>
                  <span className="stat-value">{(cognitiveState.struggle * 100).toFixed(0)}%</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar" style={{ 
                    width: `${cognitiveState.struggle * 100}%`,
                    background: 'linear-gradient(90deg, #FFC107 0%, #FF9800 100%)'
                  }}></div>
                </div>
              </div>
              <div className="profile-stat">
                <div className="stat-label">
                  <span>Risk</span>
                  <span className="stat-value">{(cognitiveState.risk * 100).toFixed(0)}%</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-bar" style={{ 
                    width: `${cognitiveState.risk * 100}%`,
                    background: 'linear-gradient(90deg, #DC2626 0%, #B91C1C 100%)'
                  }}></div>
                </div>
              </div>
            </div>
          )}

          {/* Sandbox Config */}
          {sandboxConfig && (
            <div className="adaptive-card">
              <div className="card-header">
                <h3 className="card-title">⚙️ Sandbox Config</h3>
              </div>
              <div className="sandbox-config-grid">
                <div className="config-item">
                  <div className="config-label">CPU Quota</div>
                  <div className="config-value">{sandboxConfig.cpuQuota}%</div>
                </div>
                <div className="config-item">
                  <div className="config-label">Memory</div>
                  <div className="config-value">{sandboxConfig.memoryLimit}MB</div>
                </div>
                <div className="config-item">
                  <div className="config-label">Timeout</div>
                  <div className="config-value">{sandboxConfig.executionTimeout}ms</div>
                </div>
                <div className="config-item">
                  <div className="config-label">Logging</div>
                  <div className="config-value">{sandboxConfig.loggingLevel}</div>
                </div>
              </div>
              <div style={{ marginTop: '12px', fontSize: '13px', color: '#6B7280', textAlign: 'center' }}>
                💡 Adapts based on your skill & risk
              </div>
            </div>
          )}
          </div>

          <div className="adaptive-sidebar-right">
            {/* AI Chat Panel */}
            {user && selectedProblem && (
              <AdaptiveChatPanel
                userId={user._id}
                problemId={selectedProblem._id}
                problemTitle={selectedProblem.title}
                code={code}
                language={language}
                testResults={testResults}
                sessionId={telemetry.sessionId}
                cognitiveProfile={cognitiveProfile}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdaptiveTest;
