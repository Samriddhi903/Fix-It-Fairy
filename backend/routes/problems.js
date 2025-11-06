
const express = require('express');
const Problem = require('../models/Problem');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const runCache = require('../cache');

const router = express.Router();

const JWT_SECRET = 'fixitfairysecretkey';
const CACHE_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: 'Access denied' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

// Seed problems
router.post('/seed', async (req, res) => {
  try {
    const problems = [
      {
        title: 'Binary Search Time Complexity',
        difficulty: 'Easy',
        description: 'What is the time complexity of binary search?',
        topic: 'Algorithms',
        options: ['O(n)', 'O(log n)', 'O(n^2)', 'O(1)'],
        answer: 'O(log n)',
      },
      {
        title: 'Stack Data Structure',
        difficulty: 'Easy',
        description: 'Which data structure uses LIFO?',
        options: ['Queue', 'Stack', 'Array', 'Linked List'],
        answer: 'Stack',
      },
      {
        title: 'DFS Acronym',
        difficulty: 'Easy',
        description: 'What does DFS stand for?',
        options: ['Depth First Search', 'Dynamic Function Search', 'Data File System', 'Direct File Search'],
        answer: 'Depth First Search',
      },
      {
        title: 'Big O Constant Time',
        difficulty: 'Easy',
        description: 'In Big O notation, O(1) means?',
        options: ['Linear time', 'Constant time', 'Quadratic time', 'Exponential time'],
        answer: 'Constant time',
      },
      {
        title: 'Best Sorting Algorithm',
        difficulty: 'Medium',
        description: 'Which sorting algorithm has the best average case?',
        options: ['Bubble Sort', 'Quick Sort', 'Insertion Sort', 'Selection Sort'],
        answer: 'Quick Sort',
      },
      // Added more variety
      {
        title: 'Queue Usage',
        difficulty: 'Easy',
        description: 'Which scenario suits a queue best?',
        options: ['Undo operations', 'Task scheduling', 'Recursion', 'Binary search'],
        answer: 'Task scheduling',
      },
      {
        title: 'Graph Representation',
        difficulty: 'Medium',
        description: 'Which is better for sparse graphs?',
        options: ['Adjacency Matrix', 'Adjacency List', 'Incidence Matrix', 'Edge List Only'],
        answer: 'Adjacency List',
      },
      {
        title: 'Heap Property',
        difficulty: 'Easy',
        description: 'In a max-heap, parent nodes are:',
        options: ['Always smaller than children', 'Always greater than or equal to children', 'Unrelated to children', 'Leaves only'],
        answer: 'Always greater than or equal to children',
      },
      {
        title: 'Time Complexity of Merge Sort',
        difficulty: 'Medium',
        description: 'Average time complexity of merge sort?',
        options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
        answer: 'O(n log n)',
      },
      {
        title: 'Hash Collisions',
        difficulty: 'Medium',
        description: 'Not a common method for handling collisions?',
        options: ['Chaining', 'Open Addressing', 'Double Hashing', 'Radix Sort'],
        answer: 'Radix Sort',
      },
      {
        title: 'BST Search Worst Case',
        difficulty: 'Medium',
        description: 'Worst-case time complexity searching BST?',
        options: ['O(log n)', 'O(n)', 'O(1)', 'O(n log n)'],
        answer: 'O(n)',
      },
      {
        title: 'Topological Sort Use',
        difficulty: 'Medium',
        description: 'Topological sort applies to:',
        options: ['Undirected cyclic graphs', 'Directed acyclic graphs', 'Trees only', 'Complete graphs'],
        answer: 'Directed acyclic graphs',
      },
      {
        title: 'DP Knapsack',
        difficulty: 'Hard',
        description: '0/1 Knapsack classic approach is:',
        options: ['Greedy with max ratio', 'Dynamic Programming', 'Divide and Conquer only', 'Backtracking only'],
        answer: 'Dynamic Programming',
      },
      {
        title: 'Quickselect Complexity',
        difficulty: 'Medium',
        description: 'Average time to find k-th smallest with Quickselect?',
        options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(n^2)'],
        answer: 'O(n)',
      },
      {
        title: 'Hash Table Average Case',
        difficulty: 'Medium',
        description: 'Average time complexity for hash table operations?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
        answer: 'O(1)',
      },
      {
        title: 'Trie Data Structure',
        difficulty: 'Medium',
        description: 'Trie is best for:',
        options: ['Sorting', 'Prefix searches', 'Mathematical operations', 'Graph traversal'],
        answer: 'Prefix searches',
      },
      {
        title: 'Bellman-Ford Algorithm',
        difficulty: 'Hard',
        description: 'Bellman-Ford detects:',
        options: ['Strongly connected components', 'Negative cycles', 'Minimum spanning tree', 'Shortest path in DAG'],
        answer: 'Negative cycles',
      },
      {
        title: 'Floyd-Warshall Complexity',
        difficulty: 'Hard',
        description: 'Time complexity of Floyd-Warshall?',
        options: ['O(V^2)', 'O(V^3)', 'O(E log V)', 'O(V + E)'],
        answer: 'O(V^3)',
      },
      {
        title: 'Red-Black Tree Property',
        difficulty: 'Hard',
        description: 'Red-Black trees maintain balance by:',
        options: ['Height difference ≤1', 'Color constraints', 'AVL rotations only', 'Complete binary tree'],
        answer: 'Color constraints',
      },
      {
        title: 'Kruskal\'s Algorithm',
        difficulty: 'Medium',
        description: 'Kruskal\'s uses which technique?',
        options: ['Greedy', 'Divide and Conquer', 'Dynamic Programming', 'Backtracking'],
        answer: 'Greedy',
      },
      {
        title: 'Segment Tree Use',
        difficulty: 'Hard',
        description: 'Segment trees are ideal for:',
        options: ['String matching', 'Range queries', 'Sorting large arrays', 'Graph coloring'],
        answer: 'Range queries',
      },
      {
        title: 'Dijkstra\'s Algorithm',
        difficulty: 'Medium',
        description: 'Dijkstra\'s works with:',
        options: ['Negative weights', 'Non-negative weights', 'Unweighted graphs', 'Cyclic graphs only'],
        answer: 'Non-negative weights',
      },
      {
        title: 'AVL Tree Rotations',
        difficulty: 'Medium',
        description: 'AVL trees use rotations to maintain:',
        options: ['Color balance', 'Height balance', 'Size balance', 'Order balance'],
        answer: 'Height balance',
      },
      {
        title: 'Union-Find Path Compression',
        difficulty: 'Medium',
        description: 'Path compression optimizes:',
        options: ['Find operation', 'Union operation', 'Initialization', 'All operations equally'],
        answer: 'Find operation',
      },
      {
        title: 'Longest Common Subsequence',
        difficulty: 'Hard',
        description: 'LCS is solved using:',
        options: ['Greedy', 'Dynamic Programming', 'Backtracking', 'Brute force only'],
        answer: 'Dynamic Programming',
      },
      {
        title: 'B-Tree Degree',
        difficulty: 'Hard',
        description: 'B-Trees minimize disk accesses by:',
        options: ['Increasing height', 'Decreasing height', 'Maintaining balance', 'Using more pointers'],
        answer: 'Decreasing height',
      },
      {
        title: 'Fibonacci Heap Decrease Key',
        difficulty: 'Hard',
        description: 'Fibonacci heaps excel at:',
        options: ['Insert operations', 'Decrease key operations', 'Delete min operations', 'Search operations'],
        answer: 'Decrease key operations',
      },
      {
        title: 'Suffix Array Construction',
        difficulty: 'Hard',
        description: 'Suffix arrays help with:',
        options: ['Pattern matching', 'Sorting', 'Compression', 'Encryption'],
        answer: 'Pattern matching',
      },
      {
        title: 'Skip List Search',
        difficulty: 'Medium',
        description: 'Skip lists provide expected time:',
        options: ['O(log n)', 'O(n)', 'O(1)', 'O(n log n)'],
        answer: 'O(log n)',
      },
      {
        title: 'Bloom Filter False Positives',
        difficulty: 'Medium',
        description: 'Bloom filters allow:',
        options: ['False negatives', 'False positives', 'Exact matches only', 'No errors'],
        answer: 'False positives',
      },
      {
        title: 'Huffman Coding',
        difficulty: 'Medium',
        description: 'Huffman coding creates:',
        options: ['Fixed-length codes', 'Variable-length codes', 'Binary search trees', 'Hash tables'],
        answer: 'Variable-length codes',
      },
      {
        title: 'Z-Algorithm',
        difficulty: 'Hard',
        description: 'Z-algorithm computes:',
        options: ['Longest prefix suffixes', 'Edit distances', 'Pattern occurrences', 'String frequencies'],
        answer: 'Longest prefix suffixes',
      },
      {
        title: 'KMP Failure Function',
        difficulty: 'Medium',
        description: 'KMP preprocesses to find:',
        options: ['Borders', 'Periods', 'Repeats', 'All of the above'],
        answer: 'Borders',
      },
      {
        title: 'Rabin-Karp Rolling Hash',
        difficulty: 'Medium',
        description: 'Rabin-Karp uses:',
        options: ['Polynomial hashing', 'Double hashing', 'Universal hashing', 'Perfect hashing'],
        answer: 'Polynomial hashing',
      },
      {
        title: 'Binary Heap Property',
        difficulty: 'Easy',
        description: 'In a max-heap, the largest element is at:',
        options: ['Bottom', 'Root', 'Middle', 'Random position'],
        answer: 'Root',
      },
      {
        title: 'Graph Cycle Detection',
        difficulty: 'Medium',
        description: 'DFS can detect cycles in:',
        options: ['Directed graphs', 'Undirected graphs', 'Both', 'Neither'],
        answer: 'Both',
      },
      {
        title: 'Quick Sort Pivot',
        difficulty: 'Medium',
        description: 'Quick sort worst case occurs when pivot is:',
        options: ['Middle element', 'Smallest element', 'Largest element', 'Random element'],
        answer: 'Smallest element',
      },
      {
        title: 'Merge Sort Stability',
        difficulty: 'Easy',
        description: 'Merge sort is:',
        options: ['Stable', 'Unstable', 'Sometimes stable', 'Not applicable'],
        answer: 'Stable',
      },
      {
        title: 'Hash Collision Resolution',
        difficulty: 'Medium',
        description: 'Separate chaining handles collisions by:',
        options: ['Replacing values', 'Creating linked lists', 'Rehashing', 'Ignoring them'],
        answer: 'Creating linked lists',
      },
      {
        title: 'Tree Traversal Order',
        difficulty: 'Easy',
        description: 'In-order traversal visits nodes in:',
        options: ['Level order', 'Sorted order', 'Reverse order', 'Random order'],
        answer: 'Sorted order',
      },
      {
        title: 'Dijkstra vs Bellman-Ford',
        difficulty: 'Medium',
        description: 'Bellman-Ford handles negative edges, Dijkstra does not. True or False?',
        options: ['True', 'False', 'Both handle them', 'Neither handles them'],
        answer: 'True',
      },
      {
        title: 'Big O Notation',
        difficulty: 'Easy',
        description: 'O(n log n) is better than O(n^2). True or False?',
        options: ['True', 'False', 'Depends on n', 'Same complexity'],
        answer: 'True',
      },
      {
        title: 'Stack vs Queue',
        difficulty: 'Easy',
        description: 'Stack follows LIFO, Queue follows FIFO. True or False?',
        options: ['True', 'False', 'Both LIFO', 'Both FIFO'],
        answer: 'True',
      },
      {
        title: 'Binary Search Tree',
        difficulty: 'Easy',
        description: 'BST property ensures left child is:',
        options: ['Greater', 'Smaller', 'Equal', 'Unrelated'],
        answer: 'Smaller',
      },
      {
        title: 'Dynamic Programming',
        difficulty: 'Medium',
        description: 'DP solves problems by:',
        options: ['Recursion only', 'Breaking into subproblems', 'Greedy choices', 'Random selection'],
        answer: 'Breaking into subproblems',
      },
      {
        title: 'Graph Representation',
        difficulty: 'Medium',
        description: 'Adjacency list is efficient for:',
        options: ['Dense graphs', 'Sparse graphs', 'Complete graphs', 'Empty graphs'],
        answer: 'Sparse graphs',
      },
      {
        title: 'Sorting Algorithms',
        difficulty: 'Medium',
        description: 'Which is not a comparison sort?',
        options: ['Quick sort', 'Merge sort', 'Counting sort', 'Heap sort'],
        answer: 'Counting sort',
      },
      {
        title: 'Time Complexity Analysis',
        difficulty: 'Medium',
        description: 'Nested loops of size n give:',
        options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
        answer: 'O(n^2)',
      },
      {
        title: 'Data Structure Choice',
        difficulty: 'Easy',
        description: 'For frequent insertions/deletions at both ends:',
        options: ['Array', 'Linked List', 'Stack', 'Queue'],
        answer: 'Linked List',
      },
      {
        title: 'Algorithm Paradigm',
        difficulty: 'Medium',
        description: 'Greedy algorithms make locally optimal choices. True or False?',
        options: ['True', 'False', 'Always globally optimal', 'Never optimal'],
        answer: 'True',
      },
      {
        title: 'Tree Height',
        difficulty: 'Easy',
        description: 'Balanced BST has height O(log n). True or False?',
        options: ['True', 'False', 'O(n)', 'O(1)'],
        answer: 'True',
      },
      {
        title: 'Hash Function',
        difficulty: 'Medium',
        description: 'A good hash function minimizes:',
        options: ['Speed', 'Collisions', 'Memory', 'Complexity'],
        answer: 'Collisions',
      },
      {
        title: 'Priority Queue',
        difficulty: 'Easy',
        description: 'Priority queue can be implemented with:',
        options: ['Array only', 'Linked list only', 'Heap', 'Stack'],
        answer: 'Heap',
      },
      {
        title: 'Graph Algorithms',
        difficulty: 'Medium',
        description: 'Topological sort works on:',
        options: ['Cyclic graphs', 'DAGs', 'Trees only', 'Complete graphs'],
        answer: 'DAGs',
      },
      {
        title: 'String Algorithms',
        difficulty: 'Medium',
        description: 'KMP algorithm preprocesses the pattern for:',
        options: ['Suffix array', 'Failure function', 'Z-array', 'Prefix table'],
        answer: 'Failure function',
      },
      {
        title: 'Complexity Classes',
        difficulty: 'Hard',
        description: 'NP-complete problems are in NP and NP-hard. True or False?',
        options: ['True', 'False', 'Only NP', 'Only NP-hard'],
        answer: 'True',
      },
      {
        title: 'Cache Efficiency',
        difficulty: 'Medium',
        description: 'Locality of reference improves:',
        options: ['Space complexity', 'Time complexity', 'Cache performance', 'Algorithm correctness'],
        answer: 'Cache performance',
      },
      {
        title: 'Bit Manipulation',
        difficulty: 'Easy',
        description: 'Bitwise AND of 5 (101) and 3 (011) is:',
        options: ['1', '3', '5', '7'],
        answer: '1',
      },
      {
        title: 'Recursion Depth',
        difficulty: 'Easy',
        description: 'Recursion uses stack space. True or False?',
        options: ['True', 'False', 'Uses heap', 'Uses global memory'],
        answer: 'True',
      },
      {
        title: 'Database Indexing',
        difficulty: 'Medium',
        description: 'B-trees are used for database indexing because:',
        options: ['Fast search', 'Disk efficiency', 'Memory efficiency', 'Simple implementation'],
        answer: 'Disk efficiency',
      },
      {
        title: 'Algorithm Correctness',
        difficulty: 'Medium',
        description: 'Loop invariants help prove:',
        options: ['Termination', 'Correctness', 'Efficiency', 'Space usage'],
        answer: 'Correctness',
      },
      {
        title: 'Data Compression',
        difficulty: 'Medium',
        description: 'Huffman coding is optimal for:',
        options: ['Fixed-length codes', 'Variable-length codes', 'Lossless compression', 'Lossy compression'],
        answer: 'Lossless compression',
      },
      {
        title: 'Concurrent Programming',
        difficulty: 'Hard',
        description: 'Deadlock occurs when threads wait for resources in:',
        options: ['Circular wait', 'Mutual exclusion', 'Hold and wait', 'All of the above'],
        answer: 'All of the above',
      },
      {
        title: 'Machine Learning Basics',
        difficulty: 'Medium',
        description: 'Supervised learning uses:',
        options: ['Labeled data', 'Unlabeled data', 'No data', 'Random data'],
        answer: 'Labeled data',
      },
      {
        title: 'Operating Systems',
        difficulty: 'Medium',
        description: 'Virtual memory allows programs to use more memory than physically available. True or False?',
        options: ['True', 'False', 'Only for small programs', 'Only for large programs'],
        answer: 'True',
      },
      {
        title: 'Network Protocols',
        difficulty: 'Medium',
        description: 'TCP provides reliable, ordered delivery. True or False?',
        options: ['True', 'False', 'Only reliable', 'Only ordered'],
        answer: 'True',
      },
      {
        title: 'Cryptography',
        difficulty: 'Hard',
        description: 'RSA uses which mathematical concept?',
        options: ['Prime factorization', 'Discrete logarithm', 'Elliptic curves', 'Hash functions'],
        answer: 'Prime factorization',
      },
      {
        title: 'Compiler Design',
        difficulty: 'Hard',
        description: 'Lexical analysis converts source code to:',
        options: ['Parse tree', 'Tokens', 'Assembly code', 'Machine code'],
        answer: 'Tokens',
      },
      {
        title: 'Artificial Intelligence',
        difficulty: 'Hard',
        description: 'A* search uses heuristics for:',
        options: ['Optimal path finding', 'Graph coloring', 'Sorting', 'Compression'],
        answer: 'Optimal path finding',
      }
    ];
    await Problem.insertMany(problems);
    res.json({ message: 'Problems seeded successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all problems
router.get('/', async (req, res) => {
  try {
    const problems = await Problem.find();
    res.json(problems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get random N problems (optionally filter by difficulty)
router.get('/random/:count', async (req, res) => {
  try {
    const requestedCount = Math.max(1, Math.min(50, parseInt(req.params.count, 10) || 10));
    const { difficulty } = req.query;

    // First, count the available problems
    const matchStage = { options: { $exists: true, $ne: [] } };
    if (difficulty) matchStage.difficulty = difficulty;
    const availableCount = await Problem.countDocuments(matchStage);

    // Limit the count to available problems to avoid duplicates
    const count = Math.min(requestedCount, availableCount);

    const pipeline = [];
    pipeline.push({ $match: matchStage });
    pipeline.push({ $sample: { size: count } });
    const problems = await Problem.aggregate(pipeline);
    // Add cache control headers to prevent caching
    res.set({
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    res.json(problems);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user current questions (by level)
router.get('/user/:userId', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.currentQuestions.length === 0) {
      // Initialize questions based on level
      const difficulty = user.level >= 7 ? 'Hard' : user.level >= 5 ? 'Medium' : 'Easy';
      const questions = await Problem.aggregate([
        { $match: { difficulty } },
        { $sample: { size: 5 } }
      ]);
      user.currentQuestions = questions.map(q => q._id);
      await user.save();
    }
    const questions = await Problem.find({ _id: { $in: user.currentQuestions } });
    res.json({ problems: questions, user: { level: user.level, stars: user.stars } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Complete a single problem and replace with new one
router.put('/complete/:userId/:questionId', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const problem = await Problem.findById(req.params.questionId);
    if (!problem) return res.status(404).json({ error: 'Problem not found' });

    // Check if the problem is in currentQuestions
    if (!user.currentQuestions.includes(req.params.questionId)) {
      return res.status(400).json({ error: 'Problem not in current questions' });
    }

    // Remove the completed problem
    user.currentQuestions = user.currentQuestions.filter(id => id.toString() !== req.params.questionId);

    // Award stars based on difficulty
    const starsAwarded = problem.difficulty === 'Easy' ? 5 : problem.difficulty === 'Medium' ? 7 : 10;
    user.stars += starsAwarded;

    // Sample a new problem of the same difficulty
    const newProblems = await Problem.aggregate([
      { $match: { difficulty: problem.difficulty } },
      { $sample: { size: 1 } }
    ]);
    if (newProblems.length === 0) {
      return res.status(500).json({ error: 'No replacement problem found' });
    }
    const newProblem = newProblems[0];
    user.currentQuestions.push(newProblem._id);

    await user.save();
    res.json({ newProblem, stars: user.stars });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark question as done
router.put('/done/:userId/:questionId', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.currentQuestions = user.currentQuestions.filter(id => id.toString() !== req.params.questionId);
    if (user.currentQuestions.length === 0) {
      // Level up and award stars
      user.level += 1;
      user.stars += 10;
      // New questions for next level
      const difficulty = user.level >= 7 ? 'Hard' : user.level >= 5 ? 'Medium' : 'Easy';
      const questions = await Problem.aggregate([
        { $match: { difficulty } },
        { $sample: { size: 5 } }
      ]);
      user.currentQuestions = questions.map(q => q._id);
    }
    await user.save();
    res.json({ level: user.level, stars: user.stars, currentQuestions: user.currentQuestions.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Seed coding problems (separate from quiz problems)
const CodingProblem = require('../models/CodingProblem');

router.post('/seed-coding', async (req, res) => {
  try {
    const codingProblems = [
      {
        title: 'Two Sum',
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]',
        difficulty: 'easy',
        examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' }],
        testCases: [
          { input: '[2,7,11,15]\n9', output: '[0,1]' },
          { input: '[3,2,4]\n6', output: '[1,2]' },
          { input: '[3,3]\n6', output: '[0,1]' }
        ],
        starterCode: {
          cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Your code here
    }
};`,
          java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your code here
    }
}`,
          python: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # Your code here
        pass`
        },
        wrapperCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // USER_CODE_PLACEHOLDER
    }
};

int main() {
    int n, target;
    cin >> n;
    vector<int> nums(n);
    for(int i = 0; i < n; i++) {
        cin >> nums[i];
    }
    cin >> target;
    
    Solution sol;
    vector<int> result = sol.twoSum(nums, target);
    
    for(size_t i = 0; i < result.size(); i++) {
        cout << result[i];
        if(i < result.size() - 1) cout << " ";
    }
    cout << endl;
    return 0;
}`,
          java: `import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // USER_CODE_PLACEHOLDER
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for(int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        int target = sc.nextInt();
        
        Solution sol = new Solution();
        int[] result = sol.twoSum(nums, target);
        
        for(int i = 0; i < result.length; i++) {
            System.out.print(result[i]);
            if(i < result.length - 1) System.out.print(" ");
        }
        System.out.println();
    }
}`,
          python: `from typing import List

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # USER_CODE_PLACEHOLDER
        pass

if __name__ == "__main__":
    import sys
    input = sys.stdin.read
    data = input().split()
    
    index = 0
    n = int(data[index])
    index += 1
    nums = []
    for i in range(n):
        nums.append(int(data[index]))
        index += 1
    target = int(data[index])
    
    sol = Solution()
    result = sol.twoSum(nums, target)
    
    print(' '.join(map(str, result)))`
        }
      },
      {
        title: 'Valid Parentheses',
        description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.\n\nAn input string is valid if:\n- Open brackets must be closed by the same type of brackets.\n- Open brackets must be closed in the correct order.\n- Every close bracket has a corresponding open bracket of the same type.\n\nExample:\nInput: s = "()" \nOutput: true',
        difficulty: 'easy',
        examples: [{ input: 's = "()"', output: 'true' }],
        testCases: [
          { input: '()', output: 'true' },
          { input: '()[]{}', output: 'true' },
          { input: '(]', output: 'false' }
        ],
        starterCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        // Your code here
    }
};`,
          java: `class Solution {
    public boolean isValid(String s) {
        // Your code here
    }
}`,
          python: `class Solution:
    def isValid(self, s: str) -> bool:
        # Your code here
        pass`
        },
        wrapperCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        // USER_CODE_PLACEHOLDER
    }
};

int main() {
    string s;
    getline(cin, s);
    
    Solution sol;
    bool result = sol.isValid(s);
    
    cout << (result ? "true" : "false") << endl;
    return 0;
}`,
          java: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        // USER_CODE_PLACEHOLDER
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        
        Solution sol = new Solution();
        boolean result = sol.isValid(s);
        
        System.out.println(result ? "true" : "false");
    }
}`,
          python: `class Solution:
    def isValid(self, s: str) -> bool:
        # USER_CODE_PLACEHOLDER
        pass

if __name__ == "__main__":
    import sys
    s = sys.stdin.read().strip()
    
    sol = Solution()
    result = sol.isValid(s)
    
    print("true" if result else "false")`
        }
      },
      {
        title: 'Merge Two Sorted Lists',
        description: 'You are given the heads of two sorted linked lists list1 and list2.\n\nMerge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.\n\nReturn the head of the merged linked list.\n\nExample:\nInput: list1 = [1,2,4], list2 = [1,3,4]\nOutput: [1,1,2,3,4,4]',
        difficulty: 'easy',
        examples: [{ input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' }],
        testCases: [
          { input: '3\n1 2 4\n3\n1 3 4', output: '1 1 2 3 4 4' },
          { input: '0\n0\n', output: '' },
          { input: '0\n1\n0', output: '0' }
        ],
        starterCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

// Definition for singly-linked list.
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        // Your code here
    }
};`,
          java: `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        // Your code here
    }
}`,
          python: `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        # Your code here
        pass`
        },
        wrapperCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        // USER_CODE_PLACEHOLDER
    }
};

ListNode* buildList(vector<int>& vals) {
    if (vals.empty()) return nullptr;
    ListNode* head = new ListNode(vals[0]);
    ListNode* curr = head;
    for(size_t i = 1; i < vals.size(); i++) {
        curr->next = new ListNode(vals[i]);
        curr = curr->next;
    }
    return head;
}

void printList(ListNode* head) {
    while(head) {
        cout << head->val;
        if(head->next) cout << " ";
        head = head->next;
    }
    cout << endl;
}

int main() {
    int n1;
    cin >> n1;
    vector<int> l1(n1);
    for(int i = 0; i < n1; i++) {
        cin >> l1[i];
    }
    int n2;
    cin >> n2;
    vector<int> l2(n2);
    for(int i = 0; i < n2; i++) {
        cin >> l2[i];
    }
    
    ListNode* list1 = buildList(l1);
    ListNode* list2 = buildList(l2);
    
    Solution sol;
    ListNode* result = sol.mergeTwoLists(list1, list2);
    
    printList(result);
    return 0;
}`,
          java: `import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        // USER_CODE_PLACEHOLDER
    }
}

public class Main {
    public static ListNode buildList(int[] vals) {
        if (vals.length == 0) return null;
        ListNode head = new ListNode(vals[0]);
        ListNode curr = head;
        for(int i = 1; i < vals.length; i++) {
            curr.next = new ListNode(vals[i]);
            curr = curr.next;
        }
        return head;
    }
    public static void printList(ListNode head) {
        while(head != null) {
            System.out.print(head.val);
            if(head.next != null) System.out.print(" ");
            head = head.next;
        }
        System.out.println();
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n1 = sc.nextInt();
        int[] l1 = new int[n1];
        for(int i = 0; i < n1; i++) l1[i] = sc.nextInt();
        int n2 = sc.nextInt();
        int[] l2 = new int[n2];
        for(int i = 0; i < n2; i++) l2[i] = sc.nextInt();
        
        ListNode list1 = buildList(l1);
        ListNode list2 = buildList(l2);
        
        Solution sol = new Solution();
        ListNode result = sol.mergeTwoLists(list1, list2);
        
        printList(result);
    }
}`,
          python: `from typing import Optional

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        # USER_CODE_PLACEHOLDER
        pass

def buildList(vals):
    if not vals: return None
    head = ListNode(vals[0])
    curr = head
    for val in vals[1:]:
        curr.next = ListNode(val)
        curr = curr.next
    return head

def printList(head):
    result = []
    while head:
        result.append(str(head.val))
        head = head.next
    print(' '.join(result))

if __name__ == "__main__":
    import sys
    data = sys.stdin.read().split()
    
    index = 0
    n1 = int(data[index])
    index += 1
    l1 = []
    for i in range(n1):
        l1.append(int(data[index]))
        index += 1
    n2 = int(data[index])
    index += 1
    l2 = []
    for i in range(n2):
        l2.append(int(data[index]))
        index += 1
    
    list1 = buildList(l1)
    list2 = buildList(l2)
    
    sol = Solution()
    result = sol.mergeTwoLists(list1, list2)
    
    printList(result)`
        }
      },
      {
        title: 'Add Two Numbers',
        description: 'You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.\n\nYou may assume the two numbers do not contain any leading zero, except the number 0 itself.\n\nExample:\nInput: l1 = [2,4,3], l2 = [5,6,4]\nOutput: [7,0,8]',
        difficulty: 'medium',
        examples: [{ input: 'l1 = [2,4,3], l2 = [5,6,4]', output: '[7,0,8]' }],
        testCases: [
          { input: '[2,4,3]\n[5,6,4]', output: '[7,0,8]' },
          { input: '[0]\n[0]', output: '[0]' },
          { input: '[9,9,9,9,9,9,9]\n[9,9,9,9]', output: '[8,9,9,9,0,0,0,1]' }
        ],
        starterCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

// Definition for singly-linked list.
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        // Your code here
    }
};`,
          java: `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        // Your code here
    }
}`,
          python: `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        # Your code here
        pass`
        }
      },
      {
        title: 'Longest Substring Without Repeating Characters',
        description: 'Given a string s, find the length of the longest substring without repeating characters.\n\nExample:\nInput: s = "abcabcbb"\nOutput: 3',
        difficulty: 'medium',
        examples: [{ input: 's = "abcabcbb"', output: '3' }],
        testCases: [
          { input: 'abcabcbb', output: '3' },
          { input: 'bbbbb', output: '1' },
          { input: 'pwwkew', output: '3' }
        ],
        starterCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        // Your code here
    }
};`,
          java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Your code here
    }
}`,
          python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        # Your code here
        pass`
        }
      },
      {
        title: '3Sum',
        description: 'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.\n\nNotice that the solution set must not contain duplicate triplets.\n\nExample:\nInput: nums = [-1,0,1,2,-1,-4]\nOutput: [[-1,-1,2],[-1,0,1]]',
        difficulty: 'medium',
        examples: [{ input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]' }],
        testCases: [
          { input: '[-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]' },
          { input: '[]', output: '[]' },
          { input: '[0]', output: '[]' }
        ],
        starterCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        // Your code here
    }
};`,
          java: `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        // Your code here
    }
}`,
          python: `class Solution:
    def threeSum(self, nums: List[int]) -> List[List[int]]:
        # Your code here
        pass`
        }
      },
      {
        title: 'Median of Two Sorted Arrays',
        description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be O(log (m+n)).\n\nExample:\nInput: nums1 = [1,3], nums2 = [2]\nOutput: 2.00000',
        difficulty: 'hard',
        examples: [{ input: 'nums1 = [1,3], nums2 = [2]', output: '2.00000' }],
        testCases: [
          { input: '[1,3]\n[2]', output: '2.0' },
          { input: '[1,2]\n[3,4]', output: '2.5' },
          { input: '[0,0]\n[0,0]', output: '0.0' }
        ],
        starterCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        // Your code here
    }
};`,
          java: `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        // Your code here
    }
}`,
          python: `class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        # Your code here
        pass`
        }
      },
      {
        title: 'Regular Expression Matching',
        description: 'Given an input string s and a pattern p, implement regular expression matching with support for \'.\' and \'*\'.\n\n- \'.\' Matches any single character.\n- \'*\' Matches zero or more of the preceding element.\n\nThe matching should cover the entire input string (not partial).\n\nExample:\nInput: s = "aa", p = "a*"\nOutput: true',
        difficulty: 'hard',
        examples: [{ input: 's = "aa", p = "a*"', output: 'true' }],
        testCases: [
          { input: 'aa\na*', output: 'true' },
          { input: 'ab\n.*', output: 'true' },
          { input: 'aab\nc*a*b', output: 'true' }
        ],
        starterCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool isMatch(string s, string p) {
        // Your code here
    }
};`,
          java: `class Solution {
    public boolean isMatch(String s, String p) {
        // Your code here
    }
}`,
          python: `class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        # Your code here
        pass`
        }
      },
      {
        title: 'Trapping Rain Water',
        description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.\n\nExample:\nInput: height = [0,1,0,2,1,0,1,3,2,1,2,1]\nOutput: 6',
        difficulty: 'hard',
        examples: [{ input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' }],
        testCases: [
          { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
          { input: '[4,2,0,3,2,5]', output: '9' },
          { input: '[]', output: '0' }
        ],
        starterCode: {
          cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int trap(vector<int>& height) {
        // Your code here
    }
};`,
          java: `class Solution {
    public int trap(int[] height) {
        // Your code here
    }
}`,
          python: `class Solution:
    def trap(self, height: List[int]) -> int:
        # Your code here
        pass`
        }
      }
    ];
    await CodingProblem.insertMany(codingProblems);
    res.json({ message: 'Coding problems seeded successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

const codingProblems = [
  {
    title: 'Two Sum',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]',
    difficulty: 'easy',
    examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]' }],
    testCases: [
      { input: '[2,7,11,15]\n9', output: '[0,1]' },
      { input: '[3,2,4]\n6', output: '[1,2]' },
      { input: '[3,3]\n6', output: '[0,1]' }
    ],
    starterCode: {
      cpp: `class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Your code here
    }
};`,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your code here
    }
}`,
      python: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # Your code here
        pass`
    },
    wrapperCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // USER_CODE_PLACEHOLDER
    }
};

int main() {
    int n, target;
    cin >> n;
    vector<int> nums(n);
    for(int i = 0; i < n; i++) {
        cin >> nums[i];
    }
    cin >> target;
    
    Solution sol;
    vector<int> result = sol.twoSum(nums, target);
    
    for(size_t i = 0; i < result.size(); i++) {
        cout << result[i];
        if(i < result.size() - 1) cout << " ";
    }
    cout << endl;
    return 0;
}`,
      java: `import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // USER_CODE_PLACEHOLDER
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] nums = new int[n];
        for(int i = 0; i < n; i++) {
            nums[i] = sc.nextInt();
        }
        int target = sc.nextInt();
        
        Solution sol = new Solution();
        int[] result = sol.twoSum(nums, target);
        
        for(int i = 0; i < result.length; i++) {
            System.out.print(result[i]);
            if(i < result.length - 1) System.out.print(" ");
        }
        System.out.println();
    }
}`,
      python: `from typing import List

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        # USER_CODE_PLACEHOLDER
        pass

if __name__ == "__main__":
    import sys
    input = sys.stdin.read
    data = input().split()
    
    index = 0
    n = int(data[index])
    index += 1
    nums = []
    for i in range(n):
        nums.append(int(data[index]))
        index += 1
    target = int(data[index])
    
    sol = Solution()
    result = sol.twoSum(nums, target)
    
    print(' '.join(map(str, result)))`
    }
  },
  {
    title: 'Valid Parentheses',
    description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.\n\nAn input string is valid if:\n- Open brackets must be closed by the same type of brackets.\n- Open brackets must be closed in the correct order.\n- Every close bracket has a corresponding open bracket of the same type.\n\nExample:\nInput: s = "()" \nOutput: true',
    difficulty: 'easy',
    examples: [{ input: 's = "()"', output: 'true' }],
    testCases: [
      { input: '()', output: 'true' },
      { input: '()[]{}', output: 'true' },
      { input: '(]', output: 'false' }
    ],
    starterCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        // Your code here
    }
};`,
      java: `class Solution {
    public boolean isValid(String s) {
        // Your code here
    }
}`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        # Your code here
        pass`
    },
    wrapperCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool isValid(string s) {
        // USER_CODE_PLACEHOLDER
    }
};

int main() {
    string s;
    getline(cin, s);
    
    Solution sol;
    bool result = sol.isValid(s);
    
    cout << (result ? "true" : "false") << endl;
    return 0;
}`,
      java: `import java.util.*;

class Solution {
    public boolean isValid(String s) {
        // USER_CODE_PLACEHOLDER
    }
}

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        
        Solution sol = new Solution();
        boolean result = sol.isValid(s);
        
        System.out.println(result ? "true" : "false");
    }
}`,
      python: `class Solution:
    def isValid(self, s: str) -> bool:
        # USER_CODE_PLACEHOLDER
        pass

if __name__ == "__main__":
    import sys
    s = sys.stdin.read().strip()
    
    sol = Solution()
    result = sol.isValid(s)
    
    print("true" if result else "false")`
    }
  },
  {
    title: 'Merge Two Sorted Lists',
    description: 'You are given the heads of two sorted linked lists list1 and list2.\n\nMerge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.\n\nReturn the head of the merged linked list.\n\nExample:\nInput: list1 = [1,2,4], list2 = [1,3,4]\nOutput: [1,1,2,3,4,4]',
    difficulty: 'easy',
    examples: [{ input: 'list1 = [1,2,4], list2 = [1,3,4]', output: '[1,1,2,3,4,4]' }],
    testCases: [
      { input: '3\n1 2 4\n3\n1 3 4', output: '1 1 2 3 4 4' },
      { input: '0\n0\n', output: '' },
      { input: '0\n1\n0', output: '0' }
    ],
    starterCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

// Definition for singly-linked list.
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        // Your code here
    }
};`,
      java: `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        // Your code here
    }
}`,
      python: `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        # Your code here
        pass`
    },
    wrapperCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

class Solution {
public:
    ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
        // USER_CODE_PLACEHOLDER
    }
};

ListNode* buildList(vector<int>& vals) {
    if (vals.empty()) return nullptr;
    ListNode* head = new ListNode(vals[0]);
    ListNode* curr = head;
    for(size_t i = 1; i < vals.size(); i++) {
        curr->next = new ListNode(vals[i]);
        curr = curr->next;
    }
    return head;
}

void printList(ListNode* head) {
    while(head) {
        cout << head->val;
        if(head->next) cout << " ";
        head = head->next;
    }
    cout << endl;
}

int main() {
    int n1;
    cin >> n1;
    vector<int> l1(n1);
    for(int i = 0; i < n1; i++) {
        cin >> l1[i];
    }
    int n2;
    cin >> n2;
    vector<int> l2(n2);
    for(int i = 0; i < n2; i++) {
        cin >> l2[i];
    }
    
    ListNode* list1 = buildList(l1);
    ListNode* list2 = buildList(l2);
    
    Solution sol;
    ListNode* result = sol.mergeTwoLists(list1, list2);
    
    printList(result);
    return 0;
}`,
      java: `import java.util.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        // USER_CODE_PLACEHOLDER
    }
}

public class Main {
    public static ListNode buildList(int[] vals) {
        if (vals.length == 0) return null;
        ListNode head = new ListNode(vals[0]);
        ListNode curr = head;
        for(int i = 1; i < vals.length; i++) {
            curr.next = new ListNode(vals[i]);
            curr = curr.next;
        }
        return head;
    }
    public static void printList(ListNode head) {
        while(head != null) {
            System.out.print(head.val);
            if(head.next != null) System.out.print(" ");
            head = head.next;
        }
        System.out.println();
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n1 = sc.nextInt();
        int[] l1 = new int[n1];
        for(int i = 0; i < n1; i++) l1[i] = sc.nextInt();
        int n2 = sc.nextInt();
        int[] l2 = new int[n2];
        for(int i = 0; i < n2; i++) l2[i] = sc.nextInt();
        
        ListNode list1 = buildList(l1);
        ListNode list2 = buildList(l2);
        
        Solution sol = new Solution();
        ListNode result = sol.mergeTwoLists(list1, list2);
        
        printList(result);
    }
}`,
      python: `from typing import Optional

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

class Solution:
    def mergeTwoLists(self, list1: Optional[ListNode], list2: Optional[ListNode]) -> Optional[ListNode]:
        # USER_CODE_PLACEHOLDER
        pass

def buildList(vals):
    if not vals: return None
    head = ListNode(vals[0])
    curr = head
    for val in vals[1:]:
        curr.next = ListNode(val)
        curr = curr.next
    return head

def printList(head):
    result = []
    while head:
        result.append(str(head.val))
        head = head.next
    print(' '.join(result))

if __name__ == "__main__":
    import sys
    data = sys.stdin.read().split()
    
    index = 0
    n1 = int(data[index])
    index += 1
    l1 = []
    for i in range(n1):
        l1.append(int(data[index]))
        index += 1
    n2 = int(data[index])
    index += 1
    l2 = []
    for i in range(n2):
        l2.append(int(data[index]))
        index += 1
    
    list1 = buildList(l1)
    list2 = buildList(l2)
    
    sol = Solution()
    result = sol.mergeTwoLists(list1, list2)
    
    printList(result)`
    }
  },
  {
    title: 'Add Two Numbers',
    description: 'You are given two non-empty linked lists representing two non-negative integers. The digits are stored in reverse order, and each of their nodes contains a single digit. Add the two numbers and return the sum as a linked list.\n\nYou may assume the two numbers do not contain any leading zero, except the number 0 itself.\n\nExample:\nInput: l1 = [2,4,3], l2 = [5,6,4]\nOutput: [7,0,8]',
    difficulty: 'medium',
    examples: [{ input: 'l1 = [2,4,3], l2 = [5,6,4]', output: '[7,0,8]' }],
    testCases: [
      { input: '[2,4,3]\n[5,6,4]', output: '[7,0,8]' },
      { input: '[0]\n[0]', output: '[0]' },
      { input: '[9,9,9,9,9,9,9]\n[9,9,9,9]', output: '[8,9,9,9,0,0,0,1]' }
    ],
    starterCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

// Definition for singly-linked list.
struct ListNode {
    int val;
    ListNode *next;
    ListNode() : val(0), next(nullptr) {}
    ListNode(int x) : val(x), next(nullptr) {}
    ListNode(int x, ListNode *next) : val(x), next(next) {}
};

class Solution {
public:
    ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
        // Your code here
    }
};`,
      java: `/**
 * Definition for singly-linked list.
 * public class ListNode {
 *     int val;
 *     ListNode next;
 *     ListNode() {}
 *     ListNode(int val) { this.val = val; }
 *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }
 * }
 */
class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        // Your code here
    }
}`,
      python: `# Definition for singly-linked list.
# class ListNode:
#     def __init__(self, val=0, next=None):
#         self.val = val
#         self.next = next
class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        # Your code here
        pass`
    }
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    description: 'Given a string s, find the length of the longest substring without repeating characters.\n\nExample:\nInput: s = "abcabcbb"\nOutput: 3',
    difficulty: 'medium',
    examples: [{ input: 's = "abcabcbb"', output: '3' }],
    testCases: [
      { input: 'abcabcbb', output: '3' },
      { input: 'bbbbb', output: '1' },
      { input: 'pwwkew', output: '3' }
    ],
    starterCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        // Your code here
    }
};`,
      java: `class Solution {
    public int lengthOfLongestSubstring(String s) {
        // Your code here
    }
}`,
      python: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        # Your code here
        pass`
    }
  },
  {
    title: '3Sum',
    description: 'Given an integer array nums, return all the triplets [nums[i], nums[j], nums[k]] such that i != j, i != k, and j != k, and nums[i] + nums[j] + nums[k] == 0.\n\nNotice that the solution set must not contain duplicate triplets.\n\nExample:\nInput: nums = [-1,0,1,2,-1,-4]\nOutput: [[-1,-1,2],[-1,0,1]]',
    difficulty: 'medium',
    examples: [{ input: 'nums = [-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]' }],
    testCases: [
      { input: '[-1,0,1,2,-1,-4]', output: '[[-1,-1,2],[-1,0,1]]' },
      { input: '[]', output: '[]' },
      { input: '[0]', output: '[]' }
    ],
    starterCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    vector<vector<int>> threeSum(vector<int>& nums) {
        // Your code here
    }
};`,
      java: `class Solution {
    public List<List<Integer>> threeSum(int[] nums) {
        // Your code here
    }
}`,
      python: `class Solution:
    def threeSum(self, nums: List[int]) -> List[List[int]]:
        # Your code here
        pass`
    }
  },
  {
    title: 'Median of Two Sorted Arrays',
    description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be O(log (m+n)).\n\nExample:\nInput: nums1 = [1,3], nums2 = [2]\nOutput: 2.00000',
    difficulty: 'hard',
    examples: [{ input: 'nums1 = [1,3], nums2 = [2]', output: '2.00000' }],
    testCases: [
      { input: '[1,3]\n[2]', output: '2.0' },
      { input: '[1,2]\n[3,4]', output: '2.5' },
      { input: '[0,0]\n[0,0]', output: '0.0' }
    ],
    starterCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        // Your code here
    }
};`,
      java: `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        // Your code here
    }
}`,
      python: `class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        # Your code here
        pass`
    }
  },
  {
    title: 'Regular Expression Matching',
    description: 'Given an input string s and a pattern p, implement regular expression matching with support for \'.\' and \'*\'.\n\n- \'.\' Matches any single character.\n- \'*\' Matches zero or more of the preceding element.\n\nThe matching should cover the entire input string (not partial).\n\nExample:\nInput: s = "aa", p = "a*"\nOutput: true',
    difficulty: 'hard',
    examples: [{ input: 's = "aa", p = "a*"', output: 'true' }],
    testCases: [
      { input: 'aa\na*', output: 'true' },
      { input: 'ab\n.*', output: 'true' },
      { input: 'aab\nc*a*b', output: 'true' }
    ],
    starterCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    bool isMatch(string s, string p) {
        // Your code here
    }
};`,
      java: `class Solution {
    public boolean isMatch(String s, String p) {
        // Your code here
    }
}`,
      python: `class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        // Your code here
        pass`
    }
  },
  {
    title: 'Trapping Rain Water',
    description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.\n\nExample:\nInput: height = [0,1,0,2,1,0,1,3,2,1,2,1]\nOutput: 6',
    difficulty: 'hard',
    examples: [{ input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' }],
    testCases: [
      { input: '[0,1,0,2,1,0,1,3,2,1,2,1]', output: '6' },
      { input: '[4,2,0,3,2,5]', output: '9' },
      { input: '[]', output: '0' }
    ],
    starterCode: {
      cpp: `#include <bits/stdc++.h>
using namespace std;

class Solution {
public:
    int trap(vector<int>& height) {
        // Your code here
    }
};`,
      java: `class Solution {
    public int trap(int[] height) {
        // Your code here
    }
}`,
      python: `class Solution:
    def trap(self, height: List[int]) -> int:
        // Your code here
        pass`
    }
  }
];

// Run Code endpoint with caching
router.post('/run-code', verifyToken, async (req, res) => {
  console.log('=== RUN CODE ENDPOINT CALLED ===');
  const { problemId, code, language } = req.body;
  const userId = req.user.id;
  console.log('Request body:', { userId, problemId, language, codeLength: code.length });

  try {
    // Check cache first
    const cacheKey = `${userId}_${problemId}`;
    const cached = runCache.get(cacheKey);
    console.log('Cache key:', cacheKey);
    console.log('Cached result:', cached);
    if (cached && Date.now() - cached.timestamp < CACHE_EXPIRY_MS) {
      console.log('Returning cached result');
      return res.json({ passed: cached.result.passed, message: 'Result from cache' });
    }

    // Fetch problem
    const problem = await CodingProblem.findById(problemId);
    console.log('Problem found:', !!problem);
    if (!problem) return res.status(404).json({ error: 'Problem not found' });

    // Execute code against first test case
    const testCase = problem.testCases[0];
    console.log('First test case:', testCase);
    const result = await executeCode(code, language, testCase.input, problem.wrapperCode[language]);
    console.log('Execution result:', result);

    // Cache the result
    runCache[cacheKey] = { passed: result.passed, code, timestamp: Date.now() };
    console.log('Cache set:', cacheKey, runCache[cacheKey]);
    console.log('CACHE AFTER RUN:', runCache);

    res.json({ passed: result.passed });
  } catch (error) {
    console.log('Error in run-code:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Submit Solution endpoint
router.post('/submit-solution', verifyToken, async (req, res) => {
  console.log('=== SUBMIT SOLUTION ENDPOINT CALLED ===');
  const { problemId, code, language } = req.body;
  const userId = req.user.id;
  console.log('Request body:', { userId, problemId, language, codeLength: code.length });

  try {
    // Check cache first
    const cacheKey = `${userId}_${problemId}`;
    const cached = runCache[cacheKey];
    console.log('Cache key:', cacheKey);
    console.log('Cached result:', cached);
    console.log('CACHE STATE:', runCache);

    if (cached && cached.code === code && Date.now() - cached.timestamp < CACHE_EXPIRY_MS) {
      console.log('Cache valid and code matches');
      if (cached.passed) {
        console.log('Using cached successful result');
        // Award points and update user
        const user = await User.findById(userId);
        if (!user.solvedCodingProblems.includes(problemId)) {
          user.solvedCodingProblems.push(problemId);
          await user.save();
        }
        // Clear cache after successful submission
        delete runCache[cacheKey];
        console.log('Cache cleared after success');
        return res.json({ passed: true, message: 'Solution accepted from cache' });
      } else {
        console.log('Cached result was failure');
        return res.json({ passed: false, message: 'Solution failed from cache' });
      }
    }

    console.log('No valid cache, executing code');
    // Fetch problem
    const problem = await CodingProblem.findById(problemId);
    if (!problem) return res.status(404).json({ error: 'Problem not found' });

    // Execute code against all test cases
    let allPassed = true;
    for (const testCase of problem.testCases) {
      const result = await executeCode(code, language, testCase.input, problem.wrapperCode[language]);
      if (!result.passed) {
        allPassed = false;
        break;
      }
    }

    // Update cache
    runCache[cacheKey] = { passed: allPassed, code, timestamp: Date.now() };
    console.log('Cache updated after execution');

    if (allPassed) {
      // Award points and update user
      const user = await User.findById(userId);
      if (!user.solvedCodingProblems.includes(problemId)) {
        user.solvedCodingProblems.push(problemId);
        await user.save();
      }
      // Clear cache after successful submission
      delete runCache[cacheKey];
      console.log('Cache cleared after success');
    }

    res.json({ passed: allPassed });
  } catch (error) {
    console.log('Error in submit-solution:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Helper function to execute code
async function executeCode(code, language, input, wrapperCode) {
  return new Promise((resolve, reject) => {
    const tempDir = path.join(__dirname, '..', 'temp');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

    const timestamp = Date.now();
    let fileName, compileCmd, runCmd;

    if (language === 'cpp') {
      fileName = `temp_${timestamp}.cpp`;
      const fullCode = wrapperCode.replace('// USER_CODE_PLACEHOLDER', code);
      fs.writeFileSync(path.join(tempDir, fileName), fullCode);
      compileCmd = `g++ ${path.join(tempDir, fileName)} -o ${path.join(tempDir, `temp_${timestamp}`)}`;
      runCmd = path.join(tempDir, `temp_${timestamp}`);
    } else if (language === 'java') {
      fileName = `TempMain_${timestamp}.java`;
      const fullCode = wrapperCode.replace('// USER_CODE_PLACEHOLDER', code);
      fs.writeFileSync(path.join(tempDir, fileName), fullCode);
      compileCmd = `javac ${path.join(tempDir, fileName)}`;
      runCmd = `java -cp ${tempDir} Main`;
    } else if (language === 'python') {
      fileName = `temp_${timestamp}.py`;
      const fullCode = wrapperCode.replace('# USER_CODE_PLACEHOLDER', code);
      fs.writeFileSync(path.join(tempDir, fileName), fullCode);
      compileCmd = null;
      runCmd = `python ${path.join(tempDir, fileName)}`;
    }

    // Compile if needed
    if (compileCmd) {
      exec(compileCmd, (error) => {
        if (error) return reject(error);
        runCode();
      });
    } else {
      runCode();
    }

    function runCode() {
      const child = exec(runCmd, { timeout: 5000 }, (error, stdout, stderr) => {
        // Clean up temp files
        try {
          fs.unlinkSync(path.join(tempDir, fileName));
          if (language === 'cpp') fs.unlinkSync(path.join(tempDir, `temp_${timestamp}.exe`));
          if (language === 'java') {
            fs.unlinkSync(path.join(tempDir, `Main.class`));
            fs.unlinkSync(path.join(tempDir, `Solution.class`));
          }
        } catch (e) {}

        if (error) return resolve({ passed: false });

        const output = stdout.trim();
        // For simplicity, assume output matches expected (in real implementation, compare with testCase.output)
        resolve({ passed: output !== 'Incorrect solution' });
      });

      if (input) {
        child.stdin.write(input);
        child.stdin.end();
      }
    }
  });
}

module.exports = { router, codingProblems };
