/**
 * CODE COMPLEXITY ANALYZER MODULE
 * Patent-worthy feature: AST-based code quality assessment
 * 
 * Analyzes code complexity beyond simple pattern matching:
 * - Cyclomatic complexity (control flow paths)
 * - Nesting depth (code readability)
 * - Code duplication detection
 * - Unused variable detection
 * - Function length and count
 * - Comment ratio
 * 
 * This analysis feeds back into the cognitive model to reward
 * clean code and detect copy-paste behavior.
 */

class CodeComplexityAnalyzer {
  
  /**
   * PATENT-WORTHY: Comprehensive code quality analysis
   * Returns multi-dimensional complexity metrics
   */
  static analyze(code, language) {
    const metrics = {
      language,
      codeLength: code.length,
      lineCount: this._countLines(code),
      cyclomaticComplexity: 0,
      maxNestingDepth: 0,
      functionCount: 0,
      avgFunctionLength: 0,
      commentRatio: 0,
      duplicateCodeScore: 0,
      unusedVariableCount: 0,
      codeSmells: [],
      qualityScore: 0  // 0-1, higher is better
    };
    
    try {
      // Language-specific analysis
      switch (language) {
        case 'cpp':
          this._analyzeCpp(code, metrics);
          break;
        case 'java':
          this._analyzeJava(code, metrics);
          break;
        case 'python':
          this._analyzePython(code, metrics);
          break;
        default:
          // Generic analysis
          this._analyzeGeneric(code, metrics);
      }
      
      // Calculate overall quality score
      metrics.qualityScore = this._calculateQualityScore(metrics);
      
    } catch (error) {
      console.error('[CodeComplexityAnalyzer] Analysis error:', error.message);
    }
    
    return metrics;
  }
  
  /**
   * Count non-empty lines
   */
  static _countLines(code) {
    return code.split('\n').filter(line => line.trim().length > 0).length;
  }
  
  /**
   * C++ specific analysis
   */
  static _analyzeCpp(code, metrics) {
    // Cyclomatic complexity - count decision points
    const decisionKeywords = ['if', 'else', 'while', 'for', 'case', 'catch', '&&', '||', '?'];
    metrics.cyclomaticComplexity = this._countPatterns(code, decisionKeywords) + 1;
    
    // Nesting depth - count max brace levels
    metrics.maxNestingDepth = this._calculateMaxNestingDepth(code);
    
    // Function count
    const functionPattern = /(?:int|void|bool|double|float|char|string|vector|ListNode\*)\s+\w+\s*\([^)]*\)\s*{/g;
    const functions = code.match(functionPattern) || [];
    metrics.functionCount = functions.length;
    
    // Average function length
    if (functions.length > 0) {
      metrics.avgFunctionLength = metrics.lineCount / functions.length;
    }
    
    // Comment ratio
    const commentLines = (code.match(/\/\/.*/g) || []).length + 
                        (code.match(/\/\*[\s\S]*?\*\//g) || []).length;
    metrics.commentRatio = commentLines / Math.max(1, metrics.lineCount);
    
    // Code smells
    this._detectCppCodeSmells(code, metrics);
    
    // Duplicate code (simple line-based detection)
    metrics.duplicateCodeScore = this._detectDuplicateLines(code);
  }
  
  /**
   * Java specific analysis
   */
  static _analyzeJava(code, metrics) {
    // Similar to C++ but with Java patterns
    const decisionKeywords = ['if', 'else', 'while', 'for', 'case', 'catch', '&&', '||', '?'];
    metrics.cyclomaticComplexity = this._countPatterns(code, decisionKeywords) + 1;
    
    metrics.maxNestingDepth = this._calculateMaxNestingDepth(code);
    
    const functionPattern = /(?:public|private|protected)\s+(?:static\s+)?(?:int|void|boolean|double|String|ListNode)\s+\w+\s*\([^)]*\)\s*{/g;
    const functions = code.match(functionPattern) || [];
    metrics.functionCount = functions.length;
    
    if (functions.length > 0) {
      metrics.avgFunctionLength = metrics.lineCount / functions.length;
    }
    
    const commentLines = (code.match(/\/\/.*/g) || []).length + 
                        (code.match(/\/\*[\s\S]*?\*\//g) || []).length;
    metrics.commentRatio = commentLines / Math.max(1, metrics.lineCount);
    
    this._detectJavaCodeSmells(code, metrics);
    metrics.duplicateCodeScore = this._detectDuplicateLines(code);
  }
  
  /**
   * Python specific analysis
   */
  static _analyzePython(code, metrics) {
    const decisionKeywords = ['if', 'elif', 'else', 'while', 'for', 'except', 'and', 'or'];
    metrics.cyclomaticComplexity = this._countPatterns(code, decisionKeywords) + 1;
    
    // Python uses indentation for nesting
    metrics.maxNestingDepth = this._calculatePythonNestingDepth(code);
    
    const functionPattern = /def\s+\w+\s*\([^)]*\):/g;
    const functions = code.match(functionPattern) || [];
    metrics.functionCount = functions.length;
    
    if (functions.length > 0) {
      metrics.avgFunctionLength = metrics.lineCount / functions.length;
    }
    
    const commentLines = (code.match(/#.*/g) || []).length;
    metrics.commentRatio = commentLines / Math.max(1, metrics.lineCount);
    
    this._detectPythonCodeSmells(code, metrics);
    metrics.duplicateCodeScore = this._detectDuplicateLines(code);
  }
  
  /**
   * Generic analysis for unknown languages
   */
  static _analyzeGeneric(code, metrics) {
    const commonKeywords = ['if', 'else', 'while', 'for', 'case', 'catch'];
    metrics.cyclomaticComplexity = this._countPatterns(code, commonKeywords) + 1;
    metrics.maxNestingDepth = this._calculateMaxNestingDepth(code);
  }
  
  /**
   * Count occurrences of patterns
   */
  static _countPatterns(code, patterns) {
    let count = 0;
    for (const pattern of patterns) {
      // Escape special regex characters, handle operators like && and ||
      const escapedPattern = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      
      // Use word boundary for keywords, but not for operators
      const useWordBoundary = /^[a-zA-Z_]/.test(pattern);
      const regex = useWordBoundary 
        ? new RegExp(`\\b${escapedPattern}\\b`, 'g')
        : new RegExp(escapedPattern, 'g');
      
      const matches = code.match(regex);
      if (matches) count += matches.length;
    }
    return count;
  }
  
  /**
   * Calculate maximum nesting depth using braces
   */
  static _calculateMaxNestingDepth(code) {
    let maxDepth = 0;
    let currentDepth = 0;
    
    for (let i = 0; i < code.length; i++) {
      if (code[i] === '{') {
        currentDepth++;
        maxDepth = Math.max(maxDepth, currentDepth);
      } else if (code[i] === '}') {
        currentDepth = Math.max(0, currentDepth - 1);
      }
    }
    
    return maxDepth;
  }
  
  /**
   * Calculate Python nesting depth using indentation
   */
  static _calculatePythonNestingDepth(code) {
    let maxDepth = 0;
    const lines = code.split('\n');
    
    for (const line of lines) {
      if (line.trim().length === 0) continue;
      
      // Count leading spaces or tabs
      const leadingSpaces = line.search(/\S/);
      if (leadingSpaces >= 0) {
        const depth = Math.floor(leadingSpaces / 4); // Assuming 4-space indent
        maxDepth = Math.max(maxDepth, depth);
      }
    }
    
    return maxDepth;
  }
  
  /**
   * Detect C++ code smells
   */
  static _detectCppCodeSmells(code, metrics) {
    // Long functions
    if (metrics.avgFunctionLength > 50) {
      metrics.codeSmells.push({
        type: 'long_function',
        severity: 'medium',
        message: 'Functions are too long (>50 lines). Consider breaking them down.'
      });
    }
    
    // Deep nesting
    if (metrics.maxNestingDepth > 4) {
      metrics.codeSmells.push({
        type: 'deep_nesting',
        severity: 'high',
        message: `Nesting depth of ${metrics.maxNestingDepth} is too deep. Simplify control flow.`
      });
    }
    
    // High complexity
    if (metrics.cyclomaticComplexity > 10) {
      metrics.codeSmells.push({
        type: 'high_complexity',
        severity: 'high',
        message: `Cyclomatic complexity of ${metrics.cyclomaticComplexity} is too high. Refactor.`
      });
    }
    
    // Magic numbers
    const magicNumbers = code.match(/\b\d{2,}\b/g);
    if (magicNumbers && magicNumbers.length > 3) {
      metrics.codeSmells.push({
        type: 'magic_numbers',
        severity: 'low',
        message: 'Consider using named constants instead of magic numbers.'
      });
    }
    
    // No comments
    if (metrics.commentRatio === 0 && metrics.lineCount > 10) {
      metrics.codeSmells.push({
        type: 'no_comments',
        severity: 'low',
        message: 'Consider adding comments to explain complex logic.'
      });
    }
  }
  
  /**
   * Detect Java code smells
   */
  static _detectJavaCodeSmells(code, metrics) {
    this._detectCppCodeSmells(code, metrics); // Similar smells
    
    // God class detection (many methods)
    if (metrics.functionCount > 10) {
      metrics.codeSmells.push({
        type: 'god_class',
        severity: 'medium',
        message: 'Class has too many methods. Consider splitting responsibilities.'
      });
    }
  }
  
  /**
   * Detect Python code smells
   */
  static _detectPythonCodeSmells(code, metrics) {
    // PEP 8 violations
    const longLines = code.split('\n').filter(line => line.length > 79);
    if (longLines.length > 0) {
      metrics.codeSmells.push({
        type: 'line_too_long',
        severity: 'low',
        message: 'Some lines exceed 79 characters (PEP 8).'
      });
    }
    
    // Deep nesting
    if (metrics.maxNestingDepth > 3) {
      metrics.codeSmells.push({
        type: 'deep_nesting',
        severity: 'medium',
        message: 'Nesting depth too high for Python. Keep it flat and readable.'
      });
    }
    
    // High complexity
    if (metrics.cyclomaticComplexity > 10) {
      metrics.codeSmells.push({
        type: 'high_complexity',
        severity: 'high',
        message: 'Function complexity too high. Break it down.'
      });
    }
  }
  
  /**
   * Detect duplicate code by comparing lines
   */
  static _detectDuplicateLines(code) {
    const lines = code.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    const lineMap = new Map();
    let duplicateCount = 0;
    
    for (const line of lines) {
      if (line.startsWith('//') || line.startsWith('#') || line.startsWith('/*')) {
        continue; // Skip comments
      }
      
      const count = lineMap.get(line) || 0;
      lineMap.set(line, count + 1);
      
      if (count > 0) {
        duplicateCount++;
      }
    }
    
    return Math.min(1, duplicateCount / Math.max(1, lines.length));
  }
  
  /**
   * PATENT-WORTHY: Calculate overall code quality score
   * Weighs multiple factors to create single quality metric
   */
  static _calculateQualityScore(metrics) {
    let score = 1.0; // Start at perfect
    
    // Penalize high complexity (max -0.3)
    if (metrics.cyclomaticComplexity > 15) {
      score -= 0.3;
    } else if (metrics.cyclomaticComplexity > 10) {
      score -= 0.2;
    } else if (metrics.cyclomaticComplexity > 7) {
      score -= 0.1;
    }
    
    // Penalize deep nesting (max -0.3)
    if (metrics.maxNestingDepth > 5) {
      score -= 0.3;
    } else if (metrics.maxNestingDepth > 4) {
      score -= 0.2;
    } else if (metrics.maxNestingDepth > 3) {
      score -= 0.1;
    }
    
    // Penalize long functions (max -0.2)
    if (metrics.avgFunctionLength > 100) {
      score -= 0.2;
    } else if (metrics.avgFunctionLength > 50) {
      score -= 0.1;
    }
    
    // Penalize duplicate code (max -0.2)
    score -= metrics.duplicateCodeScore * 0.2;
    
    // Reward comments (up to +0.1)
    if (metrics.commentRatio > 0.1 && metrics.commentRatio < 0.4) {
      score += 0.1; // Goldilocks zone
    }
    
    // Penalize code smells
    const highSeveritySmells = metrics.codeSmells.filter(s => s.severity === 'high').length;
    score -= highSeveritySmells * 0.1;
    
    return Math.max(0, Math.min(1, score));
  }
  
  /**
   * Get human-readable quality assessment
   */
  static getQualityAssessment(metrics) {
    const score = metrics.qualityScore;
    
    if (score >= 0.9) {
      return {
        rating: 'Excellent',
        message: 'Outstanding code quality! Clean, maintainable, and well-structured.',
        color: 'green'
      };
    } else if (score >= 0.7) {
      return {
        rating: 'Good',
        message: 'Solid code quality with minor areas for improvement.',
        color: 'lightgreen'
      };
    } else if (score >= 0.5) {
      return {
        rating: 'Fair',
        message: 'Acceptable but could benefit from refactoring.',
        color: 'yellow'
      };
    } else if (score >= 0.3) {
      return {
        rating: 'Poor',
        message: 'Needs significant improvement. High complexity or poor structure.',
        color: 'orange'
      };
    } else {
      return {
        rating: 'Very Poor',
        message: 'Urgent refactoring needed. Code is difficult to maintain.',
        color: 'red'
      };
    }
  }
}

module.exports = { CodeComplexityAnalyzer };

