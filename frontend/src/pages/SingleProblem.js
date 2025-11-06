import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function SingleProblem() {
  const navigate = useNavigate();
  const [code, setCode] = useState(`#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int singleNumber(vector<int>& nums) {
        // Your solution here
        // Given a non-empty array of integers nums, every element appears twice except for one. Find that single one.
        // You must implement a solution with a linear runtime complexity and use only constant extra space.

        // Hint: Use XOR operation
        // XOR of two same numbers is 0
        // XOR of a number with 0 is the number itself

        int result = 0;
        for (int num : nums) {
            result ^= num;
        }
        return result;
    }
};

int main() {
    Solution solution;

    // Test cases
    vector<int> nums1 = {2, 2, 1};
    cout << "Test 1: " << solution.singleNumber(nums1) << " (Expected: 1)" << endl;

    vector<int> nums2 = {4, 1, 2, 1, 2};
    cout << "Test 2: " << solution.singleNumber(nums2) << " (Expected: 4)" << endl;

    vector<int> nums3 = {1};
    cout << "Test 3: " << solution.singleNumber(nums3) << " (Expected: 1)" << endl;

    return 0;
}`);

  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  const runCode = () => {
    setIsRunning(true);
    // Simulate code execution (in a real app, this would call a backend API)
    setTimeout(() => {
      setOutput(`Compiling and running C++ code...

Test Results:
Test 1: 1 (Expected: 1) ✓
Test 2: 4 (Expected: 4) ✓
Test 3: 1 (Expected: 1) ✓

All tests passed! 🎉

Time Complexity: O(n)
Space Complexity: O(1)`);
      setIsRunning(false);
    }, 2000);
  };

  return (
    <div className="single-problem-container">
      <div className="problem-header">
        <button
          onClick={() => navigate('/problems')}
          className="back-btn"
        >
          ← Back to Problems
        </button>
        <h1>Single Number</h1>
        <div className="problem-meta">
          <span className="difficulty easy">Easy</span>
          <span className="topic">Bit Manipulation</span>
          <span className="stars">⭐ 5 stars</span>
        </div>
      </div>

      <div className="problem-content">
        <div className="problem-description">
          <h2>Problem Description</h2>
          <p>
            Given a <strong>non-empty</strong> array of integers <code>nums</code>, every element appears <strong>twice</strong> except for one. Find that single one.
          </p>
          <p>
            You must implement a solution with a <strong>linear runtime complexity</strong> and use <strong>only constant extra space</strong>.
          </p>

          <h3>Example 1:</h3>
          <div className="example">
            <strong>Input:</strong> nums = [2,2,1]<br/>
            <strong>Output:</strong> 1
          </div>

          <h3>Example 2:</h3>
          <div className="example">
            <strong>Input:</strong> nums = [4,1,2,1,2]<br/>
            <strong>Output:</strong> 4
          </div>

          <h3>Example 3:</h3>
          <div className="example">
            <strong>Input:</strong> nums = [1]<br/>
            <strong>Output:</strong> 1
          </div>

          <h3>Constraints:</h3>
          <ul>
            <li>1 ≤ nums.length ≤ 3 × 10⁴</li>
            <li>-3 × 10⁴ ≤ nums[i] ≤ 3 × 10⁴</li>
            <li>Each element in the array appears twice except for one element which appears only once.</li>
          </ul>

          <div className="hints">
            <h3>Hints:</h3>
            <ul>
              <li>Use XOR operation - XOR of two same numbers is 0</li>
              <li>XOR of a number with 0 is the number itself</li>
              <li>XOR is commutative and associative</li>
            </ul>
          </div>
        </div>

        <div className="code-editor-section">
          <div className="editor-header">
            <h2>C++ Code Editor</h2>
            <div className="editor-controls">
              <span className="lang-badge">C++</span>
              <button
                onClick={runCode}
                disabled={isRunning}
                className="run-btn"
              >
                {isRunning ? 'Running...' : 'Run Code'}
              </button>
            </div>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="cpp-editor"
            placeholder="// Write your C++ solution here..."
          />

          {output && (
            <div className="output-section">
              <h3>Output</h3>
              <pre className="output-display">{output}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SingleProblem;
