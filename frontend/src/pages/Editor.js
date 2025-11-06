import React, { useState } from 'react';
import axios from 'axios';
import HintPanel from '../components/HintPanel';
import './Editor.css';

function Editor() {
  const [code, setCode] = useState(`#include <bits/stdc++.h>
using namespace std;
int main(){
    cout << "Hello, World!" << endl;
    return 0; 
    
}`);
  const [language, setLanguage] = useState('cpp');
  const [hint, setHint] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);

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

  const runCode = async () => {
    if (!code.trim()) {
      setError('Please write some code first');
      return;
    }

    setIsRunning(true);
    setError('');
    setOutput('');

    try {
      const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
      const res = await axios.post(`${apiBase}/api/execute`, {
        code,
        language
      });

      if (res.data.success) {
        setOutput(res.data.output);
      } else {
        setError(res.data.output);
      }
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to execute code. Please try again.');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="editor-container">
      <div className="editor-main">
        <div className="editor-sidebar">
          <div className="sidebar-header">
            <h2>AI Code Assistant</h2>
            <p>Get intelligent hints for your DSA problems</p>
          </div>

          <div className="hint-features">
            <div className="feature-card">
              <div className="feature-content">
                <h4>Smart Analysis</h4>
                <p>AI analyzes your code patterns and provides targeted suggestions</p>
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-content">
                <h4>Instant Feedback</h4>
                <p>Get immediate hints to improve your solutions</p>
              </div>
            </div>

            <div className="feature-card">
              <div className="feature-content">
                <h4>Problem-Specific</h4>
                <p>Hints tailored to common DSA problem types</p>
              </div>
            </div>
          </div>

          <div className="usage-info">
            <div className="usage-item">
              <span>Write or paste your code</span>
            </div>
            <div className="usage-item">
              <span>Click "Get AI Hint" for assistance</span>
            </div>
            <div className="usage-item">
              <span>Each hint costs 1 hint usage</span>
            </div>
          </div>
        </div>

        <div className="editor-content">
          <div className="editor-header">
            <h1>Code Editor</h1>
            <p>Write your DSA solution and get AI-powered hints</p>
          </div>

          <div className="code-editor-section">
            <div className="editor-toolbar">
              <div className="language-selector">
                <select
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    setCode(getDefaultCode(e.target.value));
                    setOutput('');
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
              placeholder="// Write your DSA code here...
// Example: Two Sum problem
function twoSum(nums, target) {
    // Your solution here
}"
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

              <button
                onClick={getHint}
                disabled={loading || !code.trim()}
                className="get-hint-btn"
              >
                {loading ? (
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

              <button
                onClick={() => setCode(getDefaultCode(language))}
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

            {(output || isRunning) && (
              <div className="output-section">
                <h3>Output</h3>
                <pre className="output-display">
                  {isRunning ? 'Executing code...' : output || 'No output'}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
      {showHint && <HintPanel hint={hint} onClose={closeHint} />}
    </div>
  );
}

const getDefaultCode = (lang) => {
  switch (lang) {
    case 'cpp':
      return `#include <bits/stdc++.h>
using namespace std;
int main(){
    cout<<"Hello, World!"<<endl;
    return 0;
}`;
    case 'java':
      return `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}`;
    case 'python':
      return `print("Hello, World!")`;
    default:
      return '';
  }
};

export default Editor;
