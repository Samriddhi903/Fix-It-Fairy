/**
 * ADAPTIVE LEARNING API ROUTES
 * Patent-worthy endpoints for cognitive modeling, telemetry, and adaptive sandboxing
 */

const express = require('express');
const router = express.Router();
const { CognitiveModel } = require('../modules/CognitiveModel');
const { TelemetryService } = require('../modules/TelemetryService');
const { PolicyEngine } = require('../modules/PolicyEngine');
const { DynamicSandbox } = require('../modules/DynamicSandbox');
const { AIHintGenerator } = require('../modules/AIHintGenerator');
const { BehavioralAnalyzer } = require('../modules/BehavioralAnalyzer');
const { CodeComplexityAnalyzer } = require('../modules/CodeComplexityAnalyzer');
const { ExplainabilityLayer } = require('../modules/ExplainabilityLayer');
const User = require('../models/User');
const CodingProblem = require('../models/CodingProblem');

// Initialize services
const policyEngine = new PolicyEngine();
const dynamicSandbox = new DynamicSandbox();
const hintGenerator = new AIHintGenerator();
const sandboxForAnalysis = new DynamicSandbox(); // Separate instance for code analysis

// Helper function to find matching closing brace
const findMatchingBrace = (code, openIndex) => {
  let braceCount = 1;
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

// Helper function to extract function name from starter code
const extractFunctionName = (starterCode, language) => {
  if (!starterCode) return null;
  
  if (language === 'cpp') {
    const match = starterCode.match(/(?:vector<[^>]+>|ListNode\*|int|bool|double|string)\s+(\w+)\s*\([^)]*\)/);
    return match ? match[1] : null;
  } else if (language === 'java') {
    const match = starterCode.match(/public\s+(?:int\[\]|ListNode|boolean|double|String)\s+(\w+)\s*\([^)]*\)/);
    return match ? match[1] : null;
  } else if (language === 'python') {
    const match = starterCode.match(/def\s+(\w+)\s*\([^)]*\)/);
    return match ? match[1] : null;
  }
  return null;
};

// Helper function to extract function body from user code
const extractFunctionBody = (code, language, starterCode) => {
  let extractedCode = '';
  const functionName = extractFunctionName(starterCode, language);
  
  if (!functionName) {
    console.log('[Adaptive] Could not extract function name, returning original code');
    return code;
  }
  
  console.log(`[Adaptive] Extracting function body for: ${functionName}`);
  
  if (language === 'cpp') {
    const funcPattern = new RegExp(`(?:vector<[^>]+>|ListNode\\*|int|bool|double|string)\\s+${functionName}\\s*\\([^)]*\\)`);
    const funcMatch = code.match(funcPattern);
    if (funcMatch) {
      const funcStart = code.indexOf(funcMatch[0]);
      const braceStart = code.indexOf('{', funcStart);
      if (braceStart !== -1) {
        const braceEnd = findMatchingBrace(code, braceStart);
        if (braceEnd !== -1 && braceEnd > braceStart) {
          extractedCode = code.substring(braceStart + 1, braceEnd).trim();
        }
      }
    }
  } else if (language === 'java') {
    const funcPattern = new RegExp(`public\\s+(?:int\\[\\]|ListNode|boolean|double|String)\\s+${functionName}\\s*\\([^)]*\\)`);
    const funcMatch = code.match(funcPattern);
    if (funcMatch) {
      const funcStart = code.indexOf(funcMatch[0]);
      const braceStart = code.indexOf('{', funcStart);
      if (braceStart !== -1) {
        const braceEnd = findMatchingBrace(code, braceStart);
        if (braceEnd !== -1 && braceEnd > braceStart) {
          extractedCode = code.substring(braceStart + 1, braceEnd).trim();
        }
      }
    }
  } else if (language === 'python') {
    const funcPattern = new RegExp(`def\\s+${functionName}\\s*\\([^)]*\\)`);
    const funcMatch = code.match(funcPattern);
    if (funcMatch) {
      const lines = code.split('\n');
      let bodyLines = [];
      let funcLineIndex = -1;
      
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes(funcMatch[0])) {
          funcLineIndex = i;
          break;
        }
      }
      
      if (funcLineIndex !== -1) {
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
      }
    }
  }
  
  // If extraction failed, return original code
  if (!extractedCode || extractedCode.trim() === '') {
    console.log('[Adaptive] Function extraction failed, using original code');
    return code;
  }
  
  return extractedCode;
};

/**
 * POST /api/adaptive/execute
 * PATENT-WORTHY: Execute code with adaptive sandbox configuration
 */
router.post('/execute', async (req, res) => {
  try {
    const { userId, problemId, code, language, testCases, sessionId } = req.body;
    
    if (!code || !language || !userId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Get user and problem data
    const user = await User.findById(userId);
    
    // Only try to fetch problem if problemId looks like a valid ObjectId
    let problem = null;
    if (problemId && problemId.match(/^[0-9a-fA-F]{24}$/)) {
      problem = await CodingProblem.findById(problemId);
    }
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get cognitive profile
    const cognitiveProfile = await CognitiveModel.getOrCreateProfile(userId);
    
    // Generate adaptive sandbox configuration
    const problemMetadata = problem ? {
      difficulty: problem.difficulty,
      topic: extractTopic(problem.title),
      requiresLargeDataStructures: problem.title.includes('Graph') || problem.title.includes('Tree')
    } : null;
    
    const sandboxConfig = await policyEngine.getSandboxConfig(
      userId, 
      problemMetadata,
      {
        isRetry: req.body.isRetry || false,
        previousAttempts: req.body.previousAttempts || 0,
        hintsUsedInSession: req.body.hintsUsedInSession || 0
      }
    );
    
    // 🎯 PATENT-WORTHY: Record sandbox decision with full explainability
    await ExplainabilityLayer.recordSandboxDecision(
      userId,
      sessionId || user.currentSessionId,
      sandboxConfig,
      cognitiveProfile,
      null, // Struggle prediction available in PolicyEngine now
      problemMetadata
    );
    
    // Log telemetry: code execution started
    await TelemetryService.logEvent(
      userId,
      sessionId || user.currentSessionId || generateSessionId(),
      'code_run',
      {
        language,
        codeLength: code.length,
        problemDifficulty: problemMetadata?.difficulty
      },
      {
        problemId,
        difficulty: problemMetadata?.difficulty,
        topic: problemMetadata?.topic
      }
    );
    
    // 🔒 ANALYZE USER CODE FOR SECURITY RISKS (before wrapping)
    const codeAnalysis = sandboxForAnalysis._analyzeCode(code, language);
    
    // Update risk score if suspicious patterns detected
    if (codeAnalysis.criticalViolations.length > 0 || codeAnalysis.warnings.length > 0) {
      const riskAnalysis = {
        hasSyscalls: codeAnalysis.hasSyscalls,
        hasNetworkCalls: codeAnalysis.hasNetworkCalls,
        hasFileOperations: codeAnalysis.hasFileOperations,
        hasInfiniteLoop: codeAnalysis.hasInfiniteLoop,
        hasExcessiveMemory: codeAnalysis.hasExcessiveMemory,
        hasObfuscation: codeAnalysis.hasObfuscation,
        complexity: codeAnalysis.complexity
      };
      
      await CognitiveModel.updateRiskScore(userId, riskAnalysis);
      console.log('[Adaptive] 🔒 Code analyzed - Violations:', codeAnalysis.criticalViolations.length, 
                  'Warnings:', codeAnalysis.warnings.length);
    }
    
    // Wrap code with necessary boilerplate (like code runner does)
    let wrappedCode = code;
    if (problem && problem.wrapperCode && problem.wrapperCode[language]) {
      // Extract function body from user code (like Code Runner does)
      const extractedCode = extractFunctionBody(
        code, 
        language, 
        problem.starterCode ? problem.starterCode[language] : null
      );
      
      // Replace placeholder with extracted function body
      wrappedCode = problem.wrapperCode[language].replace(
        language === 'python' ? '# USER_CODE_PLACEHOLDER' : '// USER_CODE_PLACEHOLDER',
        extractedCode
      );
      
      console.log('[Adaptive] Extracted function body:', extractedCode.substring(0, 100) + '...');
    }

    // Get test cases from problem or use provided ones
    let finalTestCases = testCases || [];
    if ((!finalTestCases || finalTestCases.length === 0) && problem && problem.testCases) {
      finalTestCases = problem.testCases.map(tc => ({
        input: tc.input,
        expected: tc.output
      }));
      console.log('[Adaptive] Using test cases from problem:', finalTestCases.length, 'cases');
    }

    // Execute code in adaptive sandbox
    const executionResult = await dynamicSandbox.execute(
      wrappedCode,
      language,
      sandboxConfig,
      finalTestCases
    );
    
    // Log execution result
    await TelemetryService.logEvent(
      userId,
      sessionId || user.currentSessionId,
      executionResult.success ? 'test_passed' : 'test_failed',
      {
        executionTime: executionResult.executionTime,
        memoryUsed: executionResult.memoryUsed,
        testsPassed: executionResult.testResults.filter(t => t.passed).length,
        totalTests: executionResult.testResults.length
      },
      {
        problemId,
        difficulty: problemMetadata?.difficulty
      }
    );
    
    // 🔥 UPDATE COGNITIVE PROFILE BASED ON TEST RESULTS!
    const testsPassed = executionResult.testResults.filter(t => t.passed).length;
    const totalTests = executionResult.testResults.length;
    const success = testsPassed === totalTests;
    
    const updatedProfile = await CognitiveModel.updateProfile(
      userId,
      problemId,
      {
        solved: success,
        hintsUsed: 0, // Will be tracked separately via chat
        timeTaken: executionResult.executionTime / 1000, // Convert ms to seconds
        attempts: 1,
        testsPassed: testsPassed,
        totalTests: totalTests,
        difficulty: problemMetadata?.difficulty || 'medium',
        topic: problemMetadata?.topic
      }
    );
    
    console.log('[Adaptive] Profile updated - Mastery:', updatedProfile.masteryScore.toFixed(2), 
                'Struggle:', updatedProfile.struggleIndex.toFixed(2),
                'Risk:', updatedProfile.riskScore.toFixed(2));
    
    // 🎯 PATENT-WORTHY: Record cognitive update with explainability
    await ExplainabilityLayer.recordCognitiveUpdate(
      userId,
      sessionId || user.currentSessionId,
      cognitiveProfile, // old profile
      updatedProfile,   // new profile
      {
        solved: success,
        hintsUsed: 0,
        timeTaken: executionResult.executionTime / 1000,
        attempts: 1,
        testsPassed: testsPassed,
        totalTests: totalTests,
        difficulty: problemMetadata?.difficulty || 'medium',
        problemId: problemId
      }
    );
    
    // 🎯 PATENT-WORTHY: Analyze behavioral patterns
    const behavioralStatus = await BehavioralAnalyzer.getCurrentBehavioralStatus(
      userId,
      sessionId || user.currentSessionId
    );
    
    if (behavioralStatus.needsIntervention) {
      console.log('[Adaptive] ⚠️ Behavioral intervention needed:', 
                  behavioralStatus.recommendedIntervention?.type);
    }
    
    if (behavioralStatus.patterns.length > 0) {
      console.log('[Adaptive] 🔍 Detected patterns:', 
                  behavioralStatus.patterns.map(p => p.type).join(', '));
      
      // 🎯 PATENT-WORTHY: Record behavioral intervention with explainability
      if (behavioralStatus.recommendedIntervention) {
        await ExplainabilityLayer.recordBehavioralIntervention(
          userId,
          sessionId || user.currentSessionId,
          behavioralStatus.patterns,
          behavioralStatus.recommendedIntervention
        );
      }
    }
    
    // 🎯 PATENT-WORTHY: Analyze code complexity and quality
    const complexityMetrics = CodeComplexityAnalyzer.analyze(code, language);
    const qualityAssessment = CodeComplexityAnalyzer.getQualityAssessment(complexityMetrics);
    
    console.log('[Adaptive] 📊 Code Quality:', qualityAssessment.rating, 
                '- Complexity:', complexityMetrics.cyclomaticComplexity,
                'Nesting:', complexityMetrics.maxNestingDepth,
                'Score:', complexityMetrics.qualityScore.toFixed(2));
    
    // Update cognitive profile with code quality
    if (updatedProfile.codeQualityScore !== undefined) {
      const qualityDelta = (complexityMetrics.qualityScore - updatedProfile.codeQualityScore) * 0.1;
      updatedProfile.codeQualityScore = Math.max(0, Math.min(1, 
        updatedProfile.codeQualityScore + qualityDelta
      ));
      await updatedProfile.save();
    }
    
    // Update user statistics
    user.totalExecutions += 1;
    user.averageExecutionTime = user.averageExecutionTime === 0 
      ? executionResult.executionTime
      : 0.3 * executionResult.executionTime + 0.7 * user.averageExecutionTime;
    await user.save();
    
    // Return execution result with sandbox info
    res.json({
      success: true,
      result: executionResult,
      sandboxConfig: {
        cpuQuota: sandboxConfig.cpuQuota,
        memoryLimit: sandboxConfig.memoryLimit,
        executionTimeout: sandboxConfig.executionTimeout,
        loggingLevel: sandboxConfig.loggingLevel
      },
      cognitiveState: {
        mastery: updatedProfile.masteryScore,
        struggle: updatedProfile.struggleIndex,
        risk: updatedProfile.riskScore
      }
    });
    
  } catch (error) {
    console.error('Adaptive execute error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/adaptive/submit
 * PATENT-WORTHY: Submit solution and update cognitive profile
 */
router.post('/submit', async (req, res) => {
  try {
    const { 
      userId, 
      problemId, 
      code, 
      language, 
      testResults,
      timeTaken,
      hintsUsed,
      attempts,
      sessionId 
    } = req.body;
    
    if (!userId || !problemId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Get problem data (skip if invalid problemId for testing)
    let problem = null;
    if (problemId && problemId.match(/^[0-9a-fA-F]{24}$/)) {
      problem = await CodingProblem.findById(problemId);
    }
    
    // For testing, create a mock problem if not found
    if (!problem) {
      problem = {
        difficulty: 'medium',
        title: 'Test Problem',
        _id: problemId
      };
    }
    
    // Determine if solved
    const solved = testResults && testResults.every(t => t.passed);
    const testsPassed = testResults ? testResults.filter(t => t.passed).length : 0;
    const totalTests = testResults ? testResults.length : 0;
    
    // Analyze code for risk assessment
    const codeAnalysis = dynamicSandbox._analyzeCode(code, language);
    
    // Update cognitive profile
    const cognitiveProfile = await CognitiveModel.updateProfile(userId, problemId, {
      solved,
      hintsUsed: hintsUsed || 0,
      timeTaken: timeTaken || 0,
      attempts: attempts || 1,
      language,
      codeLength: code.length,
      topic: extractTopic(problem.title),
      difficulty: problem.difficulty,
      testsPassed,
      totalTests,
      codeQuality: calculateCodeQuality(code, language)
    });
    
    // Update risk score if code has suspicious patterns
    if (codeAnalysis.criticalViolations.length > 0 || codeAnalysis.warnings.length > 0) {
      await CognitiveModel.updateRiskScore(userId, codeAnalysis);
    }
    
    // Log telemetry
    await TelemetryService.logEvent(
      userId,
      sessionId || generateSessionId(),
      solved ? 'problem_solved' : 'code_submit',
      {
        hintsUsed,
        timeTaken,
        attempts,
        language,
        testsPassed,
        totalTests
      },
      {
        problemId,
        difficulty: problem.difficulty,
        topic: extractTopic(problem.title),
        timeSinceProblemStart: timeTaken
      }
    );
    
    // Update user record
    const user = await User.findById(userId);
    if (solved && !user.solvedCodingProblems.includes(problemId)) {
      user.solvedCodingProblems.push(problemId);
      user.stars += getStarsForDifficulty(problem.difficulty);
      user.learningStreak += 1;
    }
    user.totalSubmissions += 1;
    user.hintsUsed += (hintsUsed || 0);
    user.lastActiveDate = new Date();
    await user.save();
    
    // Get recommendations for next steps
    const interventions = await CognitiveModel.getRecommendedIntervention(userId);
    
    // Get updated profile summary
    const profileSummary = await CognitiveModel.getProfileSummary(userId);
    
    res.json({
      success: true,
      solved,
      cognitiveProfile: profileSummary,
      interventions,
      stars: user.stars,
      learningStreak: user.learningStreak
    });
    
  } catch (error) {
    console.error('Adaptive submit error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/adaptive/chat
 * PATENT-WORTHY: Conversational AI tutor with context awareness
 */
router.post('/chat', async (req, res) => {
  try {
    const { userId, problemId, code, language, message, conversationHistory, sessionId } = req.body;
    
    if (!userId || !message) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Get user and problem data
    const user = await User.findById(userId);
    let problem = null;
    if (problemId && problemId.match(/^[0-9a-fA-F]{24}$/)) {
      problem = await CodingProblem.findById(problemId);
    }
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get cognitive profile
    const cognitiveProfile = await CognitiveModel.getOrCreateProfile(userId);
    
    // Prepare problem metadata
    const problemData = problem ? {
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      examples: problem.examples,
      topic: extractTopic(problem.title)
    } : {
      title: 'Coding Problem',
      difficulty: 'medium',
      topic: 'general'
    };
    
    // Generate conversational response
    const response = await hintGenerator.generateChatResponse(
      userId,
      problemData,
      { code, language },
      message,
      conversationHistory || [],
      cognitiveProfile
    );
    
    // Log telemetry
    await TelemetryService.logEvent(
      userId,
      sessionId || user.currentSessionId || generateSessionId(),
      'chat_message',
      {
        message: message.substring(0, 100),
        responseLength: response.hint.length,
        hintLevel: response.hintLevel
      },
      {
        problemId,
        difficulty: problemData.difficulty
      }
    );
    
    res.json({
      response: response.hint,
      hintLevel: response.hintLevel,
      estimatedHelpfulness: response.estimatedHelpfulness
    });
    
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/adaptive/hint
 * PATENT-WORTHY: Get adaptive hint based on cognitive state
 */
router.post('/hint', async (req, res) => {
  try {
    const { 
      userId, 
      problemId, 
      code, 
      language,
      hintsUsedForProblem,
      testResults,
      requestedLevel,
      sessionId 
    } = req.body;
    
    if (!userId || !problemId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Get cognitive profile
    const cognitiveProfile = await CognitiveModel.getOrCreateProfile(userId);
    
    // Get problem data (skip if invalid problemId for testing)
    let problem = null;
    if (problemId && problemId.match(/^[0-9a-fA-F]{24}$/)) {
      problem = await CodingProblem.findById(problemId);
    }
    
    // For testing, create a mock problem if not found
    if (!problem) {
      problem = {
        title: 'Test Problem',
        description: 'This is a test problem for demonstrating adaptive hints.',
        difficulty: 'medium',
        _id: problemId
      };
    }
    
    // Prepare problem data
    const problemData = {
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      topic: extractTopic(problem.title)
    };
    
    // Prepare code context
    const codeContext = {
      code: code || '',
      language: language || 'python',
      hintsUsedForProblem: hintsUsedForProblem || 0,
      testResults: testResults || [],
      testsFailed: testResults ? testResults.some(t => !t.passed) : false
    };
    
    // Generate adaptive hint
    const hintResult = await hintGenerator.generateHint(
      userId,
      problemData,
      codeContext,
      cognitiveProfile,
      requestedLevel
    );
    
    // Log telemetry
    await TelemetryService.logEvent(
      userId,
      sessionId || generateSessionId(),
      'hint_requested',
      {
        hintLevel: hintResult.hintLevel,
        hintType: hintResult.hintType,
        timeBeforeRequest: req.body.timeSinceProblemStart || 0
      },
      {
        problemId,
        difficulty: problem.difficulty,
        hintsUsedSoFar: hintsUsedForProblem
      }
    );
    
    // Update user
    const user = await User.findById(userId);
    user.hintsUsed += 1;
    await user.save();
    
    res.json({
      success: true,
      hint: hintResult
    });
    
  } catch (error) {
    console.error('Adaptive hint error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/adaptive/profile/:userId
 * Get user's cognitive profile and learning analytics
 */
router.get('/profile/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Get profile summary
    const profileSummary = await CognitiveModel.getProfileSummary(userId);
    
    // Get recent telemetry statistics
    const telemetryStats = await TelemetryService.getUserStatistics(userId);
    
    // Get interventions
    const interventions = await CognitiveModel.getRecommendedIntervention(userId);
    
    // Get user data
    const user = await User.findById(userId)
      .select('-password')
      .populate('solvedCodingProblems', 'title difficulty');
    
    res.json({
      success: true,
      profile: profileSummary,
      telemetry: telemetryStats,
      interventions,
      user
    });
    
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/adaptive/telemetry
 * Log telemetry event
 */
router.post('/telemetry', async (req, res) => {
  try {
    const { userId, sessionId, eventType, eventData, context } = req.body;
    
    if (!userId || !sessionId || !eventType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    await TelemetryService.logEvent(userId, sessionId, eventType, eventData, context);
    
    res.json({ success: true });
    
  } catch (error) {
    console.error('Telemetry logging error:', error);
    // Don't fail on telemetry errors
    res.json({ success: false, error: error.message });
  }
});

/**
 * GET /api/adaptive/feedback/:userId/:sessionId
 * Get real-time feedback based on recent telemetry
 */
router.get('/feedback/:userId/:sessionId', async (req, res) => {
  try {
    const { userId, sessionId } = req.params;
    
    const feedback = await TelemetryService.generateRealTimeFeedback(userId, sessionId);
    
    res.json({
      success: true,
      feedback
    });
    
  } catch (error) {
    console.error('Feedback generation error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/adaptive/sandbox-config/:userId/:problemId
 * Get current sandbox configuration for user and problem
 */
router.get('/sandbox-config/:userId/:problemId', async (req, res) => {
  try {
    const { userId, problemId } = req.params;
    
    // Only try to fetch problem if problemId looks like a valid ObjectId
    let problem = null;
    if (problemId && problemId.match(/^[0-9a-fA-F]{24}$/)) {
      problem = await CodingProblem.findById(problemId);
    }
    
    const problemMetadata = problem ? {
      difficulty: problem.difficulty,
      topic: extractTopic(problem.title),
      requiresLargeDataStructures: problem.title.includes('Graph') || problem.title.includes('Tree')
    } : null;
    
    const sandboxConfig = await policyEngine.getSandboxConfig(userId, problemMetadata);
    
    const explanation = PolicyEngine.explainPolicy(sandboxConfig);
    
    res.json({
      success: true,
      config: sandboxConfig,
      explanation
    });
    
  } catch (error) {
    console.error('Sandbox config error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/adaptive/session/start
 * Start a new learning session
 */
router.post('/session/start', async (req, res) => {
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }
    
    const sessionId = generateSessionId();
    
    // Update user's current session
    const user = await User.findById(userId);
    user.currentSessionId = sessionId;
    user.lastActiveDate = new Date();
    await user.save();
    
    // Log session start
    await TelemetryService.logEvent(
      userId,
      sessionId,
      'session_start',
      { timestamp: new Date() },
      {}
    );
    
    res.json({
      success: true,
      sessionId
    });
    
  } catch (error) {
    console.error('Session start error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/adaptive/session/end
 * End a learning session
 */
router.post('/session/end', async (req, res) => {
  try {
    const { userId, sessionId } = req.body;
    
    if (!userId || !sessionId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    // Log session end
    await TelemetryService.logEvent(
      userId,
      sessionId,
      'session_end',
      { timestamp: new Date() },
      {}
    );
    
    // Get session summary
    const sessionEvents = await TelemetryService.getSessionEvents(userId, sessionId);
    
    res.json({
      success: true,
      sessionSummary: {
        eventsLogged: sessionEvents.length,
        duration: sessionEvents.length > 0 
          ? sessionEvents[sessionEvents.length - 1].timestamp - sessionEvents[0].timestamp
          : 0
      }
    });
    
  } catch (error) {
    console.error('Session end error:', error);
    res.status(500).json({ error: error.message });
  }
});

// === HELPER FUNCTIONS ===

function generateSessionId() {
  return `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

function extractTopic(title) {
  const topicMap = {
    'Two Sum': 'arrays',
    'Maximum Subarray': 'arrays',
    'Merge Two Sorted Lists': 'linkedLists',
    'Valid Parentheses': 'strings',
    'Binary Tree': 'trees',
    'Graph': 'graphs',
    'Dynamic Programming': 'dynamicProgramming'
  };
  
  for (const [keyword, topic] of Object.entries(topicMap)) {
    if (title.includes(keyword)) {
      return topic;
    }
  }
  
  return 'general';
}

function getStarsForDifficulty(difficulty) {
  const starMap = {
    easy: 10,
    medium: 25,
    hard: 50
  };
  
  return starMap[difficulty] || 10;
}

function calculateCodeQuality(code, language) {
  let quality = 0.5;
  
  // Basic heuristics for code quality
  const lines = code.split('\n');
  const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / lines.length;
  
  // Good: moderate line length
  if (avgLineLength > 20 && avgLineLength < 80) {
    quality += 0.2;
  }
  
  // Good: has comments
  const hasComments = /\/\/|\/\*|#/.test(code);
  if (hasComments) {
    quality += 0.1;
  }
  
  // Good: reasonable code length (not too short or too long)
  if (lines.length > 10 && lines.length < 100) {
    quality += 0.1;
  }
  
  // Bad: very long lines
  if (avgLineLength > 120) {
    quality -= 0.2;
  }
  
  return Math.max(0, Math.min(1, quality));
}

module.exports = router;

