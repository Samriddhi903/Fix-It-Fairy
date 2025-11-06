import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ConfettiBurst from '../components/ConfettiBurst';
import HintPanel from '../components/HintPanel';
import AdaptiveChatPanel from '../components/AdaptiveChatPanel';
import useTelemetry from '../hooks/useTelemetry';
import './CodeRunner.css';

function CodeRunner() {
  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('cpp');
  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [starsEarned, setStarsEarned] = useState(0);
  const [userId, setUserId] = useState(null);
  const [showProblemModal, setShowProblemModal] = useState(false);
  const [hint, setHint] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [loadingHint, setLoadingHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [timeTaken, setTimeTaken] = useState(0);
  
  // Adaptive features
  const [useAdaptiveFeatures, setUseAdaptiveFeatures] = useState(false);
  const [cognitiveState, setCognitiveState] = useState(null);
  const [sandboxConfig, setSandboxConfig] = useState(null);
  const telemetry = useTelemetry(userId, problem?._id);

  const languages = [
    { value: 'cpp', label: 'C++', extension: 'cpp' },
    { value: 'java', label: 'Java', extension: 'java' },
    { value: 'python', label: 'Python', extension: 'py' }
  ];

  useEffect(() => {
    // Get user ID from localStorage or context
    const user = JSON.parse(localStorage.getItem('user'));
    const userId = user && (user.id || user._id);
    if (userId) {
      setUserId(userId);
      fetchRandomProblem(userId);
    } else {
      setError('Please login to access coding challenges');
    }
  }, []);

  useEffect(() => {
    if (problem && problem.starterCode) {
      setCode(problem.starterCode[language] || '');
    }
  }, [problem, language]);

  const fetchRandomProblem = async (userId) => {
    try {
      const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
      const res = await axios.get(`${apiBase}/api/coding-problems/random/${userId}`);
      setProblem(res.data);
      setTestResults([]);
      setError('');
      setHintsUsed(0);
      setStartTime(new Date());
    } catch (error) {
      if (error.response?.status === 404) {
        setError('No more problems available for your current difficulty level!');
      } else {
        setError('Failed to load problem. Please try again.');
      }
    }
  };

  const runCode = async () => {
    if (!code.trim()) {
      setError('Please write some code first');
      return;
    }

    setIsRunning(true);
    setError('');
    setTestResults([]);

    try {
      const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
      
      // Use adaptive execution if enabled
      if (useAdaptiveFeatures && telemetry.sessionId) {
        telemetry.trackCodeRun(code, language);
        
        const res = await axios.post(`${apiBase}/api/adaptive/execute`, {
          userId,
          problemId: problem._id,
          code,
          language,
          testCases: problem.testCases,
          sessionId: telemetry.sessionId
        });

        if (res.data.success) {
          setTestResults(res.data.result.testResults);
          setCognitiveState(res.data.cognitiveState);
          setSandboxConfig(res.data.sandboxConfig);
        } else {
          setTestResults(res.data.result?.testResults || []);
          setError('Failed to run tests');
        }
      } else {
        // Use regular execution
        const res = await axios.post(`${apiBase}/api/coding-problems/run-code`, {
          userId,
          problemId: problem._id,
          code,
          language
        });

        if (res.data.success) {
          setTestResults(res.data.testResults);
        } else {
          setTestResults(res.data.testResults || []);
          setError(res.data.message || 'Failed to run tests');
        }
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to execute code. Please try again.');
    } finally {
      setIsRunning(false);
    }
  };

  const submitSolution = async () => {
    if (!code.trim()) {
      setError('Please write some code first');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setTestResults([]);

    try {
      const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
      const res = await axios.post(`${apiBase}/api/coding-problems/submit`, {
        userId,
        problemId: problem._id,
        code,
        language
      });

      if (res.data.success) {
        setTestResults(res.data.testResults);
        setStarsEarned(res.data.starsEarned);
        const endTime = new Date();
        const timeDiff = Math.floor((endTime - startTime) / 1000); // in seconds
        setTimeTaken(timeDiff);
        setShowStatsModal(true);
        // Auto-fetch next problem after a delay
        setTimeout(() => {
          setShowStatsModal(false);
          fetchRandomProblem(userId);
        }, 5000);
      } else {
        setTestResults(res.data.testResults);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit solution. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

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

      setLoadingHint(true);
      setError(null);
      const res = await axios.post('http://localhost:5000/api/ai/hint',
        { code },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      setHint(res.data.hint);
      setShowHint(true);
      setHintsUsed(prev => prev + 1);
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to get hint. Please try again.');
    } finally {
      setLoadingHint(false);
    }
  };

  const closeHint = () => {
    setShowHint(false);
  };

  if (!problem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading coding challenge...</p>
          {error && <p className="text-red-600 mt-2">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="editor-container">
      <div className="editor-main">
        <div className="editor-sidebar">
          <div className="sidebar-header">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-2xl font-bold text-gray-800">Code Runner</h2>
            </div>
            <p className="text-gray-600 text-sm mb-4">Solve coding challenges and earn stars</p>
            
            {/* Adaptive Features Toggle */}
            <div className="p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl border-2 border-purple-200 shadow-sm">
              <label className="flex items-center cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={useAdaptiveFeatures}
                    onChange={(e) => {
                      setUseAdaptiveFeatures(e.target.checked);
                      if (e.target.checked && !telemetry.sessionId) {
                        telemetry.startSession();
                      }
                    }}
                    className="sr-only"
                  />
                  <div className={`w-12 h-6 rounded-full transition-all ${useAdaptiveFeatures ? 'bg-gradient-to-r from-purple-500 to-indigo-500' : 'bg-gray-300'}`}>
                    <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-all ${useAdaptiveFeatures ? 'translate-x-6' : 'translate-x-0.5'} mt-0.5`}></div>
                  </div>
                </div>
                <div className="ml-3">
                  <span className="text-sm font-semibold text-purple-800 flex items-center gap-1">
                    🧚 Adaptive Learning Mode
                  </span>
                  <span className="text-xs text-purple-600 block mt-0.5">
                    {useAdaptiveFeatures ? '✅ Active' : 'Enable for AI tutor & adaptive features'}
                  </span>
                </div>
              </label>
            </div>
          </div>

          <div className="hint-features">
            <div className="feature-card">
              <div className="feature-content">
                <h4>Problem Solving</h4>
                <p>Practice coding problems tailored to your skill level</p>
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-content">
                <h4>Multiple Languages</h4>
                <p>Code in C++, Java, or Python with full support</p>
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-content">
                <h4>Earn Stars</h4>
                <p>Complete challenges to earn stars and level up</p>
              </div>
            </div>
          </div>

            <div className="usage-info">
              <div className="usage-item">
                <span>Read the problem description</span>
              </div>
              <div className="usage-item">
                <span>Write your solution in the editor</span>
              </div>
              <div className="usage-item">
                <span>Run code to test locally</span>
              </div>
              <div className="usage-item">
                <span>Submit to earn stars</span>
              </div>
            </div>
            
            {/* Adaptive Learning Dashboard */}
            {useAdaptiveFeatures && (
              <div className="mt-4 space-y-4">
                {/* Cognitive State */}
                {cognitiveState && (
                  <div className="p-4 bg-white rounded-xl border-2 border-blue-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">🧠</span>
                      <h4 className="text-sm font-bold text-gray-800">Cognitive Profile</h4>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-gray-600 font-medium">Mastery Level</span>
                          <span className="font-bold text-blue-600">{Math.round(cognitiveState.mastery * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-blue-400 to-blue-600 h-2.5 rounded-full transition-all duration-500 shadow-sm"
                            style={{ width: `${cognitiveState.mastery * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-gray-600 font-medium">Struggle Index</span>
                          <span className="font-bold text-orange-600">{Math.round(cognitiveState.struggle * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-orange-400 to-orange-600 h-2.5 rounded-full transition-all duration-500 shadow-sm"
                            style={{ width: `${cognitiveState.struggle * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1.5">
                          <span className="text-gray-600 font-medium">Risk Score</span>
                          <span className="font-bold text-red-600">{Math.round(cognitiveState.risk * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-red-400 to-red-600 h-2.5 rounded-full transition-all duration-500 shadow-sm"
                            style={{ width: `${cognitiveState.risk * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Sandbox Config */}
                {sandboxConfig && (
                  <div className="p-4 bg-white rounded-xl border-2 border-green-100 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">⚙️</span>
                      <h4 className="text-sm font-bold text-gray-800">Adaptive Sandbox</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-gradient-to-br from-green-50 to-teal-50 p-3 rounded-lg border border-green-200">
                        <div className="text-xs text-gray-600 font-medium mb-1">CPU Quota</div>
                        <div className="text-lg font-bold text-green-700">{sandboxConfig.cpuQuota}%</div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-teal-50 p-3 rounded-lg border border-green-200">
                        <div className="text-xs text-gray-600 font-medium mb-1">Memory</div>
                        <div className="text-lg font-bold text-green-700">{sandboxConfig.memoryLimit}MB</div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-teal-50 p-3 rounded-lg border border-green-200">
                        <div className="text-xs text-gray-600 font-medium mb-1">Timeout</div>
                        <div className="text-lg font-bold text-green-700">{sandboxConfig.executionTimeout}ms</div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-teal-50 p-3 rounded-lg border border-green-200">
                        <div className="text-xs text-gray-600 font-medium mb-1">Security</div>
                        <div className="text-xs font-bold text-green-700 uppercase">{sandboxConfig.loggingLevel}</div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Info Banner */}
                {!cognitiveState && !sandboxConfig && (
                  <div className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200">
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">💡</span>
                      <div>
                        <h4 className="text-sm font-bold text-purple-800 mb-1">Adaptive Features Ready!</h4>
                        <p className="text-xs text-purple-700">Run your code to see your cognitive profile and adaptive sandbox in action!</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
        </div>

        <div className="editor-content">
          <div className="editor-header">
            <h1>{problem.title}</h1>
            <p>Difficulty: <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>
              {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
            </span></p>
          </div>

          <div className="code-editor-section">
            <div className="editor-toolbar">
              <div className="language-selector">
                <select
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    setCode(problem.starterCode?.[e.target.value] || '');
                    setTestResults([]);
                    setError('');
                  }}
                  className="language-dropdown"
                >
                  <option value="cpp">C++</option>
                  <option value="java">Java</option>
                  <option value="python">Python</option>
                </select>
              </div>
              <div className="code-stats">
                <span className="stat">Lines: {code.split('\n').length}</span>
                <span className="stat">Chars: {code.length}</span>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="// Write your solution here..."
              className="code-textarea"
            />

            <div className="editor-actions">
              <button
                onClick={runCode}
                disabled={isRunning}
                className="run-btn"
              >
                {isRunning ? 'Running...' : 'Run Code'}
              </button>

              {!useAdaptiveFeatures && (
                <button
                  onClick={getHint}
                  disabled={loadingHint || !code.trim()}
                  className="get-hint-btn"
                >
                  {loadingHint ? (
                    <>
                      <span className="btn-spinner">⏳</span>
                      Analyzing Code...
                    </>
                  ) : (
                    <>
                      Get AI Hint
                    </>
                  )}
                </button>
              )}

              <button
                onClick={submitSolution}
                disabled={isSubmitting}
                className="submit-btn"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Solution'}
              </button>

              <button
                onClick={() => setCode(problem.starterCode?.[language] || '')}
                className="clear-btn"
              >
                Reset Code
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {(testResults.length > 0 || isRunning || isSubmitting) && (
              <div className="output-section">
                <h3>Test Results</h3>

                {isRunning && (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600">Running your code...</p>
                  </div>
                )}

                {isSubmitting && (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
                    <p className="text-gray-600">Submitting solution...</p>
                  </div>
                )}

                {testResults.length > 0 && !isRunning && !isSubmitting && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-sm font-semibold text-gray-700">
                        {testResults.filter(t => t.passed).length} / {testResults.length} Tests Passed
                      </div>
                      <div className={`px-4 py-2 rounded-full text-sm font-bold ${
                        testResults.every(t => t.passed) 
                          ? 'bg-gradient-to-r from-green-400 to-green-600 text-white' 
                          : 'bg-gradient-to-r from-orange-400 to-orange-600 text-white'
                      }`}>
                        {testResults.every(t => t.passed) ? '🎉 All Passed!' : '⚠️ Some Failed'}
                      </div>
                    </div>
                    {testResults.map((test, index) => (
                      <div 
                        key={index} 
                        className={`p-5 rounded-xl border-2 transition-all ${
                          test.passed 
                            ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-300 hover:border-green-400' 
                            : 'bg-gradient-to-br from-red-50 to-pink-50 border-red-300 hover:border-red-400'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-bold text-gray-800 flex items-center gap-2">
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              test.passed ? 'bg-green-500' : 'bg-red-500'
                            } text-white font-bold`}>
                              {index + 1}
                            </span>
                            Test Case {index + 1}
                          </span>
                          <span className={`px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1 ${
                            test.passed 
                              ? 'bg-green-500 text-white shadow-sm' 
                              : 'bg-red-500 text-white shadow-sm'
                          }`}>
                            {test.passed ? '✓ Passed' : '✗ Failed'}
                          </span>
                        </div>
                        <div className="text-sm space-y-2 bg-white bg-opacity-60 p-3 rounded-lg">
                          <div className="flex gap-2">
                            <strong className="text-gray-700 min-w-[80px]">Input:</strong> 
                            <span className="text-gray-900 font-mono">{test.input}</span>
                          </div>
                          <div className="flex gap-2">
                            <strong className="text-gray-700 min-w-[80px]">Expected:</strong> 
                            <span className="text-gray-900 font-mono">{test.expected}</span>
                          </div>
                          <div className="flex gap-2">
                            <strong className="text-gray-700 min-w-[80px]">Your Output:</strong> 
                            <span className={`font-mono font-semibold ${
                              test.passed ? 'text-green-700' : 'text-red-700'
                            }`}>{test.output}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* Adaptive Chat Panel */}
            {useAdaptiveFeatures && problem && (
              <div className="mt-4">
                <AdaptiveChatPanel 
                  userId={userId}
                  problemId={problem._id}
                  code={code}
                  language={language}
                  sessionId={telemetry.sessionId}
                  cognitiveProfile={cognitiveState}
                  onMessageSent={() => setHintsUsed(prev => prev + 1)}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Problem Description Button */}
      <div className="fixed top-6 right-6 z-40">
        <button
          onClick={() => setShowProblemModal(true)}
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 font-semibold"
        >
          <span className="text-lg">📖</span>
          View Problem
        </button>
      </div>

      {showProblemModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden shadow-2xl">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">📖</span>
                  <div>
                    <h2 className="text-2xl font-bold">{problem.title}</h2>
                    <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${
                      problem.difficulty === 'easy' ? 'bg-green-400' :
                      problem.difficulty === 'medium' ? 'bg-yellow-400' :
                      'bg-red-400'
                    } text-white`}>
                      {problem.difficulty.toUpperCase()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setShowProblemModal(false)}
                  className="text-white hover:bg-white hover:bg-opacity-20 rounded-full w-10 h-10 flex items-center justify-center text-2xl transition-all"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(85vh - 100px)' }}>
              <div className="prose max-w-none">
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                    <span>📝</span> Problem Description
                  </h3>
                  <div className="whitespace-pre-line text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl">
                    {problem.description}
                  </div>
                </div>

                {problem.examples && problem.examples.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                      <span>💡</span> Examples
                    </h3>
                    {problem.examples.map((example, index) => (
                      <div key={index} className="bg-gradient-to-br from-blue-50 to-purple-50 p-5 rounded-xl mb-3 border-2 border-blue-200">
                        <div className="font-bold text-blue-900 mb-3 flex items-center gap-2">
                          <span className="bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">
                            {index + 1}
                          </span>
                          Example {index + 1}
                        </div>
                        <div className="text-sm space-y-2 bg-white bg-opacity-70 p-3 rounded-lg">
                          <div><strong className="text-gray-700">Input:</strong> <span className="font-mono text-gray-900">{example.input}</span></div>
                          <div><strong className="text-gray-700">Output:</strong> <span className="font-mono text-gray-900">{example.output}</span></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Modal */}
      {showStatsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-gradient-to-br from-pink-300 via-purple-300 to-indigo-300 rounded-2xl p-8 max-w-md w-full mx-4 text-center shadow-2xl border-4 border-white transform animate-bounce-in">
            <div className="text-7xl mb-4 animate-pulse">🎉</div>
            <h2 className="text-3xl font-bold text-white mb-6 drop-shadow-lg">Congratulations!</h2>
            <div className="space-y-4 mb-8">
              <div className="bg-white bg-opacity-90 p-5 rounded-xl shadow-lg border-2 border-blue-200">
                <div className="text-3xl font-bold text-blue-600 mb-1">{starsEarned}</div>
                <div className="text-sm font-semibold text-blue-800">⭐ Stars Earned</div>
              </div>
              <div className="bg-white bg-opacity-90 p-5 rounded-xl shadow-lg border-2 border-green-200">
                <div className="text-3xl font-bold text-green-600 mb-1">{hintsUsed}</div>
                <div className="text-sm font-semibold text-green-800">💡 Hints Used</div>
              </div>
              <div className="bg-white bg-opacity-90 p-5 rounded-xl shadow-lg border-2 border-purple-200">
                <div className="text-3xl font-bold text-purple-600 mb-1">{Math.floor(timeTaken / 60)}:{(timeTaken % 60).toString().padStart(2, '0')}</div>
                <div className="text-sm font-semibold text-purple-800">⏱️ Time Taken</div>
              </div>
            </div>
            <div className="bg-white bg-opacity-80 rounded-lg p-3">
              <p className="text-sm font-medium text-gray-700">Loading next challenge...</p>
            </div>
          </div>
        </div>
      )}

      {showStatsModal && <ConfettiBurst />}
      {showHint && !useAdaptiveFeatures && <HintPanel hint={hint} onClose={closeHint} />}
    </div>
  );
}

export default CodeRunner;
