/**
 * AI HINT GENERATOR
 * Patent-worthy feature: Context-aware, progressive hints using local LLM
 * 
 * Generates personalized hints based on cognitive profile, code analysis,
 * and learning state using free, local Ollama inference.
 * Can optionally use OpenAI API for faster hints.
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);
const axios = require('axios');

/**
 * HINT GENERATION RESULT
 */
class HintResult {
  constructor() {
    this.hint = '';
    this.hintLevel = 1; // 1-5 (progressive disclosure)
    this.hintType = 'conceptual'; // 'conceptual', 'algorithmic', 'implementation', 'code_snippet', 'debug'
    this.confidence = 0.5; // 0-1
    this.estimatedHelpfulness = 0.5; // 0-1 (based on cognitive profile)
    this.followUpSuggestions = [];
    this.visualizationSuggested = false;
    this.metadata = {};
  }
}

/**
 * AI HINT GENERATOR CLASS
 * Uses local Ollama for hint generation
 */
class AIHintGenerator {
  
  constructor() {
    this.ollamaModel = process.env.OLLAMA_MODEL || 'phi3'; // Default to phi3 for faster responses
    this.maxHintLength = 500;
    // Force enable Ollama for adaptive hints
    this.enableOllama = true; // Always use Ollama when available
    this.enableOpenAI = !!process.env.OPENAI_API_KEY && process.env.USE_OPENAI_HINTS === 'true';
    this.openaiApiKey = process.env.OPENAI_API_KEY;
    
    // Check if Ollama is available
    if (this.enableOllama) {
      this._checkOllamaAvailability();
    }
    
    if (this.enableOpenAI) {
      console.log('OpenAI hints enabled - using GPT-4o-mini for fast hint generation');
    } else if (this.enableOllama) {
      console.log(`Ollama enabled - using ${this.ollamaModel} for chat responses`);
    } else {
      console.log('Using rule-based chat responses (instant and effective!)');
    }
  }
  
  /**
   * Generate conversational response with context awareness
   * PATENT-WORTHY: Maintains conversation context for adaptive tutoring
   */
  async generateChatResponse(userId, problemData, codeContext, userMessage, conversationHistory, cognitiveProfile) {
    try {
      // Analyze user's question to determine intent
      const intent = this._analyzeQuestionIntent(userMessage);
      
      // Determine appropriate hint level based on intent and cognitive profile
      let hintLevel = 1;
      if (intent.needsDebugging) hintLevel = 4;
      else if (intent.needsImplementation) hintLevel = 3;
      else if (intent.needsAlgorithm) hintLevel = 2;
      else if (intent.needsConcept) hintLevel = 1;
      else if (intent.needsCodeExample) hintLevel = 5;
      
      // Adjust for cognitive profile
      if (cognitiveProfile.struggleIndex > 0.6) {
        hintLevel = Math.min(5, hintLevel + 1); // More detailed for struggling students
      } else if (cognitiveProfile.masteryScore > 0.7) {
        hintLevel = Math.max(1, hintLevel - 1); // Less hand-holding for advanced students
      }
      
      // Generate response
      let response;
      if (this.enableOpenAI) {
        response = await this._generateChatWithOpenAI(
          problemData,
          codeContext,
          userMessage,
          conversationHistory,
          hintLevel,
          cognitiveProfile
        );
      } else if (this.enableOllama) {
        response = await this._generateChatWithOllama(
          problemData,
          codeContext,
          userMessage,
          conversationHistory,
          hintLevel,
          cognitiveProfile
        );
      } else {
        response = this._generateChatWithRules(
          problemData,
          codeContext,
          userMessage,
          intent,
          hintLevel
        );
      }
      
      return {
        hint: response,
        hintLevel,
        hintType: intent.type,
        estimatedHelpfulness: this._estimateHelpfulness(cognitiveProfile, hintLevel, intent.type)
      };
      
    } catch (error) {
      console.error('Chat generation error:', error);
      return {
        hint: "I'm here to help! Could you rephrase your question or ask something more specific?",
        hintLevel: 1,
        hintType: 'general',
        estimatedHelpfulness: 50
      };
    }
  }
  
  /**
   * Analyze user's question to understand intent
   */
  _analyzeQuestionIntent(message) {
    const lower = message.toLowerCase();
    
    const intent = {
      type: 'general',
      needsConcept: false,
      needsAlgorithm: false,
      needsImplementation: false,
      needsDebugging: false,
      needsCodeExample: false
    };
    
    // Affirmative responses (yes, sure, ok, please) → want more detail
    if (lower.match(/^(yes|yeah|yep|sure|ok|okay|please|yea|go ahead|continue)/)) {
      intent.needsImplementation = true;
      intent.type = 'implementation';
      return intent;
    }
    
    // Specific "how to make/create X" questions
    if (lower.match(/how (to|do i) (make|create|declare|define|use) (a |an )?(\w+)/)) {
      intent.needsCodeExample = true;
      intent.type = 'code_snippet';
      return intent;
    }
    
    // "How to make it run/work" questions
    if (lower.match(/how (to|do i) (make|get) (it|this|the code) (run|work)/)) {
      intent.needsImplementation = true;
      intent.type = 'implementation';
      return intent;
    }
    
    // Debugging questions
    if (lower.match(/why (is|does|doesn't|won't)|not work|error|fail|wrong|bug|debug/)) {
      intent.needsDebugging = true;
      intent.type = 'debug';
    }
    // Code example requests
    else if (lower.match(/show|example|code|snippet|syntax/)) {
      intent.needsCodeExample = true;
      intent.type = 'code_snippet';
    }
    // Implementation questions
    else if (lower.match(/how (do|can) i|implement|write|create|build|make/)) {
      intent.needsImplementation = true;
      intent.type = 'implementation';
    }
    // Algorithm questions
    else if (lower.match(/algorithm|approach|solution|strategy|method|technique|steps/)) {
      intent.needsAlgorithm = true;
      intent.type = 'algorithmic';
    }
    // Conceptual questions
    else if (lower.match(/what is|explain|concept|understand|why|meaning|definition/)) {
      intent.needsConcept = true;
      intent.type = 'conceptual';
    }
    // Getting started / hints
    else if (lower.match(/start|begin|first step|help|stuck|hint|guide/)) {
      intent.needsConcept = true;
      intent.type = 'conceptual';
    }
    
    return intent;
  }
  
  /**
   * Generate chat response using Ollama with conversation history
   */
  async _generateChatWithOllama(problemData, codeContext, userMessage, conversationHistory, hintLevel, cognitiveProfile) {
    try {
      const systemPrompt = `You are a helpful coding tutor. Student is solving: "${problemData.title}" (${problemData.difficulty}).
Mastery: ${Math.round(cognitiveProfile.masteryScore * 100)}%, Struggle: ${Math.round(cognitiveProfile.struggleIndex * 100)}%

Give hint level ${hintLevel}/5:
1=concept, 2=algorithm, 3=implementation, 4=debug, 5=code

Be brief (2-3 sentences), encouraging, and adaptive.`;

      // Build conversation context
      let prompt = systemPrompt + "\n\n";
      conversationHistory.forEach(msg => {
        prompt += `${msg.role === 'user' ? 'Student' : 'Tutor'}: ${msg.content}\n`;
      });
      prompt += `Student: ${userMessage}\nTutor:`;
      
      // Call Ollama via HTTP API (more reliable than exec on Windows)
      const ollamaResponse = await axios.post('http://localhost:11434/api/generate', {
        model: this.ollamaModel,
        prompt: prompt,
        stream: false
      }, {
        timeout: 45000,
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (ollamaResponse.data && ollamaResponse.data.response) {
        return this._cleanOllamaResponse(ollamaResponse.data.response.trim());
      } else {
        throw new Error('No response from Ollama');
      }
      
    } catch (error) {
      console.error('Ollama chat error:', error.message);
      // Fallback to rule-based
      return this._generateFallbackChatResponse(userMessage, problemData);
    }
  }

  /**
   * Generate chat response using OpenAI with conversation history
   */
  async _generateChatWithOpenAI(problemData, codeContext, userMessage, conversationHistory, hintLevel, cognitiveProfile) {
    try {
      const systemPrompt = `You are a helpful coding tutor. The student is working on: "${problemData.title}" (${problemData.difficulty}).

Student's current mastery level: ${Math.round(cognitiveProfile.masteryScore * 100)}%
Student's struggle level: ${Math.round(cognitiveProfile.struggleIndex * 100)}%

Provide hints at level ${hintLevel}/5:
- Level 1: High-level concept
- Level 2: Algorithm strategy
- Level 3: Implementation guidance
- Level 4: Debug help
- Level 5: Code snippet

Be encouraging and adaptive to their skill level. Keep responses concise (2-3 sentences).`;

      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory,
        { role: 'user', content: userMessage }
      ];
      
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini',
          messages: messages,
          max_tokens: 300,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiApiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 15000
        }
      );
      
      return response.data.choices[0].message.content.trim();
      
    } catch (error) {
      console.error('OpenAI chat error:', error.message);
      return this._generateFallbackChatResponse(userMessage, problemData);
    }
  }
  
  /**
   * Generate rule-based chat response (fast and effective!)
   */
  _generateChatWithRules(problemData, codeContext, userMessage, intent, hintLevel) {
    const topic = (problemData.topic || problemData.title || 'general').toLowerCase();
    const difficulty = problemData.difficulty || 'medium';
    const title = problemData.title || 'this problem';
    
    // Personalized greeting responses
    if (userMessage.toLowerCase().match(/^(hi|hello|hey)/)) {
      return `👋 Hey! I'm here to help you solve "${title}". What would you like to know?`;
    }
    
    // Valid Parentheses specific
    if (title.toLowerCase().includes('parenthes') || topic.includes('parenthes')) {
      // Check if asking about stack creation specifically
      if (userMessage.toLowerCase().includes('stack')) {
        if (intent.needsCodeExample || userMessage.toLowerCase().includes('how') || userMessage.toLowerCase().includes('make') || userMessage.toLowerCase().includes('create')) {
          return `In C++, creating a stack is easy:\n\n\`\`\`cpp\n#include <stack>\nusing namespace std;\n\nstack<char> st;  // Creates an empty stack of characters\n\n// Usage:\nst.push('(');     // Add to stack\nchar top = st.top();  // Peek at top\nst.pop();         // Remove top\nbool empty = st.empty();  // Check if empty\n\`\`\`\n\nFor Valid Parentheses, you'll use \`stack<char>\` to store opening brackets!`;
        }
      }
      
      if (intent.needsConcept || intent.needsAlgorithm || userMessage.toLowerCase().includes('approach')) {
        return `Great question! For "${title}", you need to check if brackets are balanced.\n\n💡 Key insight: Use a **stack**!\n• Push opening brackets onto stack\n• When you see closing bracket, check if it matches top of stack\n• Stack should be empty at the end\n\nWant me to explain the algorithm step-by-step?`;
      }
      if (intent.needsImplementation) {
        return `Here's the step-by-step algorithm:\n\n1. **Create a stack**: \`stack<char> st;\`\n2. **Loop through string**: \`for (char c : s)\`\n3. **If opening bracket** (,{,[ → \`st.push(c)\`\n4. **If closing bracket**:\n   - Check if stack empty → return false\n   - Check if matches top → pop if yes, return false if no\n5. **End**: Return \`st.empty()\` (true if all matched)\n\nWant to see the full code?`;
      }
      if (intent.needsCodeExample) {
        return `Here's the complete solution for Valid Parentheses:\n\n\`\`\`cpp\nbool isValid(string s) {\n    stack<char> st;\n    \n    for (char c : s) {\n        if (c == '(' || c == '{' || c == '[')\n            st.push(c);\n        else {\n            if (st.empty()) return false;\n            \n            char top = st.top();\n            if ((c == ')' && top == '(') ||\n                (c == '}' && top == '{') ||\n                (c == ']' && top == '['))\n                st.pop();\n            else\n                return false;\n        }\n    }\n    return st.empty();\n}\n\`\`\`\n\nDon't forget: \`#include <stack>\` at the top!`;
      }
    }
    
    // Two Sum specific
    if (title.toLowerCase().includes('two sum') || topic.includes('two sum')) {
      if (intent.needsConcept || intent.needsAlgorithm || userMessage.toLowerCase().includes('approach')) {
        return `For "${title}", you need to find two numbers that add up to a target.\n\n💡 Best approach: **Hash map**!\n• Store each number with its index\n• For each number, check if (target - number) exists in map\n• Return indices when found\n\nTime: O(n), Space: O(n) - much better than nested loops!`;
      }
      if (intent.needsImplementation) {
        return `Steps:\n1. Create a hash map (unordered_map in C++)\n2. Loop through array\n3. Calculate complement = target - current number\n4. If complement exists in map → return [map[complement], current index]\n5. Otherwise → add current number to map\n\nTry implementing this!`;
      }
    }
    
    // Maximum Subarray specific
    if (title.toLowerCase().includes('subarray') || title.toLowerCase().includes('kadane')) {
      if (intent.needsConcept || intent.needsAlgorithm || userMessage.toLowerCase().includes('approach')) {
        return `For "${title}", use **Kadane's Algorithm**!\n\n💡 Key idea:\n• Keep track of current sum\n• If current sum becomes negative, reset to 0\n• Track maximum sum seen so far\n\nIt's a classic dynamic programming problem!`;
      }
    }
    
    // Topic-specific responses for linked lists
    if (topic.includes('list') || topic.includes('linked')) {
      if (intent.needsConcept) {
        return `Great question! For linked lists, think about nodes connected like a chain. Each node has a value and points to the next node. What specific aspect would you like me to explain?`;
      }
      if (intent.needsAlgorithm) {
        return `For this linked list problem, a common approach is to use pointers to traverse the list. Consider using a dummy node to simplify edge cases. Would you like me to explain the step-by-step algorithm?`;
      }
      if (intent.needsImplementation) {
        return `To implement this, you'll need to:\n1. Handle the dummy/head node\n2. Use a pointer to traverse\n3. Update the connections carefully\n\nNeed help with any specific part?`;
      }
      if (intent.needsDebugging) {
        return `Let's debug! Common linked list issues:\n• Null pointer access\n• Not updating pointers correctly\n• Forgetting to move to next node\n\nWhat error are you seeing?`;
      }
      if (intent.needsCodeExample) {
        return `Here's a pattern for linked lists:\n\`\`\`cpp\nListNode* dummy = new ListNode(0);\nListNode* curr = dummy;\nwhile (condition) {\n  curr->next = ...;\n  curr = curr->next;\n}\nreturn dummy->next;\n\`\`\`\n\nThis structure handles edge cases nicely!`;
      }
    }
    
    // Array problems
    if (topic.includes('array')) {
      if (intent.needsConcept) {
        return `For array problems, think about whether you need to track indices, use multiple pointers, or maintain a sliding window. What's your initial thought on this?`;
      }
      if (intent.needsAlgorithm) {
        return `A good approach for "${problemData.title}" is to use ${difficulty === 'easy' ? 'a simple loop' : 'two pointers or a hash map'}. This keeps it efficient!`;
      }
    }
    
    // General responses based on intent
    if (intent.needsConcept) {
      return `The key concept here is understanding ${problemData.topic || 'the problem structure'}. Think about:\n• What's the input?\n• What's the output?\n• What transformation is needed?\n\nWhat part seems unclear?`;
    }
    
    if (intent.needsAlgorithm) {
      return `For "${problemData.title}", here's the strategy:\n1. Understand the constraints\n2. Think about edge cases\n3. Choose the right data structure\n\nWhich step would you like me to elaborate on?`;
    }
    
    if (intent.needsImplementation) {
      return `Let's break down the implementation:\n• Start with the function signature\n• Handle base/edge cases first\n• Then implement the main logic\n\nWhere are you getting stuck?`;
    }
    
    if (intent.needsDebugging) {
      const analysis = this._analyzeCodeContext(codeContext);
      if (analysis.hasLoops && !analysis.hasReturnStatement) {
        return `I notice your code has a loop but might be missing a return statement. Make sure you're returning the result after processing!`;
      }
      return `To debug effectively:\n1. Check edge cases (empty input, single element)\n2. Trace through with a small example\n3. Verify loop conditions\n\nWhat's the specific issue you're seeing?`;
    }
    
    if (intent.needsCodeExample) {
      return `I can show you a pattern! But first, let me know: have you tried writing any code yet? I want to guide you rather than give away the solution. What approach were you thinking?`;
    }
    
    // Check for generic "how to" questions
    if (userMessage.toLowerCase().includes('how') && (userMessage.toLowerCase().includes('make') || userMessage.toLowerCase().includes('run') || userMessage.toLowerCase().includes('work'))) {
      if (intent.needsImplementation || intent.needsCodeExample) {
        return `To make your code run:\n\n1. **Include headers**: Add necessary \`#include\` statements\n2. **Write the function**: Implement the solution logic\n3. **Test it**: Run with sample inputs\n\nFor "${title}", you'll need the right data structure. Want me to show you the starter template?`;
      }
    }
    
    // Default helpful response based on problem
    if (intent.needsConcept || intent.needsAlgorithm || userMessage.toLowerCase().includes('approach') || userMessage.toLowerCase().includes('solve')) {
      return `For "${title}" (${difficulty} level), here's how to think about it:\n\n1. **Understand the problem**: What's the input and expected output?\n2. **Think of approach**: What data structure fits best? (array, stack, hash map, two pointers?)\n3. **Consider edge cases**: Empty input, single element, duplicates?\n\nWhat specific part would you like me to explain more?`;
    }
    
    // Very generic fallback
    return `I can help with "${title}"! Try asking:\n• "What's the algorithm?"\n• "Show me the code"\n• "How do I create a [data structure]?"\n• "Explain step-by-step"\n\nWhat would help you most?`;
  }
  
  /**
   * Fallback response when all else fails
   */
  _generateFallbackChatResponse(userMessage, problemData) {
    return `I'm here to help with "${problemData.title}"! Try asking:\n• How should I approach this?\n• What algorithm works best?\n• Can you explain the concept?\n• Help me debug my code`;
  }

  /**
   * Check if Ollama is installed and available
   */
  async _checkOllamaAvailability() {
    try {
      await execAsync('ollama --version');
      this.enableOllama = true;
      console.log('Ollama detected - AI hints enabled');
    } catch (error) {
      console.log('Ollama not found - using fallback hint generation');
      this.enableOllama = false;
    }
  }
  
  /**
   * PATENT-WORTHY: Generate adaptive hint based on cognitive profile
   * Main entry point for hint generation
   */
  async generateHint(userId, problemData, codeContext, cognitiveProfile, requestedLevel = null) {
    const hintResult = new HintResult();
    
    // Determine hint level based on cognitive state
    const hintLevel = requestedLevel || this._determineHintLevel(cognitiveProfile, codeContext);
    hintResult.hintLevel = hintLevel;
    
    // Determine hint type based on struggle pattern
    const hintType = this._determineHintType(cognitiveProfile, codeContext);
    hintResult.hintType = hintType;
    
    // Analyze code to understand current state
    const codeAnalysis = this._analyzeCodeContext(codeContext);
    
    // Generate hint based on level and type
    // Priority: OpenAI > Ollama > Rule-based fallback
    if (this.enableOpenAI) {
      // Use OpenAI API (fastest AI option, ~1-2 seconds)
      hintResult.hint = await this._generateHintWithOpenAI(
        problemData,
        codeContext,
        codeAnalysis,
        hintLevel,
        hintType,
        cognitiveProfile
      );
    } else if (this.enableOllama) {
      // Use Ollama for local AI hint generation
      hintResult.hint = await this._generateHintWithOllama(
        problemData,
        codeContext,
        codeAnalysis,
        hintLevel,
        hintType,
        cognitiveProfile
      );
    } else {
      // Use rule-based fallback (instant, very good for coding!)
      hintResult.hint = this._generateFallbackHint(
        problemData,
        codeContext,
        codeAnalysis,
        hintLevel,
        hintType
      );
    }
    
    // Estimate helpfulness based on cognitive profile
    hintResult.estimatedHelpfulness = this._estimateHelpfulness(
      cognitiveProfile,
      hintLevel,
      hintType
    );
    
    // Generate follow-up suggestions
    hintResult.followUpSuggestions = this._generateFollowUpSuggestions(
      codeAnalysis,
      hintLevel,
      cognitiveProfile
    );
    
    // Suggest visualization if appropriate
    if (this._shouldSuggestVisualization(problemData, cognitiveProfile)) {
      hintResult.visualizationSuggested = true;
      hintResult.followUpSuggestions.push('View the visualization for this problem');
    }
    
    // Add metadata
    hintResult.metadata = {
      masteryScore: cognitiveProfile.masteryScore,
      struggleIndex: cognitiveProfile.struggleIndex,
      hintEfficiency: cognitiveProfile.hintEfficiency,
      codeAnalysis: {
        hasBasicStructure: codeAnalysis.hasBasicStructure,
        hasLogic: codeAnalysis.hasLogic,
        hasErrors: codeAnalysis.hasErrors
      }
    };
    
    return hintResult;
  }
  
  /**
   * Determine appropriate hint level based on cognitive state
   * Level 1: Very general conceptual guidance
   * Level 2: Algorithm-level hints
   * Level 3: Specific approach suggestions
   * Level 4: Implementation details
   * Level 5: Near-complete solution hints
   */
  _determineHintLevel(cognitiveProfile, codeContext) {
    let level = 1;
    
    // High struggle → Start with higher-level hints
    if (cognitiveProfile.struggleIndex > 0.7) {
      level = 3;
    } else if (cognitiveProfile.struggleIndex > 0.5) {
      level = 2;
    }
    
    // Low hint efficiency → Try different level
    if (cognitiveProfile.hintEfficiency < 0.3 && cognitiveProfile.totalHintsRequested > 3) {
      // Previous hints didn't help, try more concrete
      level = Math.min(5, level + 2);
    }
    
    // Adjust based on how many hints already used for this problem
    if (codeContext.hintsUsedForProblem > 3) {
      level = Math.min(5, codeContext.hintsUsedForProblem);
    }
    
    // Adjust based on code progress
    const codeAnalysis = this._analyzeCodeContext(codeContext);
    if (codeAnalysis.hasBasicStructure && !codeAnalysis.hasLogic) {
      level = Math.max(level, 3); // Need algorithmic help
    } else if (codeAnalysis.hasLogic && codeAnalysis.hasErrors) {
      level = 4; // Need debugging help
    }
    
    return level;
  }
  
  /**
   * Determine hint type based on struggle pattern and code state
   */
  _determineHintType(cognitiveProfile, codeContext) {
    const codeAnalysis = this._analyzeCodeContext(codeContext);
    
    // Blank or minimal code → Conceptual hint
    if (!codeAnalysis.hasBasicStructure) {
      return 'conceptual';
    }
    
    // Has structure but no logic → Algorithmic hint
    if (codeAnalysis.hasBasicStructure && !codeAnalysis.hasLogic) {
      return 'algorithmic';
    }
    
    // Has logic but errors → Debug hint
    if (codeAnalysis.hasLogic && codeAnalysis.hasErrors) {
      return 'debug';
    }
    
    // Has logic but fails tests → Implementation hint
    if (codeAnalysis.hasLogic && codeContext.testsFailed) {
      return 'implementation';
    }
    
    // Low mastery → Prefer conceptual
    if (cognitiveProfile.masteryScore < 0.4) {
      return 'conceptual';
    }
    
    // Default
    return 'algorithmic';
  }
  
  /**
   * Analyze code context to understand current state
   */
  _analyzeCodeContext(codeContext) {
    const { code, language, testResults } = codeContext;
    
    const analysis = {
      hasBasicStructure: false,
      hasLogic: false,
      hasErrors: false,
      codeLength: code ? code.length : 0,
      hasLoops: false,
      hasConditions: false,
      hasDataStructures: false,
      syntaxErrors: []
    };
    
    if (!code || code.trim().length < 10) {
      return analysis;
    }
    
    // Check for basic structure
    if (language === 'cpp') {
      analysis.hasBasicStructure = /class|struct|\w+\s*\(.*?\)\s*{/.test(code);
    } else if (language === 'python') {
      analysis.hasBasicStructure = /def\s+\w+|class\s+\w+/.test(code);
    } else if (language === 'java') {
      analysis.hasBasicStructure = /class\s+\w+|public\s+\w+\s+\w+\s*\(/.test(code);
    }
    
    // Check for logic elements
    analysis.hasLoops = /\b(for|while)\b/.test(code);
    analysis.hasConditions = /\b(if|else|switch)\b/.test(code);
    analysis.hasDataStructures = /\b(vector|array|list|map|set|dict|ArrayList|HashMap)\b/i.test(code);
    
    analysis.hasLogic = analysis.hasLoops || analysis.hasConditions || analysis.hasDataStructures;
    
    // Check for errors in test results
    if (testResults && testResults.length > 0) {
      analysis.hasErrors = testResults.some(t => !t.passed);
    }
    
    return analysis;
  }
  
  /**
   * Generate hint using OpenAI API (fast, high quality)
   */
  async _generateHintWithOpenAI(problemData, codeContext, codeAnalysis, hintLevel, hintType, cognitiveProfile) {
    try {
      const prompt = this._constructOllamaPrompt(
        problemData,
        codeContext,
        codeAnalysis,
        hintLevel,
        hintType,
        cognitiveProfile
      );
      
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4o-mini', // Fast and cheap
          messages: [
            { role: 'system', content: 'You are a helpful coding tutor. Generate concise, encouraging hints.' },
            { role: 'user', content: prompt }
          ],
          max_tokens: 200,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openaiApiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        }
      );
      
      const hint = response.data.choices[0].message.content.trim();
      return hint.substring(0, this.maxHintLength);
      
    } catch (error) {
      console.error('OpenAI hint generation error:', error.message);
      // Fallback to rule-based
      return this._generateFallbackHint(problemData, codeContext, codeAnalysis, hintLevel, hintType);
    }
  }

  /**
   * Generate hint using Ollama (local LLM)
   */
  async _generateHintWithOllama(problemData, codeContext, codeAnalysis, hintLevel, hintType, cognitiveProfile) {
    try {
      // Construct prompt based on hint type and level
      const prompt = this._constructOllamaPrompt(
        problemData,
        codeContext,
        codeAnalysis,
        hintLevel,
        hintType,
        cognitiveProfile
      );
      
      // Call Ollama via HTTP API (more reliable than exec on Windows)
      const ollamaResponse = await axios.post('http://localhost:11434/api/generate', {
        model: this.ollamaModel,
        prompt: prompt,
        stream: false
      }, {
        timeout: 30000,
        headers: { 'Content-Type': 'application/json' }
      });
      
      // Parse and clean response
      const hint = ollamaResponse.data && ollamaResponse.data.response
        ? this._cleanOllamaResponse(ollamaResponse.data.response)
        : '';
      
      return hint.substring(0, this.maxHintLength);
      
    } catch (error) {
      console.error('Ollama generation error:', error);
      // Fallback to rule-based hints
      return this._generateFallbackHint(problemData, codeContext, codeAnalysis, hintLevel, hintType);
    }
  }
  
  /**
   * Construct prompt for Ollama
   */
  _constructOllamaPrompt(problemData, codeContext, codeAnalysis, hintLevel, hintType, cognitiveProfile) {
    const { title, description, difficulty, topic } = problemData;
    
    let prompt = `You are a helpful coding tutor. Generate a ${hintType} hint at level ${hintLevel}/5 for this problem:\n\n`;
    prompt += `Problem: ${title}\n`;
    prompt += `Topic: ${topic}\n`;
    prompt += `Difficulty: ${difficulty}\n\n`;
    
    // Add problem description (truncated)
    if (description) {
      prompt += `Description: ${description.substring(0, 300)}...\n\n`;
    }
    
    // Add context about student's current state
    prompt += `Student context:\n`;
    prompt += `- Mastery level: ${(cognitiveProfile.masteryScore * 100).toFixed(0)}%\n`;
    prompt += `- Current struggle: ${(cognitiveProfile.struggleIndex * 100).toFixed(0)}%\n`;
    prompt += `- Code progress: ${codeAnalysis.hasBasicStructure ? 'Has structure' : 'Just starting'}\n`;
    
    if (codeAnalysis.hasLogic) {
      prompt += `- Has written some logic\n`;
    }
    
    // Specify hint requirements based on type
    switch (hintType) {
      case 'conceptual':
        prompt += `\nProvide a conceptual hint that helps understand the problem approach without giving away the solution. Focus on the key insight needed.`;
        break;
      case 'algorithmic':
        prompt += `\nProvide an algorithmic hint that guides toward the right approach. Mention the algorithm or data structure that would be helpful.`;
        break;
      case 'implementation':
        prompt += `\nProvide an implementation hint with specific guidance on how to code the solution. You can mention specific functions or patterns.`;
        break;
      case 'debug':
        prompt += `\nProvide debugging guidance to help find and fix issues in the current code. Focus on common mistakes for this problem type.`;
        break;
      case 'code_snippet':
        prompt += `\nProvide a small code snippet or pseudocode that demonstrates a key part of the solution.`;
        break;
    }
    
    prompt += `\nKeep the hint under 200 words and encouraging in tone.`;
    
    return prompt.replace(/"/g, '\\"'); // Escape quotes for shell
  }
  
  /**
   * Clean Ollama response
   */
  _cleanOllamaResponse(response) {
    // Remove ANSI escape codes from ollama run output
    return response
      .replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '') // Remove ANSI escape codes
      .replace(/^.*?(Here's|Here is).*?hint[:\s]*/i, '')
      .replace(/\n\n+/g, '\n')
      .trim();
  }
  
  /**
   * Rule-based fallback hint generation (when Ollama not available)
   */
  _generateFallbackHint(problemData, codeContext, codeAnalysis, hintLevel, hintType) {
    const { title, topic, difficulty } = problemData;
    
    // Build hint based on type and level
    let hint = '';
    
    switch (hintType) {
      case 'conceptual':
        hint = this._generateConceptualHint(problemData, hintLevel);
        break;
      case 'algorithmic':
        hint = this._generateAlgorithmicHint(problemData, hintLevel);
        break;
      case 'implementation':
        hint = this._generateImplementationHint(problemData, codeAnalysis, hintLevel);
        break;
      case 'debug':
        hint = this._generateDebugHint(problemData, codeContext, hintLevel);
        break;
      default:
        hint = this._generateGenericHint(problemData, hintLevel);
    }
    
    return hint;
  }
  
  /**
   * Generate conceptual hint
   */
  _generateConceptualHint(problemData, level) {
    const { topic, title } = problemData;
    
    const hints = {
      arrays: [
        'Think about how you can traverse the array to find what you need.',
        'Consider using two pointers or indices to track different positions.',
        'Sometimes sorting the array first can simplify the problem.',
        'Think about what information you need to track as you iterate.',
        'Consider the time complexity - can you solve it in one pass?'
      ],
      linkedLists: [
        'Think about how to traverse the linked list efficiently. Start with a pointer at the head.',
        'Consider using a dummy node to simplify edge cases - it acts as a placeholder before the real head.',
        'Drawing out the list on paper can help visualize the solution. Track where each pointer points.',
        'For merging lists, think about comparing values and updating the next pointers step by step.',
        'Remember to handle null cases - what if one or both lists are empty?'
      ],
      strings: [
        'Think about what patterns or properties you need to check.',
        'Consider using a data structure to track characters you\'ve seen.',
        'Sometimes working backwards or from both ends helps.',
        'Think about the relationship between characters and their positions.',
        'Consider edge cases: empty strings, single characters, duplicates.'
      ],
      dynamicProgramming: [
        'Think about breaking the problem into smaller subproblems.',
        'Can you find a recurrence relation?',
        'Consider what state you need to track at each step.',
        'Think about the base cases first.',
        'Can you build up the solution from smaller inputs?'
      ]
    };
    
    const topicHints = hints[topic] || [
      'Break down the problem into smaller steps.',
      'Think about what you need to track as you solve the problem.',
      'Consider edge cases and how your solution handles them.',
      'Draw out an example and trace through your approach.'
    ];
    
    return topicHints[Math.min(level - 1, topicHints.length - 1)];
  }
  
  /**
   * Generate algorithmic hint
   */
  _generateAlgorithmicHint(problemData, level) {
    const { topic, title } = problemData;
    
    const algorithms = {
      arrays: ['Consider using a hash map to store values you\'ve seen.', 'Try the two-pointer technique.', 'Sliding window might be helpful here.'],
      linkedLists: [
        'Create a dummy node that points to the result. This makes it easier to return the head at the end.',
        'Use two pointers - one for each list. Compare their values and attach the smaller one to your result.',
        'While both lists have nodes, compare list1->val with list2->val, then move the appropriate pointer forward.',
        'After the loop, don\'t forget to attach any remaining nodes from the list that isn\'t empty yet.'
      ],
      strings: ['A hash set can help track unique characters.', 'Stack data structure might be useful here.'],
      trees: ['Think about traversing the tree recursively.', 'Consider BFS or DFS depending on what you need.'],
      graphs: ['BFS or DFS can help explore the graph.', 'Consider using a visited set to avoid cycles.'],
      dynamicProgramming: ['Try building a DP table to store subproblem solutions.', 'Think about the recurrence relation: dp[i] = ...']
    };
    
    const topicAlgorithms = algorithms[topic] || ['Think about what data structure best fits this problem.'];
    
    return topicAlgorithms[Math.min(level - 1, topicAlgorithms.length - 1)] || topicAlgorithms[0];
  }
  
  /**
   * Generate implementation hint
   */
  _generateImplementationHint(problemData, codeAnalysis, level) {
    if (!codeAnalysis.hasLoops && level >= 3) {
      return 'You\'ll need a loop to iterate through the data. Think about what kind of loop fits best.';
    }
    
    if (!codeAnalysis.hasDataStructures && level >= 4) {
      return 'Consider using an additional data structure (like an array, map, or set) to store intermediate results.';
    }
    
    return 'Focus on implementing the core logic step by step. Test each part as you go.';
  }
  
  /**
   * Generate debug hint
   */
  _generateDebugHint(problemData, codeContext, level) {
    const { testResults } = codeContext;
    
    if (testResults && testResults.length > 0) {
      const failedTests = testResults.filter(t => !t.passed);
      
      if (failedTests.length > 0) {
        return `Your code fails on test case: ${failedTests[0].input}. Try tracing through your logic with this input to see where it goes wrong.`;
      }
    }
    
    return 'Add print statements to see what values your variables have at each step. This will help you find where the logic breaks down.';
  }
  
  /**
   * Generate generic hint
   */
  _generateGenericHint(problemData, level) {
    const genericHints = [
      'Start by understanding what the problem is asking for. Rephrase it in your own words.',
      'Work through a small example by hand first to understand the pattern.',
      'Think about the brute force solution first, then optimize.',
      'Consider what data you need to track and what operations you need to perform.',
      'Test your logic with edge cases: empty input, single element, all same elements.'
    ];
    
    return genericHints[Math.min(level - 1, genericHints.length - 1)];
  }
  
  /**
   * Estimate hint helpfulness based on cognitive profile
   */
  _estimateHelpfulness(cognitiveProfile, hintLevel, hintType) {
    let helpfulness = 0.5;
    
    // High mastery → Lower level hints less helpful
    if (cognitiveProfile.masteryScore > 0.7 && hintLevel < 3) {
      helpfulness = 0.3;
    }
    
    // Low mastery → Higher level hints might be too much
    if (cognitiveProfile.masteryScore < 0.3 && hintLevel > 3) {
      helpfulness = 0.4;
    }
    
    // Good hint efficiency → Current approach working
    if (cognitiveProfile.hintEfficiency > 0.6) {
      helpfulness = 0.8;
    }
    
    // Poor hint efficiency → Try different approach
    if (cognitiveProfile.hintEfficiency < 0.3 && cognitiveProfile.totalHintsRequested > 5) {
      if (hintType === 'code_snippet' || hintType === 'implementation') {
        helpfulness = 0.7; // More concrete might help
      }
    }
    
    return helpfulness;
  }
  
  /**
   * Generate follow-up suggestions
   */
  _generateFollowUpSuggestions(codeAnalysis, hintLevel, cognitiveProfile) {
    const suggestions = [];
    
    if (!codeAnalysis.hasBasicStructure) {
      suggestions.push('Start by defining the function signature');
    }
    
    if (hintLevel < 3 && cognitiveProfile.struggleIndex > 0.6) {
      suggestions.push('Request a more specific hint if you\'re still stuck');
    }
    
    if (codeAnalysis.hasLogic && codeAnalysis.hasErrors) {
      suggestions.push('Try adding print statements to debug');
    }
    
    if (cognitiveProfile.hintEfficiency < 0.4) {
      suggestions.push('Consider viewing a worked example');
    }
    
    return suggestions;
  }
  
  /**
   * Determine if visualization should be suggested
   */
  _shouldSuggestVisualization(problemData, cognitiveProfile) {
    const { topic } = problemData;
    const visualizableTopics = ['linkedLists', 'trees', 'graphs', 'arrays', 'sorting'];
    
    // Suggest visualization if struggling with a visualizable topic
    return visualizableTopics.includes(topic) && cognitiveProfile.struggleIndex > 0.5;
  }
}

module.exports = { AIHintGenerator, HintResult };

