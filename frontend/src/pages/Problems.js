import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ProgressBar from '../components/ProgressBar';
import Toast from '../components/Toast';

// Static LeetCode problems data - Expanded to 30 problems each
const mockProblems = {
  easy: [
    { title: 'Two Sum', url: 'https://leetcode.com/problems/two-sum/', topic: 'Array', stars: 5 },
    { title: 'Valid Parentheses', url: 'https://leetcode.com/problems/valid-parentheses/', topic: 'Stack', stars: 5 },
    { title: 'Merge Two Sorted Lists', url: 'https://leetcode.com/problems/merge-two-sorted-lists/', topic: 'Linked List', stars: 5 },
    { title: 'Maximum Subarray', url: 'https://leetcode.com/problems/maximum-subarray/', topic: 'Array', stars: 5 },
    { title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', topic: 'Dynamic Programming', stars: 5 },
    { title: 'Best Time to Buy and Sell Stock', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/', topic: 'Array', stars: 5 },
    { title: 'Contains Duplicate', url: 'https://leetcode.com/problems/contains-duplicate/', topic: 'Array', stars: 5 },
    { title: 'Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/', topic: 'Linked List', stars: 5 },
    { title: 'Intersection of Two Linked Lists', url: 'https://leetcode.com/problems/intersection-of-two-linked-lists/', topic: 'Linked List', stars: 5 },
    { title: 'Majority Element', url: 'https://leetcode.com/problems/majority-element/', topic: 'Array', stars: 5 },
    { title: 'Reverse Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/', topic: 'Linked List', stars: 5 },
    { title: 'Palindrome Linked List', url: 'https://leetcode.com/problems/palindrome-linked-list/', topic: 'Linked List', stars: 5 },
    { title: 'Remove Duplicates from Sorted Array', url: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/', topic: 'Array', stars: 5 },
    { title: 'Single Number', url: 'https://leetcode.com/problems/single-number/', topic: 'Bit Manipulation', stars: 5 },
    { title: 'Happy Number', url: 'https://leetcode.com/problems/happy-number/', topic: 'Math', stars: 5 },
    { title: 'Move Zeroes', url: 'https://leetcode.com/problems/move-zeroes/', topic: 'Array', stars: 5 },
    { title: 'Isomorphic Strings', url: 'https://leetcode.com/problems/isomorphic-strings/', topic: 'String', stars: 5 },
    { title: 'Minimum Depth of Binary Tree', url: 'https://leetcode.com/problems/minimum-depth-of-binary-tree/', topic: 'Tree', stars: 5 },
    { title: 'Same Tree', url: 'https://leetcode.com/problems/same-tree/', topic: 'Tree', stars: 5 },
    { title: 'Symmetric Tree', url: 'https://leetcode.com/problems/symmetric-tree/', topic: 'Tree', stars: 5 },
    { title: 'Path Sum', url: 'https://leetcode.com/problems/path-sum/', topic: 'Tree', stars: 5 },
    { title: 'Pascal\'s Triangle', url: 'https://leetcode.com/problems/pascals-triangle/', topic: 'Array', stars: 5 },
    { title: 'Valid Anagram', url: 'https://leetcode.com/problems/valid-anagram/', topic: 'String', stars: 5 },
    { title: 'Binary Tree Inorder Traversal', url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/', topic: 'Tree', stars: 5 },
    { title: 'Convert Sorted Array to Binary Search Tree', url: 'https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/', topic: 'Tree', stars: 5 },
    { title: 'Balanced Binary Tree', url: 'https://leetcode.com/problems/balanced-binary-tree/', topic: 'Tree', stars: 5 },
    { title: 'Minimum Absolute Difference in BST', url: 'https://leetcode.com/problems/minimum-absolute-difference-in-bst/', topic: 'Tree', stars: 5 },
    { title: 'Diameter of Binary Tree', url: 'https://leetcode.com/problems/diameter-of-binary-tree/', topic: 'Tree', stars: 5 },
    { title: 'Merge Sorted Array', url: 'https://leetcode.com/problems/merge-sorted-array/', topic: 'Array', stars: 5 },
    { title: 'Remove Element', url: 'https://leetcode.com/problems/remove-element/', topic: 'Array', stars: 5 }
  ],
  medium: [
    { title: 'Add Two Numbers', url: 'https://leetcode.com/problems/add-two-numbers/', topic: 'Linked List', stars: 7 },
    { title: 'Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/', topic: 'String', stars: 7 },
    { title: '3Sum', url: 'https://leetcode.com/problems/3sum/', topic: 'Array', stars: 7 },
    { title: 'Container With Most Water', url: 'https://leetcode.com/problems/container-with-most-water/', topic: 'Array', stars: 7 },
    { title: 'Letter Combinations of a Phone Number', url: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/', topic: 'Backtracking', stars: 7 },
    { title: 'Generate Parentheses', url: 'https://leetcode.com/problems/generate-parentheses/', topic: 'Backtracking', stars: 7 },
    { title: 'Merge k Sorted Lists', url: 'https://leetcode.com/problems/merge-k-sorted-lists/', topic: 'Linked List', stars: 7 },
    { title: 'Search in Rotated Sorted Array', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/', topic: 'Array', stars: 7 },
    { title: 'Combination Sum', url: 'https://leetcode.com/problems/combination-sum/', topic: 'Backtracking', stars: 7 },
    { title: 'Permutations', url: 'https://leetcode.com/problems/permutations/', topic: 'Backtracking', stars: 7 },
    { title: 'Jump Game', url: 'https://leetcode.com/problems/jump-game/', topic: 'Array', stars: 7 },
    { title: 'Merge Intervals', url: 'https://leetcode.com/problems/merge-intervals/', topic: 'Array', stars: 7 },
    { title: 'Unique Paths', url: 'https://leetcode.com/problems/unique-paths/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Minimum Path Sum', url: 'https://leetcode.com/problems/minimum-path-sum/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Coin Change', url: 'https://leetcode.com/problems/coin-change/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Longest Increasing Subsequence', url: 'https://leetcode.com/problems/longest-increasing-subsequence/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Word Break', url: 'https://leetcode.com/problems/word-break/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'House Robber', url: 'https://leetcode.com/problems/house-robber/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'House Robber II', url: 'https://leetcode.com/problems/house-robber-ii/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Decode Ways', url: 'https://leetcode.com/problems/decode-ways/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Unique Binary Search Trees', url: 'https://leetcode.com/problems/unique-binary-search-trees/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Interleaving String', url: 'https://leetcode.com/problems/interleaving-string/', topic: 'Dynamic Programming', stars: 7 },
    { title: 'Validate Binary Search Tree', url: 'https://leetcode.com/problems/validate-binary-search-tree/', topic: 'Tree', stars: 7 },
    { title: 'Binary Tree Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/', topic: 'Tree', stars: 7 },
    { title: 'Construct Binary Tree from Preorder and Inorder Traversal', url: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/', topic: 'Tree', stars: 7 },
    { title: 'Flatten Binary Tree to Linked List', url: 'https://leetcode.com/problems/flatten-binary-tree-to-linked-list/', topic: 'Tree', stars: 7 },
    { title: 'Populating Next Right Pointers in Each Node', url: 'https://leetcode.com/problems/populating-next-right-pointers-in-each-node/', topic: 'Tree', stars: 7 },
    { title: 'Lowest Common Ancestor of a Binary Tree', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/', topic: 'Tree', stars: 7 },
    { title: 'Word Search', url: 'https://leetcode.com/problems/word-search/', topic: 'Backtracking', stars: 7 }
  ],
  hard: [
    { title: 'Median of Two Sorted Arrays', url: 'https://leetcode.com/problems/median-of-two-sorted-arrays/', topic: 'Array', stars: 10 },
    { title: 'Regular Expression Matching', url: 'https://leetcode.com/problems/regular-expression-matching/', topic: 'String', stars: 10 },
    { title: 'Trapping Rain Water', url: 'https://leetcode.com/problems/trapping-rain-water/', topic: 'Array', stars: 10 },
    { title: 'N-Queens', url: 'https://leetcode.com/problems/n-queens/', topic: 'Backtracking', stars: 10 },
    { title: 'Sudoku Solver', url: 'https://leetcode.com/problems/sudoku-solver/', topic: 'Backtracking', stars: 10 },
    { title: 'Word Ladder', url: 'https://leetcode.com/problems/word-ladder/', topic: 'Graph', stars: 10 },
    { title: 'Longest Consecutive Sequence', url: 'https://leetcode.com/problems/longest-consecutive-sequence/', topic: 'Array', stars: 10 },
    { title: 'Alien Dictionary', url: 'https://leetcode.com/problems/alien-dictionary/', topic: 'Graph', stars: 10 },
    { title: 'Serialize and Deserialize Binary Tree', url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/', topic: 'Tree', stars: 10 },
    { title: 'Word Break II', url: 'https://leetcode.com/problems/word-break-ii/', topic: 'Dynamic Programming', stars: 10 },
    { title: 'Sliding Window Maximum', url: 'https://leetcode.com/problems/sliding-window-maximum/', topic: 'Array', stars: 10 },
    { title: 'Find Median from Data Stream', url: 'https://leetcode.com/problems/find-median-from-data-stream/', topic: 'Heap', stars: 10 },
    { title: 'Maximum Frequency Stack', url: 'https://leetcode.com/problems/maximum-frequency-stack/', topic: 'Stack', stars: 10 },
    { title: 'All O\'one Data Structure', url: 'https://leetcode.com/problems/all-oone-data-structure/', topic: 'Design', stars: 10 },
    { title: 'LFU Cache', url: 'https://leetcode.com/problems/lfu-cache/', topic: 'Design', stars: 10 },
    { title: 'Basic Calculator', url: 'https://leetcode.com/problems/basic-calculator/', topic: 'Stack', stars: 10 },
    { title: 'Maximal Rectangle', url: 'https://leetcode.com/problems/maximal-rectangle/', topic: 'Array', stars: 10 },
    { title: 'Largest Rectangle in Histogram', url: 'https://leetcode.com/problems/largest-rectangle-in-histogram/', topic: 'Stack', stars: 10 },
    { title: 'Binary Tree Maximum Path Sum', url: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/', topic: 'Tree', stars: 10 },
    { title: 'Edit Distance', url: 'https://leetcode.com/problems/edit-distance/', topic: 'Dynamic Programming', stars: 10 },
    { title: 'Distinct Subsequences', url: 'https://leetcode.com/problems/distinct-subsequences/', topic: 'Dynamic Programming', stars: 10 },
    { title: 'Wildcard Matching', url: 'https://leetcode.com/problems/wildcard-matching/', topic: 'Dynamic Programming', stars: 10 },
    { title: 'Interleaving String', url: 'https://leetcode.com/problems/interleaving-string/', topic: 'Dynamic Programming', stars: 10 },
    { title: 'Scramble String', url: 'https://leetcode.com/problems/scramble-string/', topic: 'Dynamic Programming', stars: 10 },
    { title: 'Best Time to Buy and Sell Stock III', url: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/', topic: 'Dynamic Programming', stars: 10 },
    { title: 'Binary Tree Postorder Traversal', url: 'https://leetcode.com/problems/binary-tree-postorder-traversal/', topic: 'Tree', stars: 10 },
    { title: 'Recover Binary Search Tree', url: 'https://leetcode.com/problems/recover-binary-search-tree/', topic: 'Tree', stars: 10 },
    { title: 'Binary Tree Upside Down', url: 'https://leetcode.com/problems/binary-tree-upside-down/', topic: 'Tree', stars: 10 },
    { title: 'Count of Smaller Numbers After Self', url: 'https://leetcode.com/problems/count-of-smaller-numbers-after-self/', topic: 'Binary Indexed Tree', stars: 10 },
    { title: 'The Skyline Problem', url: 'https://leetcode.com/problems/the-skyline-problem/', topic: 'Divide and Conquer', stars: 10 }
  ]
};

function Problems() {
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState(null);
  const [suggestedDifficulty, setSuggestedDifficulty] = useState(null);
  const [displayedLeetCode, setDisplayedLeetCode] = useState([]);
  const [completedLeetCode, setCompletedLeetCode] = useState([]);

  useEffect(() => {
    // Get difficulty from localStorage or default to 'easy'
    const difficulty = localStorage.getItem('suggestedDifficulty') || 'easy';
    setSuggestedDifficulty(difficulty);
    
    // Load completed problems from localStorage
    const savedCompleted = JSON.parse(localStorage.getItem('completedLeetCode') || '[]');
    initializeLeetCodeProblems(difficulty, savedCompleted);
    
    // Load user data from localStorage
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData) {
      setUser(userData);
    }
  }, []);

  const initializeLeetCodeProblems = (difficulty, savedCompleted = []) => {
    const allProblems = mockProblems[difficulty] || [];
    const shuffled = [...allProblems].sort(() => Math.random() - 0.5);
    const remainingProblems = shuffled.filter(p => !savedCompleted.some(c => c.title === p.title));
    setDisplayedLeetCode(remainingProblems.slice(0, 5));
    setCompletedLeetCode(savedCompleted);
  };

  const completeLeetCodeProblem = async (problemIndex) => {
    const problem = displayedLeetCode[problemIndex];
    const starsAwarded = suggestedDifficulty === 'easy' ? 5 : suggestedDifficulty === 'medium' ? 7 : 10;

    try {
      // Update stars in backend
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user'));
      const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

      const response = await axios.put(`${apiBase}/api/profile/${userData.id}`, {
        stars: starsAwarded
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update local state with response data
      setUser(response.data);

      // Update localStorage
      localStorage.setItem('user', JSON.stringify(response.data));

      // Add to completed list
      const newCompleted = [...completedLeetCode, problem];
      setCompletedLeetCode(newCompleted);

      // Save to localStorage
      localStorage.setItem('completedLeetCode', JSON.stringify(newCompleted));

      // Remove from displayed and add a new one if available
      const remainingProblems = mockProblems[suggestedDifficulty].filter(p =>
        !newCompleted.some(c => c.title === p.title) && !displayedLeetCode.some(d => d.title === p.title)
      );
      const newDisplayed = displayedLeetCode.filter((_, i) => i !== problemIndex);
      if (remainingProblems.length > 0) {
        const randomIndex = Math.floor(Math.random() * remainingProblems.length);
        newDisplayed.push(remainingProblems[randomIndex]);
      }

      setDisplayedLeetCode(newDisplayed);

      // Show toast
      setToast({ message: `LeetCode problem completed! +${starsAwarded} stars awarded!`, type: 'success' });
    } catch (error) {
      console.error('Error updating stars:', error);
      setToast({ message: 'Failed to update stars. Please try again.', type: 'error' });
    }
  };

  const closeToast = () => {
    setToast(null);
  };

  return (
    <div className="problems-container">
      <h1>LeetCode Problems</h1>
      
      {/* Difficulty Selector */}
      <div className="difficulty-selector" style={{ marginBottom: '24px' }}>
        <label style={{ marginRight: '12px', fontWeight: '600' }}>Select Difficulty:</label>
        <button 
          onClick={() => {
            setSuggestedDifficulty('easy');
            localStorage.setItem('suggestedDifficulty', 'easy');
            initializeLeetCodeProblems('easy', completedLeetCode);
          }}
          style={{ 
            padding: '8px 16px', 
            marginRight: '8px',
            background: suggestedDifficulty === 'easy' ? '#48bb78' : '#e2e8f0',
            color: suggestedDifficulty === 'easy' ? 'white' : '#2d3748',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Easy
        </button>
        <button 
          onClick={() => {
            setSuggestedDifficulty('medium');
            localStorage.setItem('suggestedDifficulty', 'medium');
            initializeLeetCodeProblems('medium', completedLeetCode);
          }}
          style={{ 
            padding: '8px 16px', 
            marginRight: '8px',
            background: suggestedDifficulty === 'medium' ? '#ed8936' : '#e2e8f0',
            color: suggestedDifficulty === 'medium' ? 'white' : '#2d3748',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Medium
        </button>
        <button 
          onClick={() => {
            setSuggestedDifficulty('hard');
            localStorage.setItem('suggestedDifficulty', 'hard');
            initializeLeetCodeProblems('hard', completedLeetCode);
          }}
          style={{ 
            padding: '8px 16px',
            background: suggestedDifficulty === 'hard' ? '#f56565' : '#e2e8f0',
            color: suggestedDifficulty === 'hard' ? 'white' : '#2d3748',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontWeight: '600'
          }}
        >
          Hard
        </button>
      </div>
      
      <ProgressBar progress={(completedLeetCode.length / 30) * 100} label={`LeetCode Progress: ${completedLeetCode.length}/30 problems`} />

      {displayedLeetCode.length > 0 && (
        <div className="suggested-problems">
          <h2>Suggested LeetCode Problems ({suggestedDifficulty ? suggestedDifficulty.charAt(0).toUpperCase() + suggestedDifficulty.slice(1) : 'Easy'})</h2>
          <div className="leetcode-list">
            {displayedLeetCode.map((problem, index) => (
              <div key={index} className="leetcode-problem-item">
                <a
                  href={problem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leetcode-problem"
                >
                  <span className="problem-number">{index + 1}.</span>
                  <span className="problem-title">{problem.title}</span>
                  <span className="external-link">↗</span>
                </a>
                <button
                  className="complete-leetcode-btn"
                  onClick={() => completeLeetCodeProblem(index)}
                >
                  Mark as Completed (+{suggestedDifficulty === 'easy' ? 5 : suggestedDifficulty === 'medium' ? 7 : 10}⭐)
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {completedLeetCode.length > 0 && (
        <div className="completed-problems">
          <h2>Completed Problems ({completedLeetCode.length})</h2>
          <div className="leetcode-list">
            {completedLeetCode.map((problem, index) => (
              <div key={index} className="leetcode-problem-item completed">
                <a
                  href={problem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leetcode-problem"
                >
                  <span className="problem-number">✓</span>
                  <span className="problem-title">{problem.title}</span>
                  <span className="external-link">↗</span>
                </a>
                <span className="completed-badge">Completed</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={closeToast} />}
    </div>
  );
}

export default Problems;
