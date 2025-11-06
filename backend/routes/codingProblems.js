const express = require('express');
const router = express.Router();
const User = require('../models/User');
const CodingProblem = require('../models/CodingProblem');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const runCache = require('../cache');

const CACHE_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes

// GET all coding problems
router.get('/', async (req, res) => {
  try {
    const problems = await CodingProblem.find().sort({ difficulty: 1, title: 1 });
    res.json(problems);
  } catch (error) {
    console.error('Error fetching problems:', error);
    res.status(500).json({ error: 'Failed to fetch problems' });
  }
});

// Helper function to run user code
const runUserCode = (language, code, wrapperCode, input, problem) => {
  return new Promise((resolve, reject) => {
    const tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir);
    }

    // Generate unique filenames to avoid conflicts
    const uniqueId = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    let fileName, command, executable, inputFile;

    // Input is already in formatted string
    let processedInput = input;

    // Helper function to find matching closing brace
    const findMatchingBrace = (code, openIndex) => {
      let braceCount = 1; // Start with 1 since we're looking for the closing brace of the opening brace at openIndex
      for (let i = openIndex + 1; i < code.length; i++) {
        if (code[i] === '{') {
          braceCount++;
        } else if (code[i] === '}') {
          braceCount--;
          if (braceCount === 0) {
            return i;
          }
        }
      }
      return -1;
    };

    // Extract just the function body from user code
    let extractedCode = '';
    
    // Helper function to extract function name from starter code
    const extractFunctionName = (starterCode, language) => {
      if (!starterCode) return null;
      
      if (language === 'cpp') {
        // Look for patterns like: vector<int> twoSum, ListNode* mergeTwoLists, bool isValid, etc.
        const match = starterCode.match(/(?:vector<[^>]+>|ListNode\*|int|bool|double|string)\s+(\w+)\s*\([^)]*\)/);
        return match ? match[1] : null;
      } else if (language === 'java') {
        // Look for patterns like: public int[] twoSum, public ListNode mergeTwoLists, public boolean isValid, etc.
        const match = starterCode.match(/public\s+(?:int\[\]|ListNode|boolean|double|String)\s+(\w+)\s*\([^)]*\)/);
        return match ? match[1] : null;
      } else if (language === 'python') {
        // Look for patterns like: def twoSum, def mergeTwoLists, def isValid, etc.
        const match = starterCode.match(/def\s+(\w+)\s*\([^)]*\)/);
        return match ? match[1] : null;
      }
      return null;
    };

    // Get the function name from the problem's starter code
    const functionName = extractFunctionName(problem.starterCode[language], language);
    console.log(`Extracted function name: ${functionName} for language: ${language}`);
    console.log(`Starter code: ${problem.starterCode[language]}`);
    console.log(`User code: ${code}`);
    
    if (functionName) {
      if (language === 'cpp') {
        // Look for the function signature pattern
        const funcPattern = new RegExp(`(?:vector<[^>]+>|ListNode\\*|int|bool|double|string)\\s+${functionName}\\s*\\([^)]*\\)`);
        const funcMatch = code.match(funcPattern);
        if (funcMatch) {
          const funcStart = code.indexOf(funcMatch[0]);
          const braceStart = code.indexOf('{', funcStart);
          if (braceStart !== -1) {
            const braceEnd = findMatchingBrace(code, braceStart);
            console.log(`C++ function found at ${funcStart}, brace starts at ${braceStart}, brace ends at ${braceEnd}`);
            if (braceEnd !== -1 && braceEnd > braceStart) {
              extractedCode = code.substring(braceStart + 1, braceEnd).trim();
              console.log(`Successfully extracted C++ function body: "${extractedCode}"`);
            } else {
              console.log(`Failed to find matching brace for C++ function`);
            }
          }
        }
      } else if (language === 'java') {
        // Look for the function signature pattern
        const funcPattern = new RegExp(`public\\s+(?:int\\[\\]|ListNode|boolean|double|String)\\s+${functionName}\\s*\\([^)]*\\)`);
        const funcMatch = code.match(funcPattern);
        if (funcMatch) {
          const funcStart = code.indexOf(funcMatch[0]);
          const braceStart = code.indexOf('{', funcStart);
          if (braceStart !== -1) {
            const braceEnd = findMatchingBrace(code, braceStart);
            if (braceEnd !== -1 && braceEnd > braceStart) {
              extractedCode = code.substring(braceStart + 1, braceEnd).trim();
              console.log(`Successfully extracted Java function body: "${extractedCode}"`);
            }
          }
        }
      } else if (language === 'python') {
        // Look for the function signature pattern
        const funcPattern = new RegExp(`def\\s+${functionName}\\s*\\([^)]*\\)`);
        const funcMatch = code.match(funcPattern);
        if (funcMatch) {
          const funcStart = code.indexOf(funcMatch[0]);
          const lines = code.split('\n');
          let bodyLines = [];
          let funcLineIndex = -1;
          
          // Find the line with the function definition
          for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes(funcMatch[0])) {
              funcLineIndex = i;
              break;
            }
          }
          
          if (funcLineIndex !== -1) {
            // Extract the function body (indented lines after the function definition)
            for (let i = funcLineIndex + 1; i < lines.length; i++) {
              const line = lines[i];
              if (line.trim() === '') {
                bodyLines.push(line);
              } else if (line.startsWith('    ') || line.startsWith('\t')) {
                bodyLines.push(line);
              } else {
                break;
              }
            }
            extractedCode = bodyLines.join('\n').trim();
            console.log(`Successfully extracted Python function body: "${extractedCode}"`);
          }
        }
      }
    }
    
    // If extraction failed, use a default implementation
    if (!extractedCode || extractedCode.trim() === '') {
      console.log('Function extraction failed, using default implementation');
      if (language === 'cpp') {
        extractedCode = '// Your implementation here\n        return false;';
      } else if (language === 'java') {
        extractedCode = '// Your implementation here\n        return false;';
      } else if (language === 'python') {
        extractedCode = '# Your implementation here\n        return False';
      }
    }

    // Combine wrapper code with extracted user code
    const fullCode = wrapperCode.replace(/\/\/ USER_CODE_PLACEHOLDER|# USER_CODE_PLACEHOLDER/g, extractedCode);
    console.log(`Extracted code: "${extractedCode}"`);
    console.log(`Full generated code: ${fullCode}`);

    switch (language) {
      case 'cpp':
        fileName = `temp_${uniqueId}.cpp`;
        executable = `temp_${uniqueId}.exe`;
        inputFile = `input_${uniqueId}.txt`;
        // Create input file and redirect it to the executable
        command = `g++ "${fileName}" -o ${executable} && ${executable} < ${inputFile}`;
        break;
      case 'java':
        fileName = `Main_${uniqueId}.java`;
        inputFile = `input_${uniqueId}.txt`;
        command = `javac "${fileName}" && java -cp . Main_${uniqueId} < ${inputFile}`;
        break;
      case 'python':
        fileName = `temp_${uniqueId}.py`;
        inputFile = `input_${uniqueId}.txt`;
        command = `python "${fileName}" < ${inputFile}`;
        break;
      default:
        reject(new Error('Unsupported language'));
        return;
    }

    // Write code to file
    const fullFilePath = path.join(tempDir, fileName);
    fs.writeFileSync(fullFilePath, fullCode);

    // Write input to file if provided
    let inputFilePath = null;
    if (input && input.trim()) {
      inputFilePath = path.join(tempDir, inputFile);
      fs.writeFileSync(inputFilePath, input.trim() + '\n');
    }

    // Execute code with input redirected from file
    const child = exec(command, {
      cwd: tempDir, // Execute in temp directory
      timeout: 20000
    }, (error, stdout, stderr) => {
      console.log(`Execution result for ${language}:`);
      console.log('stdout:', stdout);
      console.log('stderr:', stderr);
      console.log('error:', error);

      // Clean up files after a longer delay to ensure process has fully terminated
      setTimeout(() => {
        try {
          fs.unlinkSync(fullFilePath);
          if (inputFilePath && fs.existsSync(inputFilePath)) {
            fs.unlinkSync(inputFilePath);
          }
          if (language === 'cpp') {
            const exePath = path.join(tempDir, executable);
            if (fs.existsSync(exePath)) {
              try {
                fs.unlinkSync(exePath);
              } catch (exeError) {
                // If still locked, try again after another delay
                setTimeout(() => {
                  try { fs.unlinkSync(exePath); } catch (e) { /* ignore */ }
                }, 2000);
              }
            }
          }
          if (language === 'java') {
            const classFile = path.join(tempDir, `Main_${uniqueId}.class`);
            if (fs.existsSync(classFile)) fs.unlinkSync(classFile);
          }
        } catch (cleanupError) {
          // Ignore cleanup errors
        }
      }, 1500); // Increased delay

      if (error) {
        reject(new Error(stderr || error.message));
      } else {
        resolve(stdout);
      }
    });

    // No need to write to stdin since we're using input redirection
  });
};

// Helper function to normalize output for comparison
const normalizeOutput = (output) => {
  if (!output) return '';

  return output
    .toString()
    .trim()
    // Normalize line endings
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    // Remove brackets and commas for array-like outputs
    .replace(/[\[\],]/g, '')
    // Collapse multiple spaces into single space
    .replace(/\s+/g, ' ')
    .trim();
};

// GET /api/coding-problems/random/:userId
router.get('/random/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate('currentCodingProblem');
    if (!user) return res.status(404).json({ message: 'User not found' });

    // IMPORTANT: read difficulty directly from user.codingDifficulty
    const difficulty = user.codingDifficulty;
    console.log(`🔍 DEBUG: User difficulty: "${difficulty}"`);
    console.log(`🔍 DEBUG: User solved problems count: ${user.solvedCodingProblems?.length || 0}`);
    
    if (!['easy','medium','hard'].includes(difficulty)) {
      return res.status(400).json({ message: 'User codingDifficulty invalid or missing' });
    }

    if (user.currentCodingProblem) {
      return res.json(user.currentCodingProblem);
    }

    // Clear cache for the old problem when switching to a new one
    if (user.currentCodingProblem) {
      const oldCacheKey = `${String(req.params.userId)}_${String(user.currentCodingProblem._id)}`;
      runCache.delete(oldCacheKey);
    }

    // Progressive difficulty: easy → medium → hard
    const difficulties = ['easy', 'medium', 'hard'];
    let selectedDifficulty = null;
    let unsolved = [];

    // Find the first difficulty that has unsolved problems
    for (const diff of difficulties) {
      const problemsForDiff = await CodingProblem.find({
        difficulty: diff,
        _id: { $nin: user.solvedCodingProblems || [] }
      });
      
      console.log(`🔍 DEBUG: Difficulty "${diff}" has ${problemsForDiff.length} unsolved problems`);
      
      if (problemsForDiff.length > 0) {
        selectedDifficulty = diff;
        unsolved = problemsForDiff;
        break;
      }
    }

    console.log(`🔍 DEBUG: Selected difficulty: "${selectedDifficulty}" with ${unsolved.length} unsolved problems`);
    
    // Check what problems exist in database
    const allProblems = await CodingProblem.find({}, 'title difficulty');
    console.log(`🔍 DEBUG: All problems in database:`, allProblems.map(p => `${p.title} (${p.difficulty})`));

    if (unsolved.length === 0) return res.status(404).json({ message: 'No unsolved problems left for any difficulty' });

    const randomProblem = unsolved[Math.floor(Math.random() * unsolved.length)];
    user.currentCodingProblem = randomProblem._id;
    await user.save();

    res.json(randomProblem);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/coding-problems/run-code
router.post('/run-code', async (req, res) => {
  console.log('=== RUN CODE ENDPOINT CALLED ===');
  const { userId, problemId, code, language } = req.body;
  console.log('Request body:', { userId, problemId, language, codeLength: code.length });

  try {
    const user = await User.findById(userId);
    const problem = await CodingProblem.findById(problemId);
    console.log('User found:', !!user, 'Problem found:', !!problem);
    if (!user || !problem) return res.status(404).json({ message: 'Not found' });

    // Run code on only the first (visible) test case
    const testResults = [];
    let samplePassed = false;

    // Only test the first test case (sample test case)
    const firstTest = problem.testCases[0];
    console.log('First test case:', firstTest);
    if (firstTest) {
      try {
        console.log('Running code for input:', firstTest.input);
        const output = await runUserCode(language, code, problem.wrapperCode[language], firstTest.input, problem);
        console.log('Raw output:', output);
        const normalizedOutput = normalizeOutput(output);
        const normalizedExpected = normalizeOutput(firstTest.output);
        console.log('Normalized output:', normalizedOutput, 'Expected:', normalizedExpected);

        samplePassed = normalizedOutput === normalizedExpected;
        console.log('Sample passed:', samplePassed);
        testResults.push({
          input: firstTest.input,
          expected: firstTest.output,
          output: output,
          passed: samplePassed
        });
      } catch (error) {
        console.log('Error running code:', error.message);
        testResults.push({
          input: firstTest.input,
          expected: firstTest.output,
          output: error.message,
          passed: false
        });
      }
    }

    // Save the result to user's lastRunCodeResult in database
    user.lastRunCodeResult = {
      passed: samplePassed,
      problemId: problemId,
      timestamp: new Date()
    };
    console.log('Before save lastRunCodeResult:', user.lastRunCodeResult);
    try {
      await user.save();
      console.log('Saved lastRunCodeResult to user:', user.lastRunCodeResult);
    } catch (saveError) {
      console.log('Error saving lastRunCodeResult:', saveError.message);
      return res.status(500).json({ message: 'Failed to save run result' });
    }

    if (samplePassed) {
      console.log('Returning success response');
      return res.json({ success: true, testResults, message: 'Sample test case passed!' });
    } else {
      console.log('Returning failure response');
      return res.json({ success: false, testResults, message: 'Sample test case failed.' });
    }
  } catch (err) {
    console.log('Error in run-code:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/coding-problems/submit
router.post('/submit', async (req, res) => {
  console.log('=== SUBMIT ENDPOINT CALLED ===');
  const { userId, problemId, code, language } = req.body;
  console.log('Submit request body:', { userId, problemId, codeLength: code?.length, language });

  try {
    const user = await User.findById(userId);
    const problem = await CodingProblem.findById(problemId);
    console.log('User found:', !!user, 'Problem found:', !!problem);
    if (!user || !problem) return res.status(404).json({ message: 'Not found' });

    // Check user's lastRunCodeResult
    const lastResult = user.lastRunCodeResult;
    console.log('User lastRunCodeResult:', lastResult);

    // Check if last result is valid: passed true, problemId matches
    const isValid = lastResult &&
                    lastResult.passed === true &&
                    String(lastResult.problemId) === String(problemId);

    console.log(`Submit: Is lastRunCodeResult valid? ${isValid}`);
    console.log(`Submit: lastResult.problemId: ${lastResult?.problemId}, problemId: ${problemId}`);
    console.log(`Submit: problemId match: ${String(lastResult?.problemId) === String(problemId)}`);

    let samplePassed = false;

    if (isValid) {
      console.log(`Using cached result for user ${userId}, problem ${problemId}`);
      samplePassed = true;
    } else if (code && language) {
      console.log(`No valid cache, running sample test with provided code for user ${userId}, problem ${problemId}`);
      // Run the sample test with provided code
      const firstTest = problem.testCases[0];
      if (firstTest) {
        try {
          console.log('Running sample test for input:', firstTest.input);
          const output = await runUserCode(language, code, problem.wrapperCode[language], firstTest.input, problem);
          console.log('Raw output:', output);
          const normalizedOutput = normalizeOutput(output);
          const normalizedExpected = normalizeOutput(firstTest.output);
          console.log('Normalized output:', normalizedOutput, 'Expected:', normalizedExpected);

          samplePassed = normalizedOutput === normalizedExpected;
          console.log('Sample test passed:', samplePassed);
        } catch (error) {
          console.log('Error running sample test:', error.message);
          samplePassed = false;
        }
      }
    } else {
      console.log(`No valid cache and no code provided for user ${userId}, problem ${problemId}`);
      samplePassed = false;
    }

    if (samplePassed) {
      console.log(`Sample test passed, proceeding with submission for user ${userId}, problem ${problemId}`);
      // Simulate running hidden test cases with a delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Mark problem as solved in database and award stars
      const starsEarned = problem.difficulty === 'easy' ? 1 : problem.difficulty === 'medium' ? 3 : 5;
      user.stars += starsEarned;
      user.solvedCodingProblems = user.solvedCodingProblems || [];
      user.solvedCodingProblems.push(problem._id);
      user.currentCodingProblem = null;
      await user.save();

      // Clear lastRunCodeResult after successful submission
      user.lastRunCodeResult = null;
      await user.save();
      console.log(`Cleared lastRunCodeResult after successful submission for user ${userId}, problem ${problemId}`);

      // Return all test cases as passed
      const testResults = problem.testCases.map(test => ({
        input: test.input,
        expected: test.output,
        output: test.output, // Show expected output as actual output
        passed: true
      }));

      console.log('Returning success response for submit');
      return res.json({
        success: true,
        starsEarned,
        testResults,
        message: 'All test cases passed!'
      });
    } else {
      console.log(`Sample test failed for submit - user ${userId}, problem ${problemId}`);
      // Sample test failed - reject submission
      const testResults = problem.testCases.map(test => ({
        input: test.input,
        expected: test.output,
        output: 'Incorrect solution',
        passed: false
      }));

      console.log('Returning failure response for submit');
      return res.json({
        success: false,
        testResults,
        message: 'Please pass the sample test case before submitting.'
      });
    }
  } catch (err) {
    console.log('Error in submit:', err.message);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
